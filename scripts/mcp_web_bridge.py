"""Fixed-operation process boundary for threaded website-to-TouchDesigner MCP calls."""
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import visual_dna

def main():
    if len(sys.argv)!=4: raise SystemExit('Expected action, job identity and archive root.')
    action,job_id,root=sys.argv[1:]
    try:
        result=visual_dna._send_mcp_direct(action,job_id or None,Path(root))
    except Exception as error:
        print(json.dumps({'ok':False,'error':str(error)}))
        raise SystemExit(1)
    print(json.dumps(result,ensure_ascii=False))

if __name__=='__main__': main()
