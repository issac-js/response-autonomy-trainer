# WorkBuddy 发布指令 · v0.22.0

请把 `issac-js/response-autonomy-trainer` 的 `v0.22.0` 发布到现有 WorkBuddy 应用。原分享入口为 `https://response-autonomy-trainer.app.workbuddy.host/?sharecode=O6CO6UZJWZ`。GitHub 的 `downloads/v0.22.0` 分支包含白名单静态包、补丁、下载校验清单和本提示词。 [GitHub 下载分支](https://github.com/issac-js/response-autonomy-trainer/tree/downloads/v0.22.0)

1. 在现有仓库执行 `git fetch origin tag v0.22.0` 和 `git worktree add --detach ../rat-v0.22.0 v0.22.0`。在新工作树读取 `AGENTS.md` 和 `DELIVERY_v0.22.0.md`，记录 `git rev-parse HEAD`。核对 17 课、34 个变式、108 道快练题，包含 Q103–Q108 及 Q103/Q104 授权对照。
2. 执行 `sha256sum -c SHA256SUMS.txt` 和 `python3 rebuild.py`，用 `git diff --exit-code -- index.html` 核对构建一致。取交付文件时执行 `git fetch origin refs/heads/downloads/v0.22.0` 和 `git worktree add --detach ../rat-v0.22.0-downloads FETCH_HEAD`，进入下载工作树运行 `sha256sum -c SHA256SUMS-downloads.txt`。静态 ZIP 的 SHA-256 为 `78c8adbd1403770a7aaf32dd9cefae802dee6d8022a27908f3e239560b35cd5e`。如需重建，从源码工作树执行 `python3 tools/release_bundle.py --output ../verified-response-autonomy-trainer-v0.22.0-static.zip`，校验重建包与下载版本一致。可在 Git Bash 运行这些命令。
3. 核对该源码提交的 `offline-checks`。core、Chromium 和 WebKit 实际通过后继续，iOS Simulator 单列。保留作业链接。必需作业失败或结论无法核实时，保持待发布并报告具体原因。
4. 备份线上当前实际版本的完整静态包、匹配的 Service Worker 和哈希。仅用通过校验的白名单 ZIP 更新原 WorkBuddy 应用，沿用站点、分享入口、PWA 启动配置和后端。保留学习记录和登录状态。
5. 在原分享入口确认 `APP_VERSION` 为 `0.22.0`，抽查线上 `index.html` 和 `sw.js` 与发布包一致。走完「沟通方法 → 职场交接 → 风险隔离 → 两种授权条件 → 自主表达」，分别验收待核授权和误发资料变式、独立核验、权限内推进、刷新续练、旧草稿和断网重开。用隔离测试账号复核登录和同步，分别记录 iPhone Safari 与主屏入口的实际结果。
6. 若出现阻断发布的问题，恢复备份的整套静态包及匹配的 Service Worker。保存练习后关闭本应用所有窗口，再重开核对离线版本和记录。回报发布状态、访问地址、源码 SHA、ZIP SHA、CI 链接、线上验收结果与回滚点。
