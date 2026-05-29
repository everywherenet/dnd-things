"""Tests for the local Avrae alias harness."""

from pathlib import Path

import pytest

from prp.avrae.tools.harness import (
    load_workshop,
    static_validate,
    validate_file,
    validate_result_string,
)

DASHBOARD = Path(__file__).resolve().parents[1] / "prp" / "avrae" / "dashboard"


def test_strike_workshop_static_and_run():
    path = DASHBOARD / "strike-workshop.txt"
    report = validate_file(path, ["sa", "-ac", "18", "adv"])
    assert report.ok, report.issues
    assert report.result is not None
    assert "-color" not in report.result  # colour intentionally removed
    assert "Total damage" in report.result


def test_strike_test_workshop():
    path = DASHBOARD / "strike-test-workshop.txt"
    report = validate_file(path, [])
    assert report.ok, report.issues


def test_imove_workshop_runs_with_footer():
    path = DASHBOARD / "imove-workshop.txt"
    report = validate_file(path, ["-t", "Goblin1"])
    assert report.ok, report.issues


def test_rejects_duplicate_color_footer():
    from prp.avrae.tools.harness import WorkshopFile, static_validate

    good = load_workshop(DASHBOARD / "strike-workshop.txt")
    bad = WorkshopFile(
        path=good.path,
        drac2=good.drac2,
        footer="-color 123\n-title {{title}}",
        uses_return=True,
    )
    issues = static_validate(bad)
    assert any("duplicate" in i.message.lower() or "footer" in i.message.lower() for i in issues)


def test_invalid_embed_colour_in_result():
    issues = validate_result_string('-title "x" -desc "y" -color 99999999')
    assert any(i.level == "error" for i in issues)


@pytest.mark.parametrize(
    "snippet",
    [
        '# still evaluate {{title}} in a footer',
        '# lines after </drac2> are the footer',
        '# open a <drac2> block here',
    ],
)
def test_rejects_avrae_tokens_in_drac2_body(snippet):
    from prp.avrae.tools.harness import WorkshopFile

    ws = WorkshopFile(
        path=Path("bad.txt"),
        drac2=f'{snippet}\ntitle = "T"\ndesc = "D"',
        footer='-title "{{title}}"\n-desc "{{desc}}"',
        uses_return=False,
    )
    issues = static_validate(ws)
    assert any(i.level == "error" and "Avrae token" in i.message for i in issues)


def test_strike_workshop_body_has_no_avrae_tokens():
    path = DASHBOARD / "strike-workshop.txt"
    ws = load_workshop(path)
    assert not any(
        i.level == "error" and "Avrae token" in i.message for i in static_validate(ws)
    )


def test_em_dash_detected():
    from prp.avrae.tools.harness import WorkshopFile, static_validate

    ws = WorkshopFile(
        path=Path("bad.txt"),
        drac2='title = "a \u2014 b"\n__RESULT__ = "-title x -desc y"',
        footer="",
        uses_return=True,
    )
    issues = static_validate(ws)
    assert any("em dash" in i.message for i in issues)
