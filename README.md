# Chroma · 渐变映射工作台

纯前端、浏览器内本地处理的色彩与像素实验工作台，支持**渐变映射**、**像素转换**、**精灵动画与 GIF 导出**、**渐变文字**及 **Flow 纹理编辑**，无需上传服务器即可完成创作与导出。

在线访问：<https://zxylr.github.io/>

## 核心特性

- **渐变映射与多图层合成**：多画板工作区、预设色带、色阶/亮度/对比度/饱和度、选区蒙版。
- **像素转换与精灵动画**：Web Worker 原图网格探测、16/32/64 方形转像素、同图风格对比、GIF 后台编码与导入。[操作说明](docs/engineering/photo-to-pixel.md)
- **渐变文字与 Flow 编辑**：独立子工作台按需加载，主题与亮暗状态同步。
- **四套界面风格**：Coral、Native、BTD6、Editorial；工作台栏实时切换并独立记忆。
- **画布滚轮分区导航**：像素上滚轮缩放、空白留白区纵向平移；快捷尺寸、真实画布与导出链路保留。

## 设计系统

- `styles/tokens-*.css` 是颜色、字号、间距、圆角的唯一事实来源。
- `DESIGN.md` 只保留不可自动化的设计契约；Native 长文在 `docs/design/native.md`。
- `python3 scripts/lint_design.py` 检查皮肤作用域、Native/Editorial 硬规则、资源引用与 HTML/CSS 基础质量。

## 本地预览

子模块通过 `fetch()` 按需加载，请使用静态 HTTP 服务，不要直接双击 `file://`：

```bash
python3 -m http.server 8080
# 打开 http://localhost:8080
```

## 部署

推送 `main` 后，GitHub Actions 工作流 `Build & Deploy Chroma to GitHub Pages` 会执行语法检查、设计门禁、内容哈希缓存标记，并部署到 GitHub Pages。无需本地构建。
