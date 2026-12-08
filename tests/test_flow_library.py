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

    def test_gallery_index_is_lightweight_and_scenes_are_lazy(self):
        index = json.loads(
            (ROOT / "assets" / "flow-originals.json").read_text(encoding="utf-8")
        )
        scenes = json.loads(
            (ROOT / "assets" / "flow-scenes.json").read_text(encoding="utf-8")
        )
        self.assertGreater(len(index), 0)
        self.assertTrue(all("scene" not in item for item in index))
        self.assertEqual({item["id"] for item in index}, set(scenes))
        self.assertTrue(all(isinstance(scene, dict) and "grid" in scene for scene in scenes.values()))
        self.assertLess((ROOT / "assets" / "flow-originals.json").stat().st_size, 200_000)
        js = (ROOT / "scripts" / "app.js").read_text(encoding="utf-8")
        self.assertIn("flow-scenes.json", js)
        self.assertIn("ensureOriginalScenes", js)

    def test_library_ui_exposes_image_gradient_group(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        js = (ROOT / "scripts" / "app.js").read_text(encoding="utf-8")
        self.assertIn('<option value="image">图片渐变</option>', html)
        self.assertIn("flow-image-originals.json", js)
        self.assertIn("group==='image'", js)
        self.assertIn("!!item.image", js)

    def test_image_gradient_apply_is_additive_and_has_a_thumbnail_fallback(self):
        js = (ROOT / "scripts" / "app.js").read_text(encoding="utf-8")
        sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        self.assertIn("item?.image?'add'", js)
        self.assertIn("正在应用…", js)
        self.assertIn("使用内嵌缩略图", js)
        self.assertIn("flow-image-originals.json?v=15", sw)


if __name__ == "__main__":
    unittest.main()
