# 交易架构图册

图册保留原有纸色、钴蓝、业务导航、图版和侧注。左下角显示版本与更新日志。桌面和移动端均可阅读；支持无网络，并在脚本被禁用时直接显示静态图版。仅预览纯文本或完全禁止 HTML 的平台，请使用其支持的格式或下载后用浏览器打开。

## 修改与交付

需要 Node.js 18+，无第三方运行时或构建依赖。完整历史 checkout 下执行：

    npm run build
    npm test

- 编辑 `src/document.html`（页面壳）、`src/styles/`（版式）、`src/runtime/`（导航、选中、指南、版本交互）和 `src/render/`（绘图）。
- 业务图版分别在 `src/data/{orders,payments,messages}.json`。已有图版的数组位置对应已共享的锚点；新图版追加，不重排旧位置。
- `integration.json` 维护对接指南；`schema.json` 是限定到本期交易及收件模块的物理字段与声明外键。`spreads` 将每张物理表完整展示一次，业务关联不冒充外键。键及复合索引按定义保存。
- `releases.json` 是版本与历史日志的单一业务来源。历史发布未编号的用真实提交号，不追溯编造版本。
- 同一组绘图、业务说明及对接内容函数同时生成交互视图和静态图版。移动端无脚本时可展开完整关系图并在图内横向滚动。静态图版直接写入 HTML，在交互初始化成功后才隐藏；不是另一套讲义。无脚本时用模块目录和原生链接浏览，不能交互缩放或复制示例。
- 构建输出：`index.html`（现有 Pages 入口）和 `dist/交易架构图册.html`（相同字节，下载即用）。不要手改构建产物。保留 `CNAME` 和 `.nojekyll`。不附加任何远端工作流。
- `test/atlas.test.mjs` 验证原已发布锚点及内容、图版/指南数量、物理结构覆盖与键的完整性、两次构建的确定性。本地浏览器验收使用 `scripts/browser-qa.py`，须另外提供 Playwright Python 和兼容的 Chromium 程序，运行 `CHROME_PATH=/path/to/chromium python scripts/browser-qa.py`。逐路由比较交互和静态图版的图文、规则、分支、说明、关联入口，并按原始数据验证无脚本状态。
