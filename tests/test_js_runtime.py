"""Run the JavaScript behavior suite from the existing CI test entry point."""

import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class BrowserScriptRuntimeTests(unittest.TestCase):
    def test_browser_script_behavior(self):
        files = sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "tests").glob("*.test.cjs"))
        self.assertTrue(files, "Expected JavaScript test files")
        result = subprocess.run(
            ["node", "--test", *files],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=30,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
