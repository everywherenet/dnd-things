"""Parse, statically validate, and smoke-run Avrae workshop alias files."""

from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

from .mocks import build_runtime

DISCORD_EMBED_COLOR_MAX = 16777215
DISCORD_DESC_MAX = 4096
FORBIDDEN_CHARS = {"\u2014": "em dash (use ASCII hyphen)"}
FOOTER_LEGACY_MARKERS = ("{{embed_color", "{{embed_fields}}", "{{embed_color_line}}")


@dataclass
class WorkshopFile:
    path: Path
    drac2: str
    footer: str
    uses_return: bool


@dataclass
class ValidationIssue:
    level: str  # error | warn
    message: str


@dataclass
class ValidationReport:
    path: Path
    issues: list[ValidationIssue] = field(default_factory=list)
    result: str | None = None

    @property
    def ok(self) -> bool:
        return not any(i.level == "error" for i in self.issues)


def parse_workshop(text: str) -> tuple[str, str]:
    lines = text.splitlines()
    if not lines or lines[0].strip().lower() != "embed":
        raise ValueError("Workshop file must start with 'embed'")

    open_tag = re.search(r"^<drac2>\s*$", text, re.MULTILINE | re.IGNORECASE)
    close_tag = re.search(r"^</drac2>\s*$", text, re.MULTILINE | re.IGNORECASE)
    if not open_tag or not close_tag or close_tag.start() <= open_tag.end():
        raise ValueError("Missing <drac2> or </drac2> line tags")

    drac2 = text[open_tag.end() : close_tag.start()].strip()
    footer = text[close_tag.end() :].strip()
    return drac2, footer


def load_workshop(path: Path) -> WorkshopFile:
    text = path.read_text(encoding="utf-8")
    drac2, footer = parse_workshop(text)
    return WorkshopFile(
        path=path,
        drac2=drac2,
        footer=footer,
        uses_return=bool(re.search(r"^return\s+", drac2, re.MULTILINE)),  # module-level only
    )


def draconic_to_python(code: str) -> str:
    return code.replace("&ARGS&", "ARGS")


def prepare_exec_source(code: str) -> str:
    code = draconic_to_python(code)
    # Only rewrite module-level return (column 0), not returns inside functions.
    if re.search(r"^return\s+", code, re.MULTILINE):
        code = re.sub(
            r"^return\s+",
            "__RESULT__ = ",
            code,
            count=1,
            flags=re.MULTILINE,
        )
    return code


def static_validate(ws: WorkshopFile) -> list[ValidationIssue]:
    issues: list[ValidationIssue] = []
    combined = ws.drac2 + "\n" + ws.footer

    for char, label in FORBIDDEN_CHARS.items():
        if char in combined:
            issues.append(ValidationIssue("error", f"Contains {label}"))

    if "ch.color" in ws.drac2:
        issues.append(ValidationIssue("error", "Uses ch.color (not on AliasCharacter)"))

    # Avrae's templating pass substitutes {{...}} and scans for drac2 tags over the RAW
    # alias text before Python treats '#' as a comment. Any of these tokens inside the
    # drac2 body (even in a comment) are evaluated early and throw e.g. "title is not
    # defined", or close the block prematurely. They pass this harness (which strips the
    # body) but fail in Discord, so reject them here.
    for token in ("{{", "}}", "<drac2>", "</drac2>"):
        if token in ws.drac2:
            issues.append(
                ValidationIssue(
                    "error",
                    f"drac2 body contains Avrae token {token!r} (even in a comment it is "
                    "evaluated before the code runs — remove it)",
                )
            )

    if ws.uses_return and ws.footer:
        if re.search(r"-color\b", ws.footer, re.IGNORECASE):
            issues.append(
                ValidationIssue(
                    "error",
                    "Footer contains -color but drac2 uses return (duplicate embed colour)",
                )
            )
        for marker in FOOTER_LEGACY_MARKERS:
            if marker in ws.footer:
                issues.append(
                    ValidationIssue("warn", f"Legacy footer marker {marker!r} — remove if using return")
                )
        if re.search(r"^-title\s", ws.footer, re.MULTILINE):
            issues.append(
                ValidationIssue(
                    "error",
                    "Footer has -title but drac2 returns embed string — delete footer lines",
                )
            )

    if not ws.uses_return and not ws.footer:
        issues.append(
            ValidationIssue("warn", "No return in drac2 and empty footer — embed may be incomplete")
        )

    colors = [int(c) for c in re.findall(r"-color\s+(\d+)", combined)]
    for c in colors:
        if c < 0 or c > DISCORD_EMBED_COLOR_MAX:
            issues.append(
                ValidationIssue("error", f"Invalid embed colour {c} (must be 0–{DISCORD_EMBED_COLOR_MAX})")
            )

    if colors.count(colors[0] if colors else 0) < len(colors) and len(colors) > 1:
        issues.append(ValidationIssue("warn", f"Multiple -color values in file: {colors}"))

    return issues


