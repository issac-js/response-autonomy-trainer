# 跨项目产品设计与持续改进 · 1.0.0

此分支单独分发两项用户级 Codex Skill。不要将此分支合并到应用主线，也不需要把它部署到网站。包中没有用户记录、账号、项目数据、模型对话或个人经验数据库。

## 组成

- [product-design-evolution](product-design-evolution/SKILL.md) 覆盖完整任务、产品设计、开发、缺陷、验收和交付。详见 [12 项设计维度](product-design-evolution/references/design.md)。
- [product-domain-review](product-domain-review/SKILL.md) 按需应用教学、心理支持、财务、协作、AI、分析、CLI 与 API 的约束。
- 项目级 Skill 继续跟随项目。例如在自在成长 v3.0.0 上仍使用 rat-learning-design。通用层不会直接编辑项目或替换本地规范。

[规则表](product-design-evolution/references/principles.json) 含 13 条从历史项目抽象的经验、1 条首次拒绝写入后读取失败的经验、4 条其他领域的设计示例。规则包含适用条件、预防、验收和例外。参见[持续改进说明](product-design-evolution/references/evolution.md)。

## 在另一台电脑上使用

使用 Python 3.9 或更新版本，无第三方依赖。解压到空目录或只取此分支，在本说明所在目录运行以下命令。Windows 可将 python3 换为 py -3。若文件来自他人，应先核对可信来源的包摘要并检查脚本。

```sh
python3 tests.py
python3 install.py
```

安装器仅将两个 Skill 放入当前用户的 `~/.agents/skills`。文件相同可重复执行，遇到同名不同内容时会停下，先比较与备份定制内容。已有项目文件和账号设置保持不变。开启新会话让客户端重新发现 Skill。支持本地 codex app-server 协议时可以运行 `python3 verify_discovery.py .` 验证用户级可见性，可追加其他目录。此命令不启动模型对话。

## 日常使用

可以直接说“用 $product-design-evolution 走查这个表单，从输入、保存到再次打开，看看最容易出错的地方”。也可以用 $product-domain-review 补充财务、教学等领域验证。允许模型按上下文选择，是否自动调用取决于客户端、任务和当前环境。需要在每次任务中优先使用时，在 Codex 账号个性化设置的自定义指令里说明偏好。用户目录安装不能自动同步至所有新设备和临时云环境。

```sh
python3 ~/.agents/skills/product-design-evolution/scripts/lessons.py recall ux data
python3 ~/.agents/skills/product-design-evolution/scripts/lessons.py recall data finance
python3 ~/.agents/skills/product-design-evolution/scripts/lessons.py review
python3 ~/.agents/skills/product-design-evolution/scripts/lessons.py check
```

同一用户环境复用一份本地经验库。工具不会扫描项目或后台采集。只在任务中由代理主动核实并记入，需允许用户目录写入。更换电脑只安装包内初始规则，自行积累的条目不会上传。没有任何规则能授权发布、外发或变更数据。主观体验和行业结论要由对应人员验证。

## 维护与回退

安装内容由 SKILL-SHA256.txt 校验。测试使用临时目录，不改个人经验库。若需停用，可以在有此功能的客户端禁用这两个 Skill，或把对应两个目录移出用户 Skill 目录后开启新会话。经验库单独保存在用户主目录下的 .local/share/product-design-evolution 中，停用不删除数据。不要把整个用户目录或本机经验库提交到版本库。

## 验收范围

13 项自动化用例覆盖读取、领域隔离、跨目录复用、首次拒绝后恢复、重试去重、停用/恢复、重复规则、审核、敏感样例拦截、重复安装、避免覆盖、包损坏和损坏数据。测试通过不保证所有敏感信息都可检测。每次增加文字仍需人工或代理先做脱敏复核。
