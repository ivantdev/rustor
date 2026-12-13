#!/usr/bin/env python3
"""Real HTTP checks for replayable execution failures inside the supervised container."""
import json
import os
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

BASE = os.environ.get('RUSTOR_VERIFY_URL', 'http://127.0.0.1:18088')
ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = Path('/tmp/rustor-interrupted-traces')
EVIDENCE.mkdir(exist_ok=True)


def analyze(name, source, stdin='', expected=200):
    payload = {'contractVersion': '0.2', 'clientRevision': 12, 'source': source, 'stdin': stdin}
    request = Request(BASE + '/api/v1/analyze', data=json.dumps(payload).encode(), headers={'Content-Type': 'application/json'})
    try:
        response = urlopen(request, timeout=25)
    except HTTPError as error:
        response = error
    with response:
        result = json.load(response)
        assert response.status == expected, (name, response.status, result)
    (EVIDENCE / (name + '.json')).write_text(json.dumps(result))
    return result


cases = {
    'panic': ('fn main() {\n    let value = String::from("antes");\n    println!("{}", value);\n    panic!("fallo controlado");\n    let after = String::from("DESPUES");\n    println!("{}", after);\n}', 'antes\n'),
    'bounds': ('fn main() { let values = vec![1_u8,2,3]; let index = values.len(); println!("{}", values[index]); println!("DESPUES"); }', ''),
    'division': ('fn main() { let values=vec![0_u32]; let zero=values[0]; let result=10/zero; println!("DESPUES {}",result); }', ''),
    'borrow': ('use std::cell::RefCell; fn main() { let cell=RefCell::new(7); let read=cell.borrow(); let write=cell.borrow_mut(); println!("DESPUES {} {}",*read,*write); }', ''),
    'early-panic': ('fn main() { panic!("al empezar"); }', ''),
}
for name, (source, stdout) in cases.items():
    result = analyze(name, source)
    assert result['outcome'] == 'trace', (name, result)
    trace = result['trace']
    assert trace['compiler']['status'] == 'accepted'
    errors = [d for d in trace['diagnostics'] if d['origin'] == 'model' and d['severity'] == 'error']
    assert errors and errors[-1]['code'] == 'mir_execution_error', name
    assert trace['diagnostics'][0] == errors[0], 'execution error must precede compiler warnings'
    before, final = trace['snapshots'][-2:]
    assert 'interrumpida' in final['events'][-1]['message'], name
    assert final['runtime']['stack'] == before['runtime']['stack'], name
    assert final['runtime']['heap'] == before['runtime']['heap'], name
    assert final['frames'] == before['frames'], name
    assert final['stdout'] == stdout, (name, final['stdout'])
    assert all('DESPUES' not in step['stdout'] for step in trace['snapshots']), name
    if name == 'panic':
        assert final['runtime']['heap']['ids'], 'failure must not fabricate freed memory'
        assert not any(local['name'] == 'after' for step in trace['snapshots'] for frame in step['runtime']['stack']['frames'] for local in frame['locals'])
        span = errors[-1]['span']
        assert span is not None and 'panic!' in source.encode('utf-16-le')[span['start']*2:span['end']*2].decode('utf-16-le'), span
    print(name, len(trace['snapshots']), 'steps; error:', errors[-1]['message'], flush=True)

thread_source = (ROOT / 'examples/extended-language/thread-bounds.rs').read_text()
rejected = analyze('thread-constant-bounds', thread_source)
assert rejected['outcome'] == 'diagnostics' and rejected['stage'] == 'compile', rejected
assert 'trace' not in rejected
lint = next(d for d in rejected['diagnostics'] if d['code'] == 'unconditional_panic')
assert lint['origin'] == 'rustc' and lint['severity'] == 'error' and lint['span'] is not None, lint
assert 'v[1]' in thread_source[lint['span']['start']:lint['span']['end']], lint
for name, source in [
    ('thread-dynamic-bounds', thread_source.replace('v[1];', 'let index = total as usize;\n    v[index];')),
    ('thread-allowed-bounds', '#![allow(unconditional_panic)]\n' + thread_source),
]:
    trace = analyze(name, source)['trace']
    assert trace['compiler']['status'] == 'accepted'
    error = trace['diagnostics'][0]
    assert error['origin'] == 'model' and error['code'] == 'mir_execution_error', error
    before, final = trace['snapshots'][-2:]
    assert 'interrumpida' in final['events'][-1]['message'] and final['stdout'] == ''
    assert final['runtime']['stack'] == before['runtime']['stack']
    assert final['runtime']['heap'] == before['runtime']['heap']
    frame = final['runtime']['stack']['frames'][-1]
    assert frame['threadId'] == 1 and frame['name'].endswith('sumar'), frame
    assert 'v[' in source[error['span']['start']:error['span']['end']], error
    assert len(trace['snapshots']) > 10
    print(name, len(trace['snapshots']), 'steps; worker failure location and memory preserved', flush=True)

compile_error = analyze('compile-error', 'fn main() { let value: u8 = "wrong"; }')
assert compile_error['outcome'] == 'diagnostics' and compile_error['stage'] == 'compile'
assert 'trace' not in compile_error
analyze('hard-limit', 'fn main() { loop {} }', expected=422)
recovery = analyze('recovery', 'fn main() { let value: u8 = 7; println!("{}", value); }')
assert recovery['outcome'] == 'trace' and not any(d['severity'] == 'error' for d in recovery['trace']['diagnostics'])
assert recovery['trace']['snapshots'][-1]['stdout'] == '7\n'
print('compile rejection, hard limit and recovery: verified', flush=True)
