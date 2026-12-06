"""Embedded in a TouchDesigner text DAT. Bounded non-blocking loopback receiver."""
import json
import socket

_socket = None
_error = ''
_last = None
_reply = None

def tick():
    global _socket, _error, _last, _reply
    if _socket is None:
        try:
            candidate = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            candidate.bind(('127.0.0.1', 18765))
            candidate.setblocking(False)
            _socket = candidate
            _error = ''
        except OSError as exc:
            candidate.close()
            _error = str(exc)
            return
    for _ in range(4):
        try:
            raw, address = _socket.recvfrom(2048)
        except BlockingIOError:
            return
        if address[0] != '127.0.0.1':
            continue
        message = {}
        try:
            message = json.loads(raw)
            if not isinstance(message, dict):
                continue
            if message.get('protocol') != 'btc-archive-v1':
                continue
            ident = message.get('request_id')
            if not isinstance(ident, str) or len(ident) != 32:
                continue
            if ident == _last:
                _socket.sendto(_reply, address)
                continue
            action = message.get('action')
            c = me.parent()
            if action == 'explore':
                cover = message.get('cover')
                if cover not in ('itzy', 'seventeen'):
                    continue
                c.op('demo_controller').module.stop()
                c.par.Cover = cover
                c.openViewer()
            elif action != 'status':
                continue
            response = dict(ok=True, request_id=ident, project=project.name,
                            cover=c.par.Cover.eval(), demo_running=c.op('demo_controller').module.snapshot()['running'])
        except Exception as exc:
            response = dict(ok=False, request_id=message.get('request_id'), project=project.name, error=str(exc))
        _last = response['request_id']
        _reply = json.dumps(response).encode()
        _socket.sendto(_reply, address)

def close():
    global _socket
    if _socket is not None:
        _socket.close()
        _socket = None
