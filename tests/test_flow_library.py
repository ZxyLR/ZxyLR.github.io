import json
import struct
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ImageGradientLibraryTests(unittest.TestCase):
    def setUp(self):
        self.items = json.loads(
            (ROOT / "assets" / "flow-image-originals.json").read_text(encoding="utf-8")
        )

    def test_image_gradients_are_registered_and_unique(self):
        self.assertEqual(len(self.items), 2)
        ids = [item["id"] for item in self.items]
        self.assertEqual(len(ids), len(set(ids)))
        base_ids = {
            item["id"]
            for item in json.loads(
                (ROOT / "assets" / "flow-originals.json").read_text(encoding="utf-8")
            )
        }
        self.assertFalse(base_ids.intersection(ids))

    def test_image_gradient_assets_exist_at_512_pixels(self):
        for item in self.items:
            self.assertTrue(item.get("image"))
            self.assertTrue(item.get("thumb", "").startswith("data:image/webp;base64,"))
            png = item.get("png", "")
            self.assertTrue(png.startswith("./assets/"), png)
            path = ROOT / png.removeprefix("./")
            self.assertTrue(path.is_file(), path)
            header = path.read_bytes()[:24]
            self.assertEqual(header[:8], b"\x89PNG\r\n\x1a\n")
            width, height = struct.unpack(">II", header[16:24])
            self.assertEqual((width, height), (512, 512))

    def test_library_ui_exposes_image_gradient_group(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        js = (ROOT / "scripts" / "app.js").read_text(encoding="utf-8")
        self.assertIn('<option value="image">图片渐变</option>', html)
        self.assertIn("flow-image-originals.json", js)
        self.assertIn("group==='image'", js)
        self.assertIn("!!item.image", js)


if __name__ == "__main__":
    unittest.main()
