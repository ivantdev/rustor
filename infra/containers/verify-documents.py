#!/usr/bin/env python3
"""Real compiler types, examples and interpreted threads through the isolated HTTP API."""
import json
import os
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
BASE = os.environ.get('RUSTOR_VERIFY_URL', 'http://127.0.0.1:18088')
EVIDENCE = Path(os.environ.get('RUSTOR_DOCUMENT_TRACES', '/tmp/rustor-document-traces'))
EVIDENCE.mkdir(parents=True, exist_ok=True)


def analyze(name, source, stdin='', expected=200):
    request = Request(BASE + '/api/v1/analyze', data=json.dumps({
        'contractVersion': '0.2', 'clientRevision': 1, 'source': source, 'stdin': stdin,
    }, ensure_ascii=False).encode(), headers={'Content-Type': 'application/json'})
    try:
        response = urlopen(request, timeout=25)
    except HTTPError as error:
        response = error
    with response:
        assert response.status == expected, (name, response.status, response.read()[:500])
        result = json.load(response)
    if expected != 200:
        return result
    assert result['outcome'] == 'trace', (name, result)
    trace = result['trace']
    (EVIDENCE / (name + '.json')).write_text(json.dumps(result))
    frames, locals_seen, frame_threads = [], {}, {}
    for step in trace['snapshots']:
        for frame in (step.get('runtime') or {}).get('stack', {}).get('frames', []):
            frames.append(frame)
            assert frame_threads.setdefault(frame['id'], frame.get('threadId')) == frame.get('threadId'), name
            for local in frame['locals']:
                assert local.get('rustType'), (name, local['name'])
                locals_seen[local['name']] = local['rustType']
    print(name, len(trace['snapshots']), 'steps; threads', sorted(set(frame_threads.values())), flush=True)
    return trace, frames, locals_seen


outputs = {
    'propiedad': 'hola / hola / 4 bytes\nPrimer byte: 104\n',
    'prestamos': 'Compartidos: 10 y 10\nExclusivo: 11\nResultado: 11\n',
    'tipos': '255 3 -7 1000 0.5 ñ Rust\n20 true\n',
    'estructuras': 'Azul: Some(12)\nEquipo { nombre: "Azul", puntuaciones: [12, 8, 20] }\n',
    'ordenamiento': 'Antes: [4, 1, 3, 2]\nDespués: [1, 2, 3, 4]\n',
    'recursion': '4! = 24\n',
    'hilos': '24 + 3 = 27\n',
}
for name, output in outputs.items():
    source = (ROOT / 'apps/web/src/features/examples/programs' / (name + '.rs')).read_text()
    trace, frames, types = analyze(name, source)
    assert trace['snapshots'][-1]['stdout'] == output, name
    if name == 'tipos':
        for local, expected in {'byte': 'u8', 'indice': 'usize', 'entero': 'i32', 'distancia': 'i64', 'proporcion': 'f32', 's': '&[u8]', 'texto': '&str'}.items():
            assert types[local] == expected, (local, types[local])
    if name == 'hilos':
        assert {frame['threadId'] for frame in frames} == {0, 1}
    if name == 'recursion':
        assert len({frame['id'] for frame in frames if frame['name'].endswith('factorial')}) == 4

programs = {
    'two-workers': ('use std::thread; fn calc(n:u32)->u32 { let result=n+1; result } fn main(){let a=thread::spawn(||calc(10));let b=thread::spawn(||calc(20));let x=a.join().unwrap();let y=b.join().unwrap();println!("{}",x+y);}', '32\n'),
    'mutex': ('use std::thread; use std::sync::{Arc,Mutex}; fn main(){let count=Arc::new(Mutex::new(0_u32));let other=Arc::clone(&count);let task=thread::spawn(move ||{let mut guard=other.lock().unwrap();*guard+=1;});{let mut guard=count.lock().unwrap();*guard+=1;}task.join().unwrap();println!("{}",*count.lock().unwrap());}', '2\n'),
    'scoped-thread': ('use std::thread; fn main(){let data=[1_u8,2,3];thread::scope(|scope|{let task=scope.spawn(||{let first=&data[0];println!("{}",first);});task.join().unwrap();});println!("{}",data.len());}', '1\n3\n'),
}
for name, (source, output) in programs.items():
    trace, _, _ = analyze(name, source)
    assert trace['snapshots'][-1]['stdout'] == output, name

source = (ROOT / 'examples/extended-language/scanner-binary.rs').read_text()
trace, _, types = analyze('scanner-types', source, '11\n11000100110\n')
assert types['s'] == '&[u8]'
assert trace['snapshots'][-1]['stdout'] == '2\n'
assert any(local['name'] == 's' and local['value']['type'] == 'Pointer' for step in trace['snapshots'] for frame in (step.get('runtime') or {}).get('stack', {}).get('frames', []) for local in frame['locals'])

analyze('thread-limit', 'fn main(){for _ in 0..20 {std::thread::spawn(||{}).join().unwrap();}}', expected=422)
analyze('after-limit', 'fn main(){let byte:u8=7;println!("{}",byte);}')
print('types, examples, contexts, join/mutex/scope, thread limit and recovery: verified', flush=True)
