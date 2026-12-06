"""Loopback-only, allowlisted TouchDesigner selection bridge; no MCP dependency."""
import json
import socket
import time
import uuid

ADDRESS = ('127.0.0.1', 18765)
PROJECT = 'BEYOND_THE_COVER_interaction_v09.toe'
DEMO_COVERS = {
    ('B_2018-2026', '1608248892'): 'itzy',
    ('A_2010-2017', '999644771'): 'seventeen',
}

def send(action, key=None, timeout=2.5):
    cover = DEMO_COVERS.get(tuple(key or ()))
    if action not in ('status', 'explore') or (action == 'explore' and cover is None):
        raise ValueError('This cover has no TouchDesigner interaction.')
    request_id = uuid.uuid4().hex
    packet = json.dumps(dict(protocol='btc-archive-v1', action=action,
                             cover=cover, request_id=request_id)).encode()
    deadline = time.monotonic() + timeout
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as client:
        client.sendto(packet, ADDRESS)
        while time.monotonic() < deadline:
            client.settimeout(max(.01, deadline-time.monotonic()))
            try:
                data, sender = client.recvfrom(4096)
            except (socket.timeout, ConnectionResetError):
                break
            if sender != ADDRESS:
                continue
            reply = json.loads(data)
            if reply.get('request_id') != request_id:
                continue
            if reply.get('project') not in (PROJECT, 'BEYOND_THE_COVER_interaction_v10.toe', 'BEYOND_THE_COVER_interaction_v11.toe', 'BEYOND_THE_COVER_interaction_v12.toe', 'BEYOND_THE_COVER_interaction_v13.toe', 'BEYOND_THE_COVER_interaction_v14.toe'):
                raise ConnectionError('Open '+PROJECT+' in TouchDesigner, with timeline playback enabled.')
            if not reply.get('ok'):
                raise ConnectionError(reply.get('error', 'TouchDesigner could not select this cover.'))
            return reply
    raise ConnectionError('TouchDesigner is unavailable. Open '+PROJECT+' and enable timeline playback, then retry.')
