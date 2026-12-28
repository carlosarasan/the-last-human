# Servidor local para testar o jogo no navegador (PC ou celular no mesmo Wi-Fi).
# Uso:  python scripts/servidor-local.py   e abra http://localhost:8765
# Não deixa o navegador guardar cache, então qualquer mudança aparece ao recarregar.
import http.server
import os
import socketserver

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


class SemCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


socketserver.ThreadingTCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(('', 8765), SemCache) as srv:
    print('THE LAST HUMAN rodando em http://localhost:8765')
    srv.serve_forever()
