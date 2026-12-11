#!/usr/bin/env python3
"""Real HTTP/runner/MIR checks. No mocked results, native user execution or downloads."""
import hashlib
import json
import os
from pathlib import Path
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
BASE = os.environ.get("RUSTOR_VERIFY_URL", "http://127.0.0.1:8088")
REVISION = 1000


def analyze(source, stdin="", expected=200, version="0.2"):
    global REVISION
    REVISION += 1
    data = {"contractVersion": version, "clientRevision": REVISION, "source": source}
    if version == "0.2":
        data["stdin"] = stdin
    request = Request(BASE + "/api/v1/analyze", data=json.dumps(data, ensure_ascii=False).encode(), headers={"Content-Type": "application/json"})
    started = time.monotonic()
    try:
        response = urlopen(request, timeout=25)
    except HTTPError as error:
        response = error
    result = json.loads(response.read())
    status = response.status
    assert status in (expected if isinstance(expected, tuple) else (expected,)), (status, result)
    if status == 200:
        assert result["contractVersion"] == version
        assert result["clientRevision"] == REVISION
        assert result["sourceSha256"] == hashlib.sha256(source.encode()).hexdigest()
        if version == "0.2":
            assert result["stdinSha256"] == hashlib.sha256(stdin.encode()).hexdigest()
        if result["outcome"] == "trace":
            trace = result["trace"]
            assert trace["source"] == source
            assert trace["clientRevision"] == REVISION
            assert 2 <= len(trace["snapshots"]) <= 500
            assert [step["index"] for step in trace["snapshots"]] == list(range(len(trace["snapshots"])))
            assert trace["snapshots"][0]["events"][0]["kind"] == "start"
            assert trace["snapshots"][-1]["events"][-1]["kind"] == "end"
            if version == "0.2":
                assert trace["stdin"] == stdin
                assert trace["stdinSha256"] == result["stdinSha256"]
    return result, round(time.monotonic() - started, 3)


def fixture(name, stdin, stdout):
    source = (ROOT / "examples/extended-language" / name).read_text()
    result, elapsed = analyze(source, stdin)
    assert result["outcome"] == "trace", result
    trace = result["trace"]
    assert trace["modelVersion"].startswith("rustor-mir-"), trace["modelVersion"]
    assert trace["snapshots"][-1]["stdout"] == stdout
    assert trace["snapshots"][-1]["runtime"]["stdinOffset"] <= len(stdin.encode())
    print(json.dumps({"case": name, "stdinBytes": len(stdin.encode()), "snapshots": len(trace["snapshots"]), "secondsIncludingJob": elapsed, "stdout": stdout}, ensure_ascii=False), flush=True)
    return trace


with urlopen(BASE + "/api/v1/health", timeout=20) as response:
    health = json.load(response)
assert health["podmanProfileVerified"] and health["modelVersion"].startswith("rustor-mir-")
GROUP = os.environ.get("RUSTOR_VERIFY_GROUP", "all")

if GROUP in ("all", "core"):
    tree = fixture("binary-tree.rs", "", "1 3 6 8 9 10 14 \nFound 6: true\nFound 7: false\n")
    assert max(len(step["runtime"]["stack"]["frames"]) for step in tree["snapshots"]) >= 4
    assert max(len(step["runtime"]["heap"]["ids"]) for step in tree["snapshots"]) == 6
    fixture("counter.rs", "", "visitas: 11\n")
    fixture("stdin-loop.rs", "8\n3\n10\nsalir\n", "3 valores; suma 21\n")
    fixture("stdin-loop.rs", "8\r\n3\r\n10", "3 valores; suma 21\n")
    fixture("stdin-loop.rs", "", "0 valores; suma 0\n")

