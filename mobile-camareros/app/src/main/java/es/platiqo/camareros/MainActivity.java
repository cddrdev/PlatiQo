package es.platiqo.camareros;

import android.app.Activity;
import android.app.AlertDialog;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import com.google.firebase.FirebaseApp;
import com.google.firebase.appcheck.FirebaseAppCheck;
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;

public final class MainActivity extends Activity {
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final ApiCamareros api = new ApiCamareros();
    private LinearLayout contenido;
    private TextView aviso;
    private Button accion;
    private Button salir;
    private String sesion;

    @Override
    public void onCreate(Bundle estado) {
        super.onCreate(estado);
        if (BuildConfig.API_ORIGIN.isEmpty() || FirebaseApp.initializeApp(this) == null) {
            prepararPantalla("PlatiQo Camareros");
            aviso.setText("Falta configurar Firebase y la dirección del servidor del restaurante.");
            return;
        }
        FirebaseAppCheck.getInstance().installAppCheckProviderFactory(PlayIntegrityAppCheckProviderFactory.getInstance());
        mostrarAcceso("");
    }

    private void prepararPantalla(String titulo) {
        ScrollView scroll = new ScrollView(this);
        scroll.setFitsSystemWindows(true);
        contenido = new LinearLayout(this);
        contenido.setOrientation(LinearLayout.VERTICAL);
        int margen = (int) (24 * getResources().getDisplayMetrics().density);
        contenido.setPadding(margen, margen, margen, margen);
        scroll.addView(contenido);
        setContentView(scroll);
        TextView encabezado = new TextView(this);
        encabezado.setTextSize(24);
        encabezado.setText(titulo);
        contenido.addView(encabezado);
        aviso = new TextView(this);
        aviso.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        contenido.addView(aviso);
        accion = null;
        salir = null;
    }

    private EditText campo(String etiqueta, int tipo) {
        EditText campo = new EditText(this);
        campo.setHint(etiqueta);
        campo.setContentDescription(etiqueta);
        campo.setSingleLine(true);
        campo.setInputType(tipo);
        contenido.addView(campo);
        return campo;
    }

    private Button boton(String texto, View.OnClickListener evento) {
        Button boton = new Button(this);
        boton.setText(texto);
        boton.setOnClickListener(evento);
        contenido.addView(boton);
        return boton;
    }

    private void mostrarAcceso(String mensaje) {
        sesion = null;
        prepararPantalla("PlatiQo Camareros");
        aviso.setText(mensaje);
        EditText email = campo("Correo", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);
        EditText password = campo("Contraseña", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        accion = boton("Iniciar sesión", v -> {
            String correo = email.getText().toString().trim();
            String clave = password.getText().toString();
            if (correo.isEmpty() || clave.isEmpty()) {
                aviso.setText("Introduce tu correo y contraseña.");
                return;
            }
            enviar("sesion", datos("email", correo, "password", clave), respuesta -> {
                if (!respuesta.correcta()) {
                    mostrarMensaje(respuesta);
                    return;
                }
                sesion = respuesta.datos.optString("token");
                if (sesion.isEmpty()) {
                    mostrarAcceso("No se pudo iniciar sesión.");
                    return;
                }
                JSONObject camarero = respuesta.datos.optJSONObject("camarero");
                mostrarLector(camarero == null ? "" : camarero.optString("nombre"));
            });
        });
    }

    private void mostrarLector(String nombre) {
        prepararPantalla("Escanear pedido");
        aviso.setText(nombre.isEmpty() ? "Apunta al QR del cliente." : "Sesión de " + nombre);
        accion = boton("Escanear QR", v -> escanear());
        salir = boton("Cerrar sesión", v -> mostrarAcceso(""));
    }

    private void escanear() {
        ocupado(true);
        GmsBarcodeScannerOptions opciones = new GmsBarcodeScannerOptions.Builder()
                .setBarcodeFormats(Barcode.FORMAT_QR_CODE).enableAutoZoom().build();
        GmsBarcodeScanning.getClient(this, opciones).startScan()
                .addOnSuccessListener(this, codigo -> {
                    String token = extraerToken(codigo.getRawValue());
                    if (token == null) {
                        ocupado(false);
                        aviso.setText("Este QR no corresponde a un pedido de PlatiQo.");
                        return;
                    }
                    validar(token, false);
                })
                .addOnCanceledListener(this, () -> ocupado(false))
                .addOnFailureListener(this, error -> {
                    ocupado(false);
                    aviso.setText("No se pudo abrir el lector de QR.");
                });
    }

    private String extraerToken(String contenidoQr) {
        if (contenidoQr == null || contenidoQr.length() > 4096) return null;
        Uri uri = Uri.parse(contenidoQr);
        String esquema = uri.getScheme();
        if (esquema != null && !uri.isHierarchical()) return null;
        String token = "https".equals(esquema) || "http".equals(esquema)
                ? uri.getQueryParameter("token") : contenidoQr;
        return token != null && token.matches("[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+")
                ? token : null;
    }

    private void validar(String token, boolean cobroLocal) {
        enviar("qr", datos("qrToken", token, "confirmarPagoLocal", cobroLocal), respuesta -> {
            if (respuesta.estado == 401) {
                mostrarAcceso(respuesta.datos.optString("message", "Vuelve a iniciar sesión."));
                return;
            }
            mostrarMensaje(respuesta);
            if ("PAGO_LOCAL".equals(respuesta.datos.optString("code"))) {
                new AlertDialog.Builder(this)
                        .setTitle("Pago en el restaurante")
                        .setMessage("Confirma el cobro presencial antes de enviar el pedido a cocina.")
                        .setNegativeButton("Cancelar", null)
                        .setPositiveButton("Confirmar cobro", (dialog, boton) -> validar(token, true))
                        .show();
            }
        });
    }

    private void mostrarMensaje(ApiCamareros.Respuesta respuesta) {
        aviso.setText(respuesta.datos.optString("message", "El servidor no pudo completar la operación."));
    }

    private void ocupado(boolean valor) {
        if (accion != null) accion.setEnabled(!valor);
        if (salir != null) salir.setEnabled(!valor);
    }

    private void enviar(String ruta, JSONObject datos, Consumer<ApiCamareros.Respuesta> alResponder) {
        ocupado(true);
        String tokenSesion = sesion;
        aviso.setText("Comprobando…");
        FirebaseAppCheck.getInstance().getLimitedUseAppCheckToken()
                .addOnSuccessListener(this, prueba -> executor.execute(() -> {
                    try {
                        ApiCamareros.Respuesta respuesta = api.enviar(ruta, datos, prueba.getToken(), tokenSesion);
                        runOnUiThread(() -> {
                            if (isDestroyed()) return;
                            ocupado(false);
                            alResponder.accept(respuesta);
                        });
                    } catch (Exception error) {
                        runOnUiThread(() -> {
                            if (isDestroyed()) return;
                            ocupado(false);
                            aviso.setText("No se pudo conectar. Comprueba la red del personal e inténtalo de nuevo.");
                        });
                    }
                }))
                .addOnFailureListener(this, error -> {
                    ocupado(false);
                    aviso.setText("No se pudo verificar esta instalación de la aplicación.");
                });
    }

    private JSONObject datos(String primeraClave, Object primerValor, String segundaClave, Object segundoValor) {
        try {
            return new JSONObject().put(primeraClave, primerValor).put(segundaClave, segundoValor);
        } catch (JSONException error) {
            throw new IllegalStateException(error);
        }
    }

    @Override
    protected void onDestroy() {
        executor.shutdownNow();
        super.onDestroy();
    }
}
