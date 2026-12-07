# 实证案例：离线缓存按应用隔离

基线：`c647f08`。Chroma 部署在 GitHub Pages 根路径，SGM 配装工具等站点可以同域运行。Chroma 的 Service Worker 以前在激活时删除其余所有缓存，并会在离线访问某些同域子路径时误显示 Chroma 首页。

**验收目标：** 只清理旧 Chroma 缓存；不拦截邻站页面或资源；Chroma 自己的首页和已预缓存的资源仍可离线打开。无需改 UI、图库素材或工程文件格式。

| 观测 | 基线 | 修复后 |
|---|---|---|
| Chroma 激活后，同域的 SGM 模拟缓存 | 被删除 | 保留 |
| Chroma 激活后，旧 Chroma 缓存 | 被删除 | 仍被删除 |
| 离线访问无独立 Worker 的邻站测试地址 | 错误显示 Chroma 首页 | 正常报网络不可用，不显示错页 |
| 离线打开 Chroma 首页并读取核心脚本 | 成功 | 仍成功 |

复测环境：本地静态 HTTP，Chromium 158。分别以独立浏览器上下文运行基线与补丁，先写入两个模拟缓存，进入首页并等 Worker 开始控制页面，再断网。用带查询参数的 `/index.html` 检查首页回退，读取 `/scripts/app.js?v=27` 检查核心脚本，并访问模拟邻站 `/sgm-build-optimizer/index.html`。未对线上 SGM 或手机真机做断网测试。

自动回归：`node --test tests/chroma-service-worker.test.cjs`。基线 5 项中 4 项失败；补丁版 5 项全通过。后续由原有 Python 测试入口一并运行这些用例。
