package app.nucleo.entrenamiento;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NucleoBubblePlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onResume() {
        super.onResume();
        // La burbuja se oculta mientras Núcleo está en pantalla.
        BubbleService.setAppInForeground(true);
    }

    @Override
    public void onPause() {
        super.onPause();
        BubbleService.setAppInForeground(false);
    }
}
