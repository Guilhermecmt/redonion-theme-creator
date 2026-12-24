# Servidor local so para os testes: entrega a pasta do projeto e guarda o que a pagina de teste manda.
import http.server, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(R, 'teste', 'saida'); os.makedirs(OUT, exist_ok=True)
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=R, **k)
    def do_POST(s):
        d = s.rfile.read(int(s.headers['Content-Length'])); open(os.path.join(OUT, os.path.basename(s.path)), 'wb').write(d); s.send_response(200); s.end_headers()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), S).serve_forever()
