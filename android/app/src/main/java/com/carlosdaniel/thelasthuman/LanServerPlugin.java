package com.carlosdaniel.thelasthuman;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.java_websocket.WebSocket;
import org.java_websocket.handshake.ClientHandshake;
import org.java_websocket.server.WebSocketServer;

import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Servidor da sala multijogador (rede local) para quando o celular cria a sala.
 * O jogo (JavaScript) recebe os eventos "join", "msg" e "leave".
 */
@CapacitorPlugin(name = "LanServer")
public class LanServerPlugin extends Plugin {
    private Servidor servidor;
    private final Map<Integer, WebSocket> clientes = new ConcurrentHashMap<>();
    private final java.util.concurrent.atomic.AtomicInteger proximoId = new java.util.concurrent.atomic.AtomicInteger(1);

    @PluginMethod
    public void start(PluginCall call) {
        if (servidor != null) {
            call.resolve(resposta(true, null));
            return;
        }
        int porta = call.getInt("port", 7777);
        servidor = new Servidor(new InetSocketAddress(porta), call);
        servidor.setReuseAddr(true);
        servidor.setTcpNoDelay(true);
        servidor.setConnectionLostTimeout(10);
        servidor.start();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        pararServidor();
        call.resolve();
    }

    @PluginMethod
    public void send(PluginCall call) {
        Integer id = call.getInt("id");
        String dados = call.getString("data");
        WebSocket c = id == null ? null : clientes.get(id);
        if (c != null && c.isOpen() && dados != null) {
            try { c.send(dados); } catch (Exception ignored) { }
        }
        call.resolve();
    }

    @PluginMethod
    public void broadcast(PluginCall call) {
        String dados = call.getString("data");
        // drop = estado do jogo: pula quem está atrasado (os avisos nunca são pulados)
        boolean pular = Boolean.TRUE.equals(call.getBoolean("drop", false));
        if (dados != null) for (WebSocket c : clientes.values()) {
            if (!c.isOpen()) continue;
            if (pular && c.hasBufferedData()) continue;
            try { c.send(dados); } catch (Exception ignored) { }
        }
        call.resolve();
    }

    @PluginMethod
    public void kick(PluginCall call) {
        Integer id = call.getInt("id");
        WebSocket c = id == null ? null : clientes.remove(id);
        if (c != null) {
            try { c.closeConnection(1001, "sem resposta"); } catch (Exception ignored) { }
        }
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        pararServidor();
    }

    private void pararServidor() {
        if (servidor == null) return;
        try {
            servidor.stop(500);
        } catch (InterruptedException ignored) {
        }
        servidor = null;
        clientes.clear();
    }

    private void evento(String tipo, Integer id, String dados) {
        JSObject o = new JSObject();
        o.put("type", tipo);
        o.put("id", id);
        if (dados != null) o.put("data", dados);
        notifyListeners("event", o);
    }

    private JSObject resposta(boolean ok, String erro) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        JSArray ips = new JSArray();
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InetAddress a : Collections.list(ni.getInetAddresses())) {
                    if (a instanceof Inet4Address && !a.isLoopbackAddress()) ips.put(a.getHostAddress());
                }
            }
        } catch (Exception ignored) {
        }
        r.put("ips", ips);
        if (erro != null) r.put("error", erro);
        return r;
    }

    private class Servidor extends WebSocketServer {
        private PluginCall pendente;

        Servidor(InetSocketAddress endereco, PluginCall call) {
            super(endereco);
            this.pendente = call;
        }

        @Override
        public void onStart() {
            if (pendente != null) {
                pendente.resolve(resposta(true, null));
                pendente = null;
            }
        }

        @Override
        public void onOpen(WebSocket conn, ClientHandshake handshake) {
            int id = proximoId.getAndIncrement();
            conn.setAttachment(id);
            clientes.put(id, conn);
            evento("join", id, null);
        }

        @Override
        public void onMessage(WebSocket conn, String mensagem) {
            Integer id = conn.getAttachment();
            if (id != null) evento("msg", id, mensagem);
        }

        @Override
        public void onClose(WebSocket conn, int code, String reason, boolean remote) {
            Integer id = conn.getAttachment();
            if (id != null) {
                clientes.remove(id);
                evento("leave", id, null);
            }
        }

        @Override
        public void onError(WebSocket conn, Exception ex) {
            if (conn == null && pendente != null) {
                pendente.resolve(resposta(false, ex.getMessage()));
                pendente = null;
                servidor = null;
            }
        }
    }
}
