# Chroma · 渐变映射工作台

纯前端、浏览器内本地处理的色彩与像素实验工作台，支持**渐变映射**、**像素转换**、**精灵动画与 GIF 导出**、**渐变文字**及 **Flow 纹理编辑**，无需上传服务器即可在本地完成创作与导出。

在线访问：<https://zxylr.github.io/>

## 核心特性

- **渐变映射与多图层合成**：支持多画板工作区、预设色带、色阶/亮度/对比度/饱和度独立调节与选区蒙版。
- **像素画转换与网格自动识别**：内置 Web Worker 像素网格探测、裁切预设与色彩抖动控制。
- **精灵帧动画与后台 GIF 导出**：基于独立 Web Worker 编码 GIF，导出过程不阻塞界面交互。
- **按需懒加载与离线 PWA**：子工作台（Flow 编辑器、Flow 图库、渐变文字）按需加载，支持安装到桌面并离线使用。
- **浅色 / 暗色工作台切换**：顶栏与工作台栏均可一键切换浅色与暗色界面，减少环境光对色彩判断的干扰。
- **多套界面风格**：Coral（默认）、Native（iOS 玻璃拟态）、BTD6（气球塔防6 木质卡通）三套皮肤，可在工作台栏实时切换并独立记忆；渐变文字子窗口会同步当前皮肤与亮暗主题。
- **画布滚轮分区导航**：滚轮落在实际像素上保持缩放与 Shift 调笔宽；落在画布框内的空白留白区则纵向平移画布，放大查看长序列时不再误触缩放。

## 目录结构

```text
.
├── index.html                  # 主入口（已拆包瘦身）
├── manifest.webmanifest        # PWA 应用清单
├── sw.js                       # 离线缓存 Service Worker
├── DESIGN.md                   # Native / BTD6 视觉规范
├── styles/
│   ├── chroma.css              # 合并后的基础样式表与暗色主题层
│   ├── tokens-native.css       # Native 设计变量
│   ├── ui-native.css           # Native 玻璃拟态皮肤
│   ├── tokens-btd6.css         # BTD6 设计变量
│   └── ui-btd6.css             # BTD6 木质卡通皮肤
├── scripts/
│   ├── app.js                  # 主工作台逻辑、暗色切换与防误关保护
│   ├── ui-themes.js            # 多界面风格切换与持久化
│   ├── grid-detect.js          # 像素网格探测模块
│   ├── gif-worker.js           # 独立 Web Worker GIF 编码器
│   └── sub-studios.js          # 渐变文字桥接、移动端抽屉与帮助弹窗
├── assets/
│   ├── demo.webp               # 默认示例底图
│   ├── flow-originals.json     # Flow 图库数据（按需加载）
│   ├── flow-editor.html        # Flow 编辑器子应用（按需加载）
│   ├── text-studio.html        # 渐变文字子应用（按需加载）
│   ├── text-studio-coral.css   # 渐变文字主题样式（按需加载）
│   ├── icon-192.png            # PWA 图标 (192×192)
│   └── icon-512.png            # PWA 图标 (512×512)
├── og.png                      # 社交分享封面图
├── .nojekyll                   # 禁用 GitHub Pages Jekyll 处理
└── THIRD_PARTY_NOTICES.md      # 第三方开源组件许可声明
```

## 本地预览与部署

因为子模块采用按需 `fetch()` 加载，本地预览请通过任意静态 HTTP 服务启动（请勿直接 `file://` 双击打开）：

```bash
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```

部署到 GitHub Pages 无需构建步骤，将全部文件推送至仓库默认分支即可生效。
