#!/usr/bin/env python3
"""Smoke real de API/supervisor/worker con fixtures confiables del repositorio."""

import hashlib
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen


root = Path(__file__).resolve().parents[2]
base = os.environ.get("RUSTOR_VERIFY_URL", "http://127.0.0.1:" + os.environ.get("RUSTOR_WEB_PORT", "8088"))
with urlopen(base + "/api/v1/health", timeout=20) as response:
    health = json.load(response)
assert health["executionMode"] == "supervised_processes", health
assert health["executionReady"] is True, health
print("health: 200, supervised worker ready")

cases = [
    ("move", "examples/language/t02-move-string-multilinea/input.rs", "trace", None),
    ("borrow", "examples/engine/borrows.rs", "trace", None),
    ("use-after-move", "examples/language/t03-uso-tras-move/input.rs", "diagnostics", "E0382"),
]
for revision, (name, fixture, outcome, code) in enumerate(cases, 1):
    source = (root / fixture).read_text()
    body = {"contractVersion": "0.1", "clientRevision": revision, "source": source}
    request = Request(
        base + "/api/v1/analyze",
        json.dumps(body).encode(),
        {"Content-Type": "application/json"},
    )
    with urlopen(request, timeout=25) as response:
        assert response.status == 200, response.status
        result = json.load(response)
    assert result["outcome"] == outcome, result
    assert result["clientRevision"] == revision, result
    assert result["sourceSha256"] == hashlib.sha256(source.encode()).hexdigest(), result
    if code:
        assert result["stage"] == "compile", result
        assert any(d.get("code") == code for d in result["diagnostics"]), result
        print(name + ": 200, compile " + code)
    else:
        trace = result["trace"]
        assert trace["source"] == source, trace.keys()
        assert trace["snapshots"], trace.keys()
        print(name + ": 200, " + str(len(trace["snapshots"])) + " snapshots")
