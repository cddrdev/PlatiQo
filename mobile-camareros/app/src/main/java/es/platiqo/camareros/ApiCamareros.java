package es.platiqo.camareros;

import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

final class ApiCamareros {
    static final class Respuesta {
        final int estado;
        final JSONObject datos;

        Respuesta(int estado, JSONObject datos) {
            this.estado = estado;
            this.datos = datos;
        }

        boolean correcta() {
            return estado >= 200 && estado < 300;
        }
    }

    Respuesta enviar(String ruta, JSONObject datos, String appCheck, String sesion) throws Exception {
        URL url = new URL(BuildConfig.API_ORIGIN + "/api/camareros/" + ruta);
        HttpsURLConnection conexion = (HttpsURLConnection) url.openConnection();
        try {
            conexion.setInstanceFollowRedirects(false);
            conexion.setConnectTimeout(8000);
            conexion.setReadTimeout(10000);
            conexion.setRequestMethod("POST");
            conexion.setRequestProperty("Content-Type", "application/json");
            conexion.setRequestProperty("X-Firebase-AppCheck", appCheck);
            if (sesion != null) conexion.setRequestProperty("Authorization", "Bearer " + sesion);
            conexion.setDoOutput(true);
            try (OutputStream salida = conexion.getOutputStream()) {
                salida.write(datos.toString().getBytes(StandardCharsets.UTF_8));
            }
            int estado = conexion.getResponseCode();
            try (InputStream entrada = estado >= 400 ? conexion.getErrorStream() : conexion.getInputStream()) {
                byte[] buffer = new byte[2048];
                ByteArrayOutputStream salida = new ByteArrayOutputStream();
                if (entrada != null) {
                    for (int n; (n = entrada.read(buffer)) != -1;) {
                        if (salida.size() + n > 32768) throw new IllegalStateException();
                        salida.write(buffer, 0, n);
                    }
                }
                String cuerpo = new String(salida.toByteArray(), StandardCharsets.UTF_8);
                JSONObject respuesta = cuerpo.trim().startsWith("{") ? new JSONObject(cuerpo) : new JSONObject();
                return new Respuesta(estado, respuesta);
            }
        } finally {
            conexion.disconnect();
        }
    }
}
