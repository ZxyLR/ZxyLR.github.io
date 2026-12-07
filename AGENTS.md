# Chroma Agent 工作约定

Chroma 是部署到 GitHub Pages 的纯前端工具。默认用独立分支复核，不直接推送会触发部署的 main。图片、帧和工程文件在浏览器内处理；不要为性能优化引入服务器上传，也不要静默改变已有工程文件格式或输出精度。

## 把改动变成可验收的实验
1. 先写清要改善的用户操作、理想目标、必须保持的行为和同一组验收输入。需要速度时先测，再谈倍数；未测不要承诺。
2. 修 Bug 先加失败用例，再修复；随后原样重跑。纯重构应先记录现有行为，再证明没变，不用行数凑成绩。
3. 设计规则看 [DESIGN.md](DESIGN.md)。修改交互或样式时，同时检查错误提示、焦点和窄屏；自动检查不能代替视觉验收。
4. 真实画布、序列回写、图片蒙版和导出有数据变更风险。使用可丢弃的输入复测，不拿真实项目做破坏性测试。

Chroma 的离线缓存只能读取、更新和清理自己的数据，不拦截邻站路径。改 Service Worker 时跑[离线隔离用例](docs/engineering/offline-cache-isolation.md)。

## 提交前
- `python3 -m unittest discover -s tests -p 'test_*.py'`（需要 Node.js 22 或以上以运行 JS 行为测试）
- `python3 scripts/lint_design.py`
- `for f in scripts/*.js sw.js; do node --check "$f" || exit 1; done`
- 对影响界面的改动，用 `python3 -m http.server 8080` 从本地 HTTP 入口验收，注明实际测过的浏览器和设备。

汇报写清「改了什么、基线和结果、如何复现、还没测什么」。[首轮实证案例：Flow 图库恢复](docs/engineering/flow-gallery-recovery.md)。
