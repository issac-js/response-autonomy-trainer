"""Ask the local Codex CLI for metadata. Does not start a model turn."""
import json
from pathlib import Path
import sys
import subprocess
import threading

names = {"product-design-evolution", "product-domain-review"}
cwds = sorted({str(Path(d).resolve(strict=True)) for d in sys.argv[1:] or ["."]})
p = subprocess.Popen(["codex", "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                     encoding="utf8", stderr=subprocess.DEVNULL)
timer = threading.Timer(35, p.kill)


def rpc(method, params, number=None):
    msg = dict(method=method, params=params)
    if number is not None:
        msg["id"] = number
    print(json.dumps(msg), file=p.stdin, flush=True)
    if number is not None:
        for line in p.stdout:
            reply = json.loads(line)
            if reply.get("id") == number:
                if "error" in reply:
                    raise RuntimeError(str(reply["error"])[:180])
                return reply["result"]
        raise RuntimeError("Codex metadata service did not respond")


try:
    timer.start()
    rpc("initialize", {"clientInfo": {"name": "skill-check", "version": "1.0.0"}}, 1)
    rpc("initialized", {})
    result = rpc("skills/list", {"cwds": cwds, "forceReload": True}, 2)
    seen = set()
    for item in result["data"]:
        hits = [s for s in item["skills"] if s["name"] in names]
        print(item["cwd"], [(s["name"], s["scope"], s["enabled"]) for s in hits])
        for e in item.get("errors", []):
            if any(n in str(e) for n in names):
                raise RuntimeError(e)
        if {s["name"] for s in hits if s["enabled"] and s["scope"] == "user" and (s.get("policy") or {}).get("allowImplicitInvocation", True)} != names:
            raise SystemExit("Missing enabled user skills")
        seen.add(str(Path(item["cwd"]).resolve()))
    if set(cwds) != seen:
        raise SystemExit("Missing project results")
finally:
    timer.cancel()
    p.terminate()
    try:
        p.wait(timeout=5)
    except subprocess.TimeoutExpired:
        p.kill()
