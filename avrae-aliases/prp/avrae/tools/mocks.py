"""Minimal Avrae/Draconic stubs for local alias execution."""

from __future__ import annotations


class MockRoll:
    def __init__(self, total: int, full: str | None = None):
        self.total = total
        self.full = full or str(total)

    def __str__(self) -> str:
        return self.full


class MockArgparse:
    def __init__(self, args: list):
        self.args = [str(a) for a in args]

    def last(self, key: str):
        key = key.lower().lstrip("-")
        flags = {f"-{key}", key, f"--{key}"}
        for i, arg in enumerate(self.args):
            if arg.lower() in flags and i + 1 < len(self.args):
                return self.args[i + 1]
        return None

    def adv(self, boolwise: bool = False):
        lowered = [a.lower() for a in self.args]
        if "adv" in lowered:
            return True if boolwise else 1
        if "dis" in lowered:
            return False if boolwise else -1
        return None if boolwise else 0


class MockLevels:
    def __init__(self, total: int = 11, rogue: int = 11):
        self.total_level = total
        self._rogue = rogue

    def get(self, key, default=0):
        if str(key).lower() == "rogue":
            return self._rogue
        return default


class MockCombatant:
    def __init__(self, name: str, ac: int):
        self.name = name
        self.ac = ac


class MockCombat:
    def __init__(self, combatants: dict | None = None):
        self._combatants = combatants or {"Goblin1": MockCombatant("Goblin1", 15)}

    def get_combatant(self, name: str | None):
        if not name:
            return None
        return self._combatants.get(name)


class MockCharacter:
    def __init__(self, name: str = "Test Rogue", level: int = 11, rogue: int = 11):
        self.name = name
        self.levels = MockLevels(level, rogue)


def mock_vroll(expr: str) -> MockRoll:
    """Deterministic rolls: d20 attacks always hit AC 18; damage rolls are stable."""
    s = str(expr).lower()
    if "d20" in s:
        return MockRoll(25, "1d20 (18) + 14 = 25")
    if "2d20" in s:
        return MockRoll(28, "2d20kh1 (18, 12) + 14 = 28")
    return MockRoll(14, f"{expr} = 14")


def build_runtime(args: list | None = None, *, combatants: dict | None = None):
    args = list(args or [])
    return {
        "ARGS": args,
        "argparse": lambda a: MockArgparse(a),
        "character": lambda: MockCharacter(),
        "combat": lambda: MockCombat(combatants),
        "vroll": mock_vroll,
    }