def validate_result_string(result: str) -> list[ValidationIssue]:
    issues: list[ValidationIssue] = []
    if not result.startswith("-title "):
        issues.append(ValidationIssue("error", "Result missing -title"))

    m = re.search(r"-desc\s+\"(.*)\"", result, re.DOTALL)
    if not m:
        issues.append(ValidationIssue("warn", "Could not parse -desc for length check"))
    else:
        desc = m.group(1)
        if len(desc) > DISCORD_DESC_MAX:
            issues.append(
                ValidationIssue("error", f"Description length {len(desc)} exceeds {DISCORD_DESC_MAX}")
            )

    colors = [int(c) for c in re.findall(r"-color\s+(\d+)", result)]
    if len(colors) > 1:
        issues.append(ValidationIssue("error", f"Result has multiple -color flags: {colors}"))
    for c in colors:
        if c < 0 or c > DISCORD_EMBED_COLOR_MAX:
            issues.append(ValidationIssue("error", f"Invalid result colour {c}"))

    return issues


def run_drac2(ws: WorkshopFile, args: list[str]) -> tuple[str | None, Exception | None]:
    source = prepare_exec_source(ws.drac2)
    namespace = build_runtime(args)
    try:
        exec(compile(source, str(ws.path), "exec"), namespace)  # noqa: S102
    except Exception as exc:  # noqa: BLE001 — harness reports any alias error
        return None, exc

    if "__RESULT__" in namespace:
        return str(namespace["__RESULT__"]), None

    title = namespace.get("title")
    desc = namespace.get("desc")
    if title is not None and desc is not None:
        fields = namespace.get(
            "embed_fields",
            namespace.get("fields", namespace.get("F", "")),
        )
        color = namespace.get(
            "embed_color",
            namespace.get("bar_color", namespace.get("C")),
        )
        result = f'-title "{title}" -desc "{desc}"'
        if fields:
            result += str(fields)
        if color is not None:
            result += f" -color {color}"
        return result, None

    return None, None


def validate_file(path: Path, args: list[str] | None = None, *, run: bool = True) -> ValidationReport:
    ws = load_workshop(path)
    report = ValidationReport(path=path, issues=static_validate(ws))

    if not run:
        return report

    result, exc = run_drac2(ws, args or [])
    if exc is not None:
        report.issues.append(ValidationIssue("error", f"Execution failed: {exc}"))
        return report

    if result is None:
        report.issues.append(ValidationIssue("warn", "No return value or title/desc variables"))
        return report

    report.result = result
    report.issues.extend(validate_result_string(result))
    return report


def format_report(report: ValidationReport) -> str:
    lines = [f"{report.path.name}:"]
    for issue in report.issues:
        tag = "ERROR" if issue.level == "error" else "WARN"
        lines.append(f"  [{tag}] {issue.message}")
    if report.result and report.ok:
        preview = report.result[:120].replace("\n", " ")
        lines.append(f"  OK — {preview}...")
    elif report.ok:
        lines.append("  OK")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate Avrae workshop alias files locally.")
    parser.add_argument(
        "files",
        nargs="*",
        type=Path,
        help="Workshop .txt paths (default: all *-workshop.txt in dashboard/)",
    )
    parser.add_argument(
        "--args",
        nargs=argparse.REMAINDER,
        default=[],
        help="Simulated &ARGS& (e.g. --args sa -ac 18 adv)",
    )
    parser.add_argument("--static-only", action="store_true", help="Skip Draconic execution")
    args = parser.parse_args(argv)

    files = args.files
    if not files:
        dashboard = Path(__file__).resolve().parent.parent / "dashboard"
        files = sorted(dashboard.glob("*-workshop.txt"))

    if not files:
        print("No workshop files found.", file=sys.stderr)
        return 1

    exit_code = 0
    for path in files:
        report = validate_file(path, args.args, run=not args.static_only)
        print(format_report(report))
        if not report.ok:
            exit_code = 1
        print()
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
