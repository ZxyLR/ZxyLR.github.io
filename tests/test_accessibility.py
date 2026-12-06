import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("lint_design", ROOT / "scripts" / "lint_design.py")
lint = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = lint
SPEC.loader.exec_module(lint)


class ContrastTests(unittest.TestCase):
    def test_black_and_white_have_maximum_contrast(self):
        ratio = lint.contrast_ratio((0, 0, 0), (255, 255, 255))
        self.assertAlmostEqual(ratio, 21.0, places=2)

    def test_muted_text_meets_aa_on_paper(self):
        ratio = lint.contrast_ratio((0x6B, 0x64, 0x75), (255, 255, 255))
        self.assertGreaterEqual(ratio, 4.5)

    def test_current_crop_dialog_passes_accessibility_contract(self):
        errors, warnings = lint.check_accessibility(ROOT)
        self.assertEqual(errors, [], warnings)

    def test_removed_outline_is_rejected(self):
        css = (ROOT / "styles" / "chroma.css").read_text(encoding="utf-8")
        css = css.replace(
            ".jitter-toggle:focus-visible { outline: 2px solid var(--violet); outline-offset: 2px; }",
            ".jitter-toggle:focus-visible { outline: none; }",
        )
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "styles").mkdir()
            (root / "styles" / "chroma.css").write_text(css, encoding="utf-8")
            errors, _ = lint.check_accessibility(root)
        self.assertTrue(any(".jitter-toggle:focus-visible" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
