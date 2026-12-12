#!/usr/bin/env python3
"""Inspect the single Compose container and effective Linux resource controls."""
import json
import os
from pathlib import Path
import subprocess
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
COMPOSE = ['docker', 'compose', '-f', str(ROOT / 'compose.yaml')]


def command(args):
    return subprocess.run(args, check=True, capture_output=True, text=True, timeout=10).stdout


identifier = command(COMPOSE + ['ps', '-q', 'app']).strip()
assert identifier, 'Start the Compose stack first'
container = json.loads(command(['docker', 'inspect', identifier]))[0]
config, host = container['Config'], container['HostConfig']
assert config['User'] == '10001:10001'
assert host['Init'] and host['ReadonlyRootfs']
assert host['CapDrop'] == ['ALL']
assert 'no-new-privileges:true' in host['SecurityOpt']
assert not host['Privileged'] and not host['Binds']
assert host['NetworkMode'] == 'bridge'
assert all(binding['HostIp'] == '127.0.0.1' for bindings in host['PortBindings'].values() for binding in bindings)
assert not [mount for mount in container['Mounts'] if mount['Type'] == 'bind']
assert host['Memory'] == host['MemorySwap'] == 2 * 1024**3
assert host['NanoCpus'] == 2_000_000_000 and host['PidsLimit'] == 256
assert set(host['Tmpfs']) == {'/work'}
for option in ['noexec', 'nodev', 'nosuid', 'size=128m', 'mode=0700', 'uid=10001', 'gid=10001']:
    assert option in host['Tmpfs']['/work'], host['Tmpfs']
actual = command(COMPOSE + ['exec', '-T', 'app', '/bin/sh', '-c',
    'cat /sys/fs/cgroup/memory.max /sys/fs/cgroup/memory.swap.max /sys/fs/cgroup/cpu.max /sys/fs/cgroup/pids.max; stat -c "%u:%g %a" /work; test ! -e /var/run/docker.sock; test ! -e /run/podman/podman.sock'])
values = actual.splitlines()
assert values[0:2] == [str(2 * 1024**3), '0'], values
quota, period = map(int, values[2].split())
assert quota == 2 * period
assert values[3:] == ['256', '10001:10001 700'], values
base = os.environ.get('RUSTOR_VERIFY_URL', 'http://127.0.0.1:8088')
with urlopen(base + '/api/v1/health', timeout=5) as response:
    health = json.load(response)
assert health['executionMode'] == 'supervised_processes' and health['executionReady']
assert 'podmanProfileVerified' not in health
with urlopen(base + '/', timeout=5) as response:
    html = response.read().decode()
    assert response.headers['Content-Type'].startswith('text/html') and '/assets/' in html
assert container['State']['Health']['Status'] == 'healthy'
print('single non-root readonly container; no host mounts/sockets; effective cgroups/tmpfs and real worker readiness verified')
