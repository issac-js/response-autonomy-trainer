"""Install both skills for this OS user. Does not edit any Codex settings."""
import argparse
from pathlib import Path
import hashlib
import shutil
import sys
import tempfile

HERE = Path(__file__).resolve().parent
NAMES = ("product-design-evolution", "product-domain-review")


def files(root):
    result = {}
    for name in NAMES:
        base = root / name
        if base.is_symlink():
            raise ValueError("Skill 目录是链接，保持原样")
        for p in base.rglob("*"):
            if p.is_symlink():
                raise ValueError("包含链接，保持原样")
            if p.is_file() and "__pycache__" not in p.parts:
                result[p.relative_to(root).as_posix()] = hashlib.sha256(p.read_bytes()).hexdigest()
    return result


def install(folder):
    source = files(HERE)
    expected = {}
    for line in (HERE / "SKILL-SHA256.txt").read_text(encoding="utf8").splitlines():
        digest, key = line.split("  ", 1)
        expected[key] = digest
    if source != expected or not all(k + "/SKILL.md" in source for k in NAMES):
        raise ValueError("安装文件未通过校验")
    if folder.is_symlink():
        raise ValueError("目标是链接，未安装")
    old = files(folder)
    absent = []
    for name in NAMES:
        dest = folder / name
        if not dest.exists():
            absent.append(name)
        elif not dest.is_dir() or {k: v for k, v in old.items() if k.startswith(name+"/")} != {k: v for k, v in source.items() if k.startswith(name+"/")}:
            raise ValueError("已有不同版本，未覆盖 " + str(dest))
    if absent:
        folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix=".stage-", dir=folder) as tmp:
            for key in source:
                dest = Path(tmp) / key
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(HERE / key, dest)
            if files(Path(tmp)) != source:
                raise ValueError("安装前复核失败")
            created = []
            try:
                for name in absent:
                    if (folder / name).exists():
                        raise ValueError("检测到并发写入，未覆盖")
                    (Path(tmp) / name).rename(folder / name)
                    created.append(name)
            except BaseException:
                for name in reversed(created):
                    (folder / name).rename(Path(tmp) / name)
                raise
    if files(folder) != source:
        raise ValueError("请核查目标版本")
    print("安装并核对完成" if absent else "已安装，字节一致", folder, ", ".join(NAMES))


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--dest", type=Path, default=Path.home()/".agents"/"skills")
    args = cli.parse_args()
    try:
        install(args.dest.expanduser())
    except (OSError, ValueError) as exc:
        sys.exit(str(exc))
