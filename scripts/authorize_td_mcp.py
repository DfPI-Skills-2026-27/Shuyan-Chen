"""Authorize the local project client using the MCP server's advertised PKCE flow."""
import base64
import hashlib
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
from pathlib import Path
import secrets
from urllib.parse import urlencode, urlsplit, parse_qs
from urllib.request import Request, urlopen

BASE = 'http://127.0.0.1:13316'
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'creative_output/validation/mcp'
OUT.mkdir(parents=True,exist_ok=True)
redirect = 'http://127.0.0.1:18769/callback'
state = secrets.token_urlsafe(32)
verifier = secrets.token_urlsafe(48)
challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')

with urlopen(Request(BASE+'/register',json.dumps({'client_name':'Beyond the Cover local interface',
    'redirect_uris':[redirect],'grant_types':['authorization_code'],'response_types':['code'],
    'token_endpoint_auth_method':'none'}).encode(),headers={'Content-Type':'application/json'}),timeout=10) as response:
    client = json.load(response)

result = {}

class Callback(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def do_GET(self):
        route = urlsplit(self.path)
        query = parse_qs(route.query)
        valid = route.path == '/callback' and query.get('state') == [state]
        if valid:
            result.update({key:values[0] for key,values in query.items() if key in ('code','error')})
        body = b'Authorization received. Return to Beyond the Cover.' if valid else b'Invalid authorization response.'
        self.send_response(200 if valid else 400)
        self.send_header('Content-Type','text/plain; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

server = HTTPServer(('127.0.0.1',18769),Callback)
server.timeout = 1
url = BASE+'/authorize?'+urlencode({'response_type':'code','client_id':client['client_id'],
    'redirect_uri':redirect,'state':state,'code_challenge':challenge,'code_challenge_method':'S256',
    'resource':BASE+'/mcp'})
(OUT/'authorization_url.txt').write_text(url,encoding='utf-8')
print('LOCAL_AUTHORIZATION_READY',flush=True)
try:
    for _ in range(600):
        server.handle_request()
        if result:
            break
finally:
    server.server_close()
if 'code' not in result:
    raise SystemExit('Local MCP authorization was not completed.')
body = urlencode({'grant_type':'authorization_code','code':result['code'],'redirect_uri':redirect,
    'client_id':client['client_id'],'code_verifier':verifier,'resource':BASE+'/mcp'}).encode()
with urlopen(Request(BASE+'/token',body,headers={'Content-Type':'application/x-www-form-urlencoded'}),timeout=10) as response:
    token = json.load(response)
directory = Path(os.environ['LOCALAPPDATA'])/'BeyondTheCover'
directory.mkdir(parents=True,exist_ok=True)
path = directory/'touchdesigner_mcp.json'
path.write_text(json.dumps({'url':BASE+'/mcp','client_id':client['client_id'],**token}),encoding='utf-8')
print('LOCAL_MCP_AUTHORIZED / credentials stored in the Windows user profile',flush=True)
