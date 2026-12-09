"""Guards for the first-paint loading path."""

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
APP = (ROOT / "scripts/app.js").read_text(encoding="utf-8")
THEMES = (ROOT / "scripts/ui-themes.js").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class BootPerformanceTests(unittest.TestCase):
    def test_only_coral_css_blocks_first_paint(self):
        styles = re.findall(
            r'<link\b[^>]*rel=["\']stylesheet["\'][^>]*href=["\']([^"\']+\.css[^"\']*)["\']',
            INDEX,
            re.IGNORECASE,
        )
        self.assertEqual(styles, ["./styles/chroma.css?v=28"])

    def test_saved_skin_is_chosen_before_the_base_stylesheet(self):
        choose = INDEX.index("localStorage.getItem('chroma-ui-style')")
        base = INDEX.index('href="./styles/chroma.css')
        self.assertLess(choose, base)

    def test_non_coral_skins_are_injected_on_demand(self):
        for name in ("tokens-native.css", "ui-native.css", "tokens-btd6.css", "ui-btd6.css", "tokens-editorial.css", "ui-editorial.css"):
            self.assertIn(name, INDEX)
            self.assertIn(name, THEMES)
        self.assertIn("ensureThemeCSS", THEMES)
        self.assertIn("dataset.chromaTheme", INDEX)

    def test_pixel_detector_and_gpu_remap_are_not_boot_scripts(self):
        self.assertNotIn("grid-detect.js", INDEX)
        self.assertNotIn("gpu-remap.js", INDEX)
        self.assertIn("ensureGridDetect", APP)
        self.assertIn("requestIdleCallback", APP)
        self.assertIn('rel="preload" href="./scripts/app.js', INDEX)

    def test_photo_converter_is_loaded_only_on_demand(self):
        for name in ("pixel-convert.js", "pixel-presets.js"):
            self.assertNotIn(name, INDEX)
            self.assertIn(name, APP)

    def test_service_worker_does_not_prefetch_optional_assets(self):
        core = SW.split("const CORE_ASSETS = [", 1)[1].split("];", 1)[0]
        for optional in (
            "styles/chroma.css",
            "styles/tokens-native.css",
            "styles/ui-editorial.css",
            "scripts/grid-detect.js",
            "scripts/pixel-convert.js",
            "scripts/pixel-presets.js",
            "scripts/gpu-remap.js",
            "assets/demo.webp",
        ):
            self.assertNotIn(optional, core)
        self.assertIn("requestIdleCallback(registerWorker", APP)


if __name__ == "__main__":
    unittest.main()
