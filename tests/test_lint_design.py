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


VALID_TOKENS = """
html[data-ui="editorial"] {
  --ed-font: -apple-system, "PingFang SC", sans-serif;
  --ed-ink: #181817;
  --ed-t-meta: 12px;
  --ed-t-body: 13px;
  --ed-t-item: 13px;
  --ed-t-section: 15px;
  --ed-t-dialog: 20px;
  --ed-t-display: 28px;
  --ed-space-section: 28px;
  --ed-space-section-mobile: 24px;
  --ed-space-panel: 22px;
  --ed-tracking-display: -0.025em;
  --ed-leading-display: 1.15;
}
html[data-ui="editorial"][data-theme="dark"] {
  --ed-ink: #f2f0ea;
}
"""

VALID_UI = """
html[data-ui="editorial"] body {
  font-family: var(--ed-font);
  font-size: var(--ed-t-body);
  font-weight: 400;
  color: var(--ed-ink);
}
html[data-ui="editorial"] h1 {
  font-size: var(--ed-t-display);
  font-weight: 500;
  letter-spacing: var(--ed-tracking-display);
  line-height: var(--ed-leading-display);
  text-wrap: balance;
}
"""


class ParserTests(unittest.TestCase):
    def test_declarations_ignore_semicolon_inside_url(self):
        decls = lint.parse_declarations(
            "background: url(data:image/svg+xml;base64,abc); color: var(--ed-ink);"
        )
        self.assertEqual([p for p, _ in decls], ["background", "color"])
        self.assertEqual(decls[0][1], "url(data:image/svg+xml;base64,abc)")

    def test_parse_css_returns_rule_and_balance_error(self):
        rules, errors = lint.parse_css(
            'html[data-ui="editorial"] .a { color: var(--ed-ink); }\n'
        )
        self.assertEqual(len(rules), 1)
        self.assertEqual(errors, [])
        self.assertEqual(rules[0].selector, 'html[data-ui="editorial"] .a')

        _, errors = lint.parse_css("html[data-ui=\"editorial\"] { color: red;")
        self.assertTrue(errors)


class DesignSizeTests(unittest.TestCase):
    def test_crlf_checkout_counts_normalized_bytes(self):
        # 1,530 content bytes + 6 newlines = 1,536 normalized bytes.
        # CRLF materializes to 1,542 bytes, which used to fail on Windows.
        lf = b"x" * 1530 + b"\n" * 6
        crlf = lf.replace(b"\n", b"\r\n")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "DESIGN.md").write_bytes(crlf)
            errors, warnings = lint.check_design_size(root)
        self.assertEqual(errors, [])
        self.assertEqual(warnings, [])

    def test_oversize_contract_is_still_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "DESIGN.md").write_bytes(b"x" * 1537)
            errors, _ = lint.check_design_size(root)
        self.assertTrue(any("1536" in error for error in errors))


class EditorialTests(unittest.TestCase):
    def test_valid_contract(self):
        errors, warnings = lint.validate_editorial(VALID_TOKENS, VALID_UI)
        self.assertEqual(errors, [], warnings)
        self.assertEqual(warnings, [])

    def test_unscoped_ui_is_rejected(self):
        errors, _ = lint.validate_editorial(VALID_TOKENS, ".panel { color: var(--ed-ink); }")
        self.assertTrue(any("unscoped selector" in e for e in errors))

    def test_raw_color_is_rejected(self):
        errors, _ = lint.validate_editorial(
            VALID_TOKENS,
            VALID_UI + '\nhtml[data-ui="editorial"] .x { color: #fff; }',
        )
        self.assertTrue(any("raw color" in e for e in errors))

    def test_bad_size_is_rejected(self):
        errors, _ = lint.validate_editorial(
            VALID_TOKENS.replace("--ed-t-section: 15px;", "--ed-t-section: 14px;"),
            VALID_UI,
        )
        self.assertTrue(any("14px" in e for e in errors))

    def test_italic_and_weight_are_rejected(self):
        bad_ui = VALID_UI + (
            '\nhtml[data-ui="editorial"] .x { font-style: italic; font-weight: 600; }'
        )
        errors, _ = lint.validate_editorial(VALID_TOKENS, bad_ui)
        self.assertTrue(any("italic" in e for e in errors))
        self.assertTrue(any("font-weight" in e for e in errors))

    def test_missing_balance_is_rejected(self):
        errors, _ = lint.validate_editorial(
            VALID_TOKENS,
            VALID_UI.replace("  text-wrap: balance;", ""),
        )
        self.assertTrue(any("text-wrap" in e for e in errors))


class NativeTests(unittest.TestCase):
    def test_valid_native(self):
        tokens = """
html[data-ui="native"] {
  --nt-glow: #F2C97A;
  --nt-radius-ribbon: 8px;
  --nt-radius-panel: 26px;
  --nt-font: -apple-system, sans-serif;
}
"""
        ui = """
html[data-ui="native"] .panel {
  border-radius: var(--nt-radius-panel);
  background: var(--nt-glow);
  color: #111113;
}
"""
        errors, warnings = lint.validate_native(tokens, ui)
        self.assertEqual(errors, [])
        self.assertEqual(warnings, [])

    def test_native_rejects_card_radius_white_glow_and_serif(self):
        tokens = """
html[data-ui="native"] {
  --nt-glow: #F2C97A;
  --nt-radius-panel: 26px;
  --nt-font: -apple-system, sans-serif;
}
"""
        ui = """
html[data-ui="native"] .panel {
  border-radius: 14px;
  background: var(--nt-glow);
  color: #fff;
  font-family: Georgia, serif;
}
"""
        errors, _ = lint.validate_native(tokens, ui)
        self.assertTrue(any("12–16px" in e for e in errors))
        self.assertTrue(any("white text" in e for e in errors))
        self.assertTrue(any("serif" in e for e in errors))


class HtmlStructureTests(unittest.TestCase):
    def test_current_index_has_unique_ids_and_resolvable_references(self):
        errors, warnings = lint.check_html_structure(ROOT)
        self.assertEqual(errors, [], warnings)

    def test_duplicate_id_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text(
                '<html><body><div id="stage"></div><span id="stage"></span></body></html>',
                encoding="utf-8",
            )
            errors, _ = lint.check_html_structure(root)
        self.assertTrue(any("duplicate id 'stage'" in error for error in errors))

    def test_dangling_aria_reference_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text(
                '<html><body><button aria-controls="missing">Go</button></body></html>',
                encoding="utf-8",
            )
            errors, _ = lint.check_html_structure(root)
        self.assertTrue(any("aria-controls" in error and "missing" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
