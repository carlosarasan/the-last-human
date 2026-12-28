package com.carlosdaniel.thelasthuman;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LanServerPlugin.class); // sala multijogador na rede local
        super.onCreate(savedInstanceState);
        // tela sempre ligada enquanto joga
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        esconderBarras();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) esconderBarras();
    }

    // quando o app sai da tela (botao home, voltar, ligacao), o jogo pausa e a musica para
    @Override
    public void onPause() {
        super.onPause();
        avisarJogo("window.__appPause && window.__appPause()");
    }

    @Override
    public void onResume() {
        super.onResume();
        avisarJogo("window.__appResume && window.__appResume()");
    }

    private void avisarJogo(String js) {
        if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().evaluateJavascript(js, null);
    }

    // tela cheia: esconde a barra de status e os botoes do Android
    private void esconderBarras() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
