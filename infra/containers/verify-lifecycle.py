#!/usr/bin/env python3
"""Real local lifecycle checks; requires the same private job storage as dev.sh."""
import json
import os
from pathlib import Path
import socket
import struct
import subprocess
import time
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

BASE = os.environ.get('RUSTOR_VERIFY_URL', 'http://127.0.0.1:8088')
config = Path(os.environ.get('RUSTOR_DEV_DIR', f'/run/user/{os.getuid()}/rustor-dev-{os.getuid()}')) / 'jobs-storage.conf'
assert config.is_file(), 'Start the stack with dev.sh or set RUSTOR_DEV_DIR'
env = dict(os.environ, CONTAINERS_STORAGE_CONF=str(config))


def jobs(running=False):
    args = ['podman', 'ps', '--all', '--filter', 'label=org.rustor.job=0.1']
    if running:
        args.extend(['--filter', 'status=running'])
    result = subprocess.run(args + ['--format', '{{.ID}}'], env=env, check=True, capture_output=True, text=True, timeout=5)
    return result.stdout.split()


def analyze(source, revision):
    data = json.dumps(dict(contractVersion='0.2', clientRevision=revision, source=source, stdin='')).encode()
    with urlopen(Request(BASE + '/api/v1/analyze', data=data, headers={'Content-Type': 'application/json'}), timeout=25) as response:
        result = json.load(response)
    assert result['outcome'] == 'trace', result
    return result['trace']


assert not jobs(), 'Run this check when no other analyses/probes are active'
source = 'struct Item { n: i32 } fn main() { let value=Item{n:26}; println!("{}",value.n); }'
trace = analyze(source, 2001)
# Retaining a snapshot in the client has no connection to a live server execution.
retained_step = trace['snapshots'][len(trace['snapshots']) // 2]
assert retained_step['runtime']['stack']['frames']
assert not jobs(), 'Successful response retained a job'
print('complete trace retained at intermediate step: no remaining job', flush=True)

address = urlsplit(BASE)
assert address.scheme == 'http', 'Local check expects HTTP through the local proxy'
body = json.dumps(dict(contractVersion='0.2', clientRevision=2002, source='struct Pending; fn main() { let _p=Pending; loop {} }', stdin='')).encode()
connection = socket.create_connection((address.hostname, address.port or 80), timeout=5)
request = (f'POST /api/v1/analyze HTTP/1.1\r\nHost: {address.netloc}\r\nContent-Type: application/json\r\nContent-Length: {len(body)}\r\n\r\n').encode() + body
connection.sendall(request)
deadline = time.monotonic() + 10
while not jobs(running=True):
    assert time.monotonic() < deadline, 'No active job was observed before disconnect'
    time.sleep(0.05)
connection.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack('ii', 1, 0))
connection.close()
started = time.monotonic()
while jobs():
    assert time.monotonic() - started < 5, 'Disconnected job exceeded cleanup budget'
    time.sleep(0.05)
print(f'HTTP client disconnected: job removed after {time.monotonic() - started:.3f}s', flush=True)
assert analyze(source, 2003)['snapshots'][-1]['stdout'] == '26\n'
assert not jobs()
print('capacity after disconnect: next MIR analysis succeeds, storage empty', flush=True)
