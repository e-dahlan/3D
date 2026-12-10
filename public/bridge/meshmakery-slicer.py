#!/usr/bin/env python3
"""MeshMakery optional local slicer bridge. Python 3 standard library only."""
import argparse, http.server, pathlib, secrets, subprocess, tempfile, json, hmac, zipfile, io
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("--slicer",choices=["bambu","orca","creality","prusa","cura"],required=True)
p.add_argument("--exe",required=True,help="Full path to the locally installed slicer executable")
args=p.parse_args()
exe=pathlib.Path(args.exe).expanduser().resolve()
if not exe.is_file(): p.error("Provide the path to an existing executable.")
token=secrets.token_urlsafe(32)
origins={"https://meshmakery.com","https://www.meshmakery.com"}
directory=pathlib.Path(tempfile.mkdtemp(prefix="meshmakery-"))
MAX=80*1024*1024
class Handler(http.server.BaseHTTPRequestHandler):
    def allowed(self):
        return self.headers.get("Origin") in origins and self.headers.get("Host")=="127.0.0.1:39172"
    def cors(self):
        self.send_header("Access-Control-Allow-Origin",self.headers.get("Origin"))
        self.send_header("Vary","Origin")
        self.send_header("Access-Control-Allow-Methods","POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers","Content-Type, X-MeshMakery-Token, X-Slicer")
        self.send_header("Access-Control-Allow-Private-Network","true")
        self.send_header("Cache-Control","no-store")
    def reply(self,status,body):
        self.send_response(status)
        if self.allowed(): self.cors()
        self.send_header("Content-Type","application/json")
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())
    def do_OPTIONS(self):
        if not self.allowed() or self.path!="/open": return self.reply(403,{"error":"Origin denied"})
        self.send_response(204);self.cors();self.end_headers()
    def do_POST(self):
        if not self.allowed() or self.path!="/open" or not hmac.compare_digest(self.headers.get("X-MeshMakery-Token",""),token):
            return self.reply(403,{"error":"Origin or session token denied"})
        if self.headers.get("X-Slicer")!=args.slicer: return self.reply(400,{"error":"Selected slicer does not match bridge configuration"})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=MAX: return self.reply(413,{"error":"Invalid or oversized file"})
            data=self.rfile.read(n)
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                if "3D/3dmodel.model" not in z.namelist() or sum(i.file_size for i in z.infolist())>500*1024*1024: raise ValueError("Invalid 3MF archive")
            path=directory/("MeshMakery-"+secrets.token_hex(5)+".3mf")
            path.write_bytes(data)
            subprocess.Popen([str(exe),str(path)],shell=False)
            self.reply(200,{"ok":True})
        except Exception as e: self.reply(400,{"error":str(e)[:200]})
    def log_message(self,*args): pass
print("MeshMakery local bridge. Session token:",token,flush=True)
print("Temporary files:",directory,"\nStop with Ctrl+C. Only approved MeshMakery origin and session token may send a file.",flush=True)
with http.server.HTTPServer(("127.0.0.1",39172),Handler) as server:
    try: server.serve_forever()
    except KeyboardInterrupt: pass
