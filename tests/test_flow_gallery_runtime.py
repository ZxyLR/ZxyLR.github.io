"""Run the JavaScript behavior suite from the existing CI test entry point."""

import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class FlowGalleryRuntimeTests(unittest.TestCase):
    def test_gallery_behavior(self):
        result = subprocess.run(
            ["node", "--test", "tests/flow-gallery.test.cjs"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=30,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
