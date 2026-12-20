# WorkBuddy 发布提示词 · 自在成长 v3.0.0

请处理 GitHub 仓库 `issac-js/response-autonomy-trainer` 的 v3.0.0 候选版本。沿用原 WorkBuddy 应用、原分享地址 `https://response-autonomy-trainer.app.workbuddy.host/?sharecode=O6CO6UZJWZ`、原后端和原账号配置。只更新白名单静态资源。不要覆盖本地工作树、修改数据库结构、接触个人学习资料或替用户开启同步。不从 main 取包。以下为可直接执行的交付流程。

## 取得物料

在空的临时目录运行以下命令。使用已有的 GitHub 授权。先将交付消息中的两个完整提交号分别设为 SOURCE_SHA 和 DOWNLOAD_SHA。Windows 建议在 Git Bash 中执行，Python 命令按实际环境使用 python3 或 python。

```bash
set -eu
repo=https://github.com/issac-js/response-autonomy-trainer.git
git clone --depth 1 --branch release/v3.0.0 "$repo" src
git clone --depth 1 --branch downloads/v3.0.0 "$repo" downloads
test "$(git -C src rev-parse HEAD)" = "$SOURCE_SHA"
test "$(git -C downloads rev-parse HEAD)" = "$DOWNLOAD_SHA"
(cd downloads && sha256sum -c SHA256SUMS-downloads.txt)
(cd src && sha256sum -c SHA256SUMS.txt && python3 rebuild.py && git diff --exit-code -- index.html)
python3 src/tools/release_bundle.py --output rebuilt.zip
python3 - <<'PY'
import hashlib, pathlib, zipfile
from pathlib import Path
z = Path("downloads/response-autonomy-trainer-v3.0.0-static.zip")
expected = "1a06feab25977c167ae6c41ccc83ceaedaa2222fa610fd22b5cc96f3085627e9"
if hashlib.sha256(z.read_bytes()).hexdigest() != expected:
    raise SystemExit("Unexpected published ZIP")
with zipfile.ZipFile(z) as package, zipfile.ZipFile("rebuilt.zip") as rebuilt:
    if sorted(package.namelist()) != sorted(rebuilt.namelist()) or len(package.namelist()) != 10:
        raise SystemExit("Unexpected files")
    for name in package.namelist():
        if package.read(name) != rebuilt.read(name):
            raise SystemExit("Rebuild mismatch " + name)
        if name != "SHA256SUMS.txt" and package.read(name) != (Path("src") / name).read_bytes():
            raise SystemExit("Source mismatch " + name)
    package.extractall("candidate")
PY
(cd candidate && sha256sum -c SHA256SUMS.txt)
```

## 验收与发布

1. 在 `src` 运行 `node .agents/skills/rat-learning-design/guard.cjs check`，阅读 AGENTS.md 和 DELIVERY_v3.0.0.md。核实源码 SHA 与交付消息一致。可用 `gh run list --repo issac-js/response-autonomy-trainer --commit <源码完整SHA>` 找到 offline-checks 并查看 jobs。确认 core、Chromium、WebKit 三项作业全部通过，检查 Skill 设计检查结果，iOS Simulator 单列。补丁只供从 v2.0.0 复原，不能再叠加到成品源码。
2. 在候选环境以合成数据完成下列检查。仅限本人受控使用。核实原应用访问限制，分享码本身不足以证明访问受限。独立专业复核尚未完成，保留提示和待审清单，量表计分保持关闭，允许本人受限发布。若无法限制访问，仅做隔离预览，不扩大公开范围。核对平台模型处理及留存告知。必要检查失败或无法核实，保留原线上版本，报告具体缺口。不要自行宣称临床有效。
3. 通过后先备份线上当前实际版本的完整静态包、匹配的 sw.js 和哈希。只发布 candidate 中清单列出的九个文件，保持相对路径。不要部署源码、补丁、文档、测试、校验清单或整个仓库。不要新建另一个应用。
4. 访问原分享地址。核对 APP_VERSION 3.0.0、response-autonomy-shell-v3.0.0 和九个线上文件的字节。保存练习后关闭该应用所有标签和主屏窗口再打开，以便等待中的离线壳接管。复测下面的流程，记录设备、结果和未验项。
5. 发布后出现阻断性问题，恢复整套备份与匹配的服务工作线程，按同样的方法重新打开并确认离线版本。不清站点数据，不用旧版覆盖个人记录。报告发布状态、原地址、两个提交、哈希、CI 作业链接、验收结果与回滚点。

不要动用户真实数据或清空站点。备份中不要复制用户输入，回退前提示用户保留未提交原话。真实设备与外部模型如无条件可单列未验，不能冒充通过。线上若已是同一版且九项字节相同，只验收。若发现更高版本或未知改动，不要覆盖。

