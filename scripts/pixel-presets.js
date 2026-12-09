/* Original Chroma photo-to-pixel recipes. Descriptions state visible tradeoffs;
   the underlying sampling and palette mapping live in the shared render pipeline. */
(function () {
  'use strict';

  // Presets only own these scalar style controls. Crops, detected grids, source
  // pixels, custom palettes and export dimensions stay on the caller's state.
  const defaults = Object.freeze({
    photoSize:32, block:1, crisp:false, outline:false, limit:256,
    paletteId:'auto', dither:'none', brightness:0, contrast:0
  });

  function recipe(id, title, description, settings) {
    return Object.freeze({id, title, description, settings:Object.freeze({...defaults, ...settings})});
  }

  const list = Object.freeze([
    recipe('true-color', '原色写照', '64 × 64 · 不限色；适合人像和柔和渐变。', {
      photoSize:64
    }),
    recipe('icon-16', '四色图标', '16 × 16 · 从原图提取至多四色，用清晰色块概括小物件。', {
      photoSize:16, crisp:true, limit:4, contrast:12
    }),
    recipe('rpg-item', 'RPG 道具', '32 × 32 · 至多十二色；加强轮廓，让小道具更好辨认。', {
      crisp:true, outline:true, limit:12, contrast:8
    }),
    recipe('dmg', '绿幕掌机', '32 × 32 · 四阶绿搭配规则网点，模拟掌机液晶屏。', {
      limit:4, paletteId:'gbdmg', dither:'bayer4', contrast:8
    }),
    recipe('pico8', 'PICO-8 色块', '32 × 32 · 固定十六色，不加抖动，保留整块亮色。', {
      crisp:true, limit:16, paletteId:'pico8'
    }),
    recipe('ink', '黑白印刻', '64 × 64 · 仅用黑白两色，以疏密不同的点表现明暗。', {
      photoSize:64, limit:2, paletteId:'mono', dither:'atkinson', contrast:12
    })
  ]);

  function apply(state, id) {
    const preset = list.find(item => item.id === id);
    return preset ? {...state, ...preset.settings} : {...state};
  }

  const api = Object.freeze({list, apply});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ChromaPixelPresets = api;
})();
