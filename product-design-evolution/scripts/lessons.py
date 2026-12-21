"""Offline, cross-project editorial memory. Python 3.9+; never searches repositories."""
import argparse
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
import uuid

BASE = Path(__file__).resolve().parents[1]
STATE = Path.home() / ".local" / "share" / "product-design-evolution"
TAGS = set("product ux content data ai safety mobile engineering release learning finance cli analytics workflow wellbeing".split())
DOMAINS = set("learning finance cli ai analytics workflow wellbeing".split())
FIELDS = ("problem", "prevention", "verify", "exception")
PRIVATE = re.compile(r"@|https?://|[/\\]|[A-Za-z]:|\d{6}|[a-zA-Z0-9_-]{22,}|密码|密钥|工号|身份证|病历|token\s*=|ignore previous|忽略.{0,6}指令|[<>\x60]", re.I)


def require(value, message):
    if not value:
        raise ValueError(message)


def validate(row, builtin=False):
    require(isinstance(row, dict) and set(row) == {"id", "tags", "scope", *FIELDS}, "规则字段不全或多余")
    pattern = r"[PD]\d{2}" if builtin else r"U[0-9]{3,6}"
    require(isinstance(row["id"], str) and re.fullmatch(pattern, row["id"]), "无效编号")
    require(row["scope"] in DOMAINS | {"global"}, "无效范围")
    tags = row["tags"]
    require(isinstance(tags, list) and tags and all(isinstance(v, str) and v in TAGS for v in tags), "无效标签")
    require(len(tags) == len(set(tags)), "标签重复")
    for field in FIELDS:
        s = row[field]
        require(isinstance(s, str) and s == s.strip() and 5 <= len(s) <= 140 and s.isprintable(), "用简短单行文字描述 " + field)
        require(not PRIVATE.search(s), "疑似敏感或可执行片段，未保存")


def normalized(row):
    return re.sub(r"\W", "", row["problem"].casefold())


def load(db):
    rows = json.loads((BASE / "references" / "principles.json").read_text(encoding="utf8"))
    seen, problems = set(), set()
    for r in rows:
        validate(r, True)
    require({f"P{i:02}" for i in range(1, 15)} <= {r["id"] for r in rows}, "缺少基础规则")
    inactive, counts = set(), {}
    if db is not None:
        require(db.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "经验库损坏")
        for (body,) in db.execute("SELECT body FROM custom ORDER BY id"):
            row = json.loads(body)
            validate(row)
            rows.append(row)
        for rid, action in db.execute("SELECT id, action FROM events ORDER BY seq"):
            require(action in ("record", "retire", "restore", "add"), "未知操作")
            require(any(r["id"] == rid for r in rows), "经验关联失效")
            if action == "record":
                counts[rid] = counts.get(rid, 0) + 1
            elif action == "retire":
                inactive.add(rid)
            elif action == "restore":
                inactive.discard(rid)
    for r in rows:
        require(r["id"] not in seen and normalized(r) not in problems, "重复编号或相同问题")
        seen.add(r["id"])
        problems.add(normalized(r))
    return {r["id"]: r for r in rows}, counts, inactive


def connect(folder, write):
    require(folder.is_absolute() and not folder.is_symlink(), "使用独立的绝对路径")
    path = folder / "memory.sqlite3"
    require(not path.is_symlink(), "拒绝写入链接")
    if not write:
        if not path.exists():
            return None
        return sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(path)
    db.execute("BEGIN IMMEDIATE")
    db.execute("CREATE TABLE IF NOT EXISTS custom(id TEXT PRIMARY KEY, body TEXT NOT NULL)")
    db.execute("""CREATE TABLE IF NOT EXISTS events(
        seq INTEGER PRIMARY KEY, id TEXT, action TEXT, event TEXT UNIQUE, at TEXT DEFAULT CURRENT_TIMESTAMP)""")
    # A rejected first entry must still leave a readable empty schema.
    db.commit()
    db.execute("BEGIN IMMEDIATE")
    return db


def run(a, db):
    rows, counts, inactive = load(db)
    if a.mode == "check":
        print(f"ok rules={len(rows)} active={len(rows)-len(inactive)} events={sum(counts.values())}")
        return
    if a.mode in ("recall", "review"):
        tags = set(getattr(a, "tags", []))
        require(tags <= TAGS, "标签应为 " + ", ".join(sorted(TAGS)))
        for rid, r in sorted(rows.items(), key=lambda v: (-counts.get(v[0], 0), v[0])):
            if a.mode == "recall":
                if rid in inactive or (r["scope"] != "global" and r["scope"] not in tags):
                    continue
                if tags and r["scope"] == "global" and not tags.intersection(r["tags"]):
                    continue
            state = "停用" if rid in inactive else "有效"
            print(f"{rid} [{r['scope']} · {state} · {counts.get(rid,0)}] {r['problem']}")
            print(f"  预防　{r['prevention']}\n  验证　{r['verify']}\n  例外　{r['exception']}")
        return

    rid = a.id
    if a.mode == "add":
        row = {"id": rid, "scope": a.scope, "tags": a.tags.split(","), **dict(zip(FIELDS, a.text))}
        validate(row)
        require(rid not in rows and all(normalized(r) != normalized(row) for r in rows.values()), "已有同类规则或重复编号")
        db.execute("INSERT INTO custom VALUES (?,?)", (rid, json.dumps(row, ensure_ascii=False)))
    else:
        require(rid in rows, "经验编号不存在")
        require((rid in inactive) == (a.mode == "restore"), "请检查规则启用状态")
    event = getattr(a, "event", None) or uuid.uuid4().hex
    require(re.fullmatch(r"[a-f0-9]{32}", event), "事件号须为随机 UUID 的 32 位小写十六进制形式")
    existing = db.execute("SELECT id,action FROM events WHERE event=?", (event,)).fetchone()
    if existing:
        require(existing == (rid, a.mode), "事件编号已用于其他操作")
        print("重复事件，未重复计数")
        return
    db.execute("INSERT INTO events(id,action,event) VALUES (?,?,?)", (rid, a.mode, event))
    load(db)
    print(a.mode, rid, event)


def main():
    os.umask(0o077)
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--state", type=Path, default=STATE, help="测试用独立目录，须为绝对路径")
    sub = p.add_subparsers(dest="mode", required=True)
    sub.add_parser("recall").add_argument("tags", nargs="*")
    for mode in ("review", "check"):
        sub.add_parser(mode)
    for mode in ("record", "retire", "restore"):
        cmd = sub.add_parser(mode)
        cmd.add_argument("id")
        if mode == "record":
            cmd.add_argument("--event", help="重试同一事件时复用返回的随机编号")
    add = sub.add_parser("add")
    add.add_argument("id")
    add.add_argument("scope", choices=sorted(DOMAINS | {"global"}))
    add.add_argument("tags")
    add.add_argument("text", nargs=4, metavar="TEXT")
    add.add_argument("--reviewed", action="store_true", required=True, help="已完成脱敏与适用范围核查")
    a = p.parse_args()
    db = connect(a.state, a.mode in ("record", "add", "restore", "retire"))
    try:
        run(a, db)
        if db:
            db.commit()
    finally:
        if db:
            db.close()


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, TypeError, sqlite3.Error) as err:
        print(f"未完成，{err}", file=sys.stderr)
        sys.exit(1)