if GROUP in ("all", "types"):
    unicode_source = "\ufeff// á 🚀\r\n" + (ROOT / "examples/extended-language/counter.rs").read_text().replace("\n", "\r\n")
    result, _ = analyze(unicode_source)
    assert result["outcome"] == "trace", result
    encoded = unicode_source.encode("utf-16-le")
    pieces = [encoded[s["span"]["start"]*2:s["span"]["end"]*2].decode("utf-16-le") for s in result["trace"]["snapshots"] if s["span"]]
    assert "visits.add(4);" in pieces, pieces
    print("source BOM/Unicode/CRLF spans: exact", flush=True)

    maximum = "340282366920938463463374607431768211455"
    result, _ = analyze("struct String { value: u128 } fn main() { let item = String { value: " + maximum + "u128 }; println!(\"{}\", item.value); }")
    assert result["outcome"] == "trace" and result["trace"]["snapshots"][-1]["stdout"] == maximum + "\n", result
    assert '"' + maximum + '"' in json.dumps(result["trace"]["snapshots"])
    print("user struct named String and u128: exact", flush=True)

    shadow = "struct Sample { value: i32 } fn main() { let item=Sample{value:1}; let first=&item; println!(\"{}\",first.value); let item=Sample{value:2}; println!(\"{}\",item.value); for i in 0..2 { let entry=Sample{value:i}; println!(\"{}\",entry.value); } }"
    result, _ = analyze(shadow)
    assert result["outcome"] == "trace" and result["trace"]["snapshots"][-1]["stdout"] == "1\n2\n0\n1\n", result
    locals_seen = [local for s in result["trace"]["snapshots"] for f in s["runtime"]["stack"]["frames"] for local in f["locals"]]
    assert len({local.get("id") for local in locals_seen if local["name"] == "item"}) == 2
    assert len({local.get("id") for local in locals_seen if local["name"] == "entry"}) == 2
    print("shadowing and loop local identities: distinct", flush=True)

    partial = 'struct Packet { text: String, number: i32 } fn main() { let p=Packet{text:String::from("move"),number:7}; let text=p.text; println!("{}:{}",text,p.number); }'
    result, _ = analyze(partial)
    assert result["outcome"] == "trace" and result["trace"]["snapshots"][-1]["stdout"] == "move:7\n", result
    assert any(local["moved_paths"] for s in result["trace"]["snapshots"] for f in s["runtime"]["stack"]["frames"] for local in f["locals"] if local["name"] == "p")
    print("partial move: compiler accepted, observed field path", flush=True)


if GROUP in ("all", "policy"):
    result, _ = analyze('fn main() { print!("sin salto"); }')
    assert result["outcome"] == "trace" and result["trace"]["snapshots"][-1]["stdout"] == "sin salto", result
    print("print without newline: captured", flush=True)

    for name, source in [
        ("file", 'fn main() { let _ = std::fs::read_to_string("/etc/passwd"); }'),
        ("network", 'fn main() { let _ = std::net::TcpStream::connect("127.0.0.1:8088"); }'),
        ("process", 'fn main() { let _ = std::process::Command::new("sh").arg("-c").arg("echo external").output(); }'),
        ("include", 'fn main() { println!("{}", include_str!("/etc/passwd")); }'),
        ("include-alias", 'use std::include_str as print; fn main() { print!("/etc/passwd"); }'),
        ("environment", 'fn main() { println!("{}", env!("HOME")); }'),
        ("unsafe", 'fn main() { unsafe { std::ptr::read_volatile(&1); } }'),
        ("thread", 'fn main() { let _ = std::thread::spawn(|| println!("parallel")); }'),
    ]:
        result, _ = analyze(source)
        assert result["outcome"] == "diagnostics", (name, result)
        print(name + ": denied", flush=True)


if GROUP in ("all", "compiler-policy"):
    for name, source in [
        ("external-crate", 'extern crate serde; fn main() {}'),
        ("user-macro", 'macro_rules! value { () => { 7 }; } fn main() { println!("{}", value!()); }'),
        ("external-module", 'mod outside; fn main() {}'),
        ("ffi", 'extern "C" { fn system(p: *const u8) -> i32; } fn main() {}'),
    ]:
        result, _ = analyze(source)
        assert result["outcome"] == "diagnostics", (name, result)
        assert result["stage"] == "support", (name, result)
        print(name + ": denied before compilation", flush=True)


if GROUP in ("all", "limits"):
    for name, source in [
        ("infinite-loop", "fn main() { loop {} }"),
        ("eof-loop", "fn main() { let mut s=String::new(); loop { let _=std::io::stdin().read_line(&mut s); } }"),
        ("recursion", "fn recurse() { recurse(); } fn main() { recurse(); }"),
        ("stdout", 'fn main() { for _ in 0..100 { print!("{}", "x".repeat(8192)); } }'),
    ]:
        result, _ = analyze(source, expected=(422, 504))
        assert result["error"]["code"] in ("analysis_limit_exceeded", "analysis_timeout")
        print(name + ": bounded", flush=True)


if GROUP in ("all", "input"):
    result, _ = analyze("fn main() {}", "á" * 8192)
    assert result["outcome"] == "trace"
    analyze("fn main() {}", "á" * 8192 + "a", expected=413)
    result, _ = analyze('fn main() { println!("include_str! is text"); }')
    assert result["outcome"] == "trace"
    legacy, _ = analyze('fn main() { let n = 7; println!("{}", n); }', version="0.1")
    assert legacy["outcome"] == "trace" and legacy["trace"]["contractVersion"] == "0.1"
    assert "stdinSha256" not in legacy and "stdin" not in legacy["trace"]
    print("stdin boundary, harmless text, legacy response and capacity after limits: verified", flush=True)
