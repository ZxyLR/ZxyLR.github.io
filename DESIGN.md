# Chroma Design Contract

> 值以 `styles/tokens-*.css` 为准；Native 全文：`docs/design/native.md`。

## 边界

1. **中性画布**：`.canvas-stage`、`#ptStage`、`#ptCropArea` 在任意皮肤下保持中性灰，强调色不得进入调色背景。
2. **Native**：左上冷雾、右上局部暖光，不整屏发黄；琥珀 2–4 处/屏。面板 24/26/28px 圆角，不做 12–16px 中间卡片；`#F2C97A`/`#F3CB84` 上只放 ink 字。
3. **Editorial**：纸白/炭黑、单一 sans、单一强调色；1px 线和 0–2px 圆角，不用阴影和装饰胶囊。展示 28px、区块 15px、条目 13px、辅助 12px。
4. **隔离**：皮肤规则必须在 `html[data-ui="…"]` 内；禁止裸写组件或 `:root` 覆盖别家。渐变文字只跟随 `data-ui`。
5. **Token**：UI 只引用 Token；颜色、间距、字号、圆角不得硬编码（Text Studio 预览除外）。
6. **可访问性**：正文对比度 ≥4.5:1；焦点环可见；状态、错误、空状态文字不得隐藏。装饰可去，功能入口不能消失。
7. **留白**：主区间距 28px / 移动 ≥24px；面板内距 22px；窄屏压装饰。

## 协议

1. Token → 皮肤 → 组件。
2. `python3 scripts/lint_design.py` 必须通过；它只证明机械约束，不证明视觉。
3. 验收：四皮肤 × 亮暗 × 主工作台、导出、像素工作台、Flow 图库、渐变文字。
4. 回归：滚轮导航、快捷尺寸、真实画布、导出/WebP/复制、全局粘贴、GIF 导入导出、渐变文字同步。