## V3.0.0 必验的教学和交互

- 心理学书架 → 读入门故事 → 读第一课。确认“再改改”先有目标与故事，再有通俗解释、实际对白和面对不当对待的办法。切换简明、标准、深入，写到一半的文字与阅读标记应保留。观察在家庭开销场景中能否讲清休息、核实和紧急止损的区别。没有实际读者时理解效果写待验。
- 检查七条路线的首课和沿路线继续，课内九种问法仅追加可编辑文字，不发送、不沿用旧同意。检查 320 像素下长选项、深度按钮和阅读导航。
- 更多工具 → 心理学书架 → 职场与组织心理 → 同事只回一个“哦”，是在生我的气吗？未作答时，首段、机制、生活示范和行动建议直接可见。点跳过练习，能标记已读并翻页。标记想复习后重新打开书架，检查复习入口、取消及清空。不记录答题原话。
- 回到本课，分别点两个具体选项及直接看解析，三种情况都应解释理由和条件变化，点“再想一次”应清除选择。第一问输入合成短句“先不猜动机”，点击提交应就地得到本机反馈。展开换个条件，第二问输入“先不猜动机”，应提示补充交接确认。修改为“请确认今天能接收吗”，旧反馈清掉，重新提交得到新的对照。以上均应在断网可用。
- 复测双向边界、有限复盘、自我关怀、沟通两轮、多轮模拟和自主模拟。选一轮原话点评，允许删改副本，不改变原回答、成绩或进度。卡片库可以按 RA-001 搜索。
- 在获准使用模型的隔离测试环境，用合成内容分别验证三种功能。书架答疑和开放题点评应返回有内容的自然语言，原有“想说说心里话”的模型功能仅选固定回应卡。不要把选卡返回或 HTTP 成功当成新功能通过。逐次查看预览、授权后再发送。真实模型联调仅使用明确批准的合成问答，不发送用户信息。
- 课堂提问示例“简短回复为什么让人紧张？”，随后追问“换一个家庭里的例子”。核对能解释原因，能承接上下文，取消附带问答后不得发送前文。使用练习按钮点评“今天能接收吗”，核对引用真实、改写贴题、未臆测动机。错误、无权限或超时不自动重发。判断安全拦截只用模拟，不发真实危险情境到云端。检查改字撤销同意、离页后不显示迟到回复。
- 同一浏览器本机资料共享。用隔离的合成 A/B 账号验证本机已绑定 A 时 B 不会自动上传、强制上传或强制拉取覆盖。不要拿用户现有账号进行切换实验。检查阅读标记、照顾区临时文本和问答不进入训练备份或同步。
- 记录测试版本、各入口结果、失败步骤、现场模型质量和设备边界。若出现泄露、异常覆盖、关键练习无法提交、模型实际错误或安全拦截失效，保留原版或完整回退。不要写入任何真实答卷和认证信息。报告保存在 release/ACCEPTANCE_v3.0.0.md。

## 既有场景回归

- 新用户首页三入口。更多工具能打开所有训练、记录和设置。紧急帮助随时可达。320 像素宽、横屏、字体放大、键盘首击和草稿续练正常。
- 心理学书架 12 章均有案例与例外。职场练习第一题可到对应沟通课。沟通练习转真实计划时，情境与动作分开，可编辑，已有草稿优先，不自动保存。自主回应模拟结束后可以带入预测。预测留空也能建计划。
- 首页「记一次尝试」只填实际情况，保存后回看并验证建议。未知项不计成否定。主动选“信息说够”对应项为否时，建议可进入简要表达课。按我的节奏设置首页课程、回应偏好和隐藏提示，刷新验证，再恢复默认。偏好不得进入同步数据。

- 从更多工具进入「按心情找支持」，验证七个入口、三种精力、有限复盘、双向请求和拒绝、书架搜索、十个职场情境与条件对照。随时能休息或退出。确认旧版训练与草稿续练、职场交接及风险隔离仍可用。
- 对「想说说心里话」使用合成文字。本机回应无模型请求。切换模式或改字要重新同意。真实模型联调只用无敏感内容的测试账号和明确的单次同意。用本地模拟验证安全提示、模型异常、迟到响应与未授权发送。紧急帮助可离线直达。
- 生活观察只在本浏览器，修改、刷新、跨日查看、按日删除、全部清空。检查训练导出、模型请求和同步载荷均不包含生活观察与照顾页的临时文字。真实计划和实际观察属于训练记录，可随训练备份与同步。用隔离账号检验登录、同步、刷新和退出。
- 真实 iPhone Safari 和主屏模式分别验收键盘首击、字号、横屏、更新、离线与记录保留。模拟器不能代替真机。没有硬件时明确列为未验。
