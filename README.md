# PlatiQo

PlatiQo es un proyecto de fin de grado que reúne la carta, las reservas y los pedidos de un restaurante en una aplicación web. El proyecto conecta el pedido del cliente con el personal de sala y la cola de cocina mediante un código QR.

## Qué permite hacer

- **Clientes:** consultar la carta y los platos de disponibilidad limitada, reservar mesa, gestionar el carrito, pagar en línea con Stripe o en el restaurante y dejar reseñas. El perfil permite consultar los puntos y los QR de los pedidos.
- **Camareros:** iniciar sesión en la app Android y validar el QR del cliente. El servidor comprueba el rol y que la petición venga de la app autorizada y de la red del personal. Cada pedido entra en cocina una sola vez.
- **Cocina:** consultar las comandas recibidas y marcar los pedidos como preparados.
- **Administración:** gestionar platos, categorías, usuarios, permisos de camarero y reseñas, y consultar pedidos y métricas.
- **Asistente de carta:** recomienda platos a partir de las preferencias del cliente y los datos del menú. Utiliza un modelo de lenguaje local.

## Estructura del proyecto

| Carpeta | Componente | Tecnología |
| --- | --- | --- |
| [`front/`](front/) | Web de clientes, administración y cocina | React y Vite |
| [`back/`](back/) | API, autenticación, pedidos y pagos | Node.js, Express, PostgreSQL y Stripe |
| [`ia/`](ia/) | Servicio de recomendación de platos | Python, Flask y GPT4All |
| [`mobile-camareros/`](mobile-camareros/) | Lector QR para el personal | Android nativo en Java, Google Code Scanner y Firebase App Check |

## Ejecutar en local

Necesitas Node.js 22, npm y una base de datos PostgreSQL con el esquema de PlatiQo. El repositorio incluye [la migración de camareros](back/migrations/001_camareros.sql), pero no un volcado completo de la base de datos.

Crea `back/.env` con `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_SALT_ROUNDS`, `QR_SECRET` y `FRONT_URL=http://localhost:5173`. Para probar el inicio de sesión web configura `RECAPTCHA_SECRET_KEY` en el backend y `VITE_RECAPTCHA_SITE_KEY` en `front/.env`. Los pagos en línea requieren una clave de Stripe en modo de prueba en `STRIPE_SECRET_KEY`; para recibir eventos de Stripe, configura también `STRIPE_WEBHOOK_SECRET`.

Arranca el backend y la web en dos terminales, desde la raíz del proyecto:

```bash
cd back
npm ci
npm run dev
```

```bash
cd front
npm ci
npm run dev
```

La web se abre en [localhost:5173](http://localhost:5173) y la API escucha por defecto en [localhost:4000](http://localhost:4000). En PowerShell puedes usar `npm.cmd` si la política de ejecución bloquea `npm`.

El asistente de IA y la app Android son componentes opcionales para explorar la web. El asistente escucha en el puerto `5000` y espera el modelo `Llama-3.2-3B-Instruct-Q4_0.gguf` en `ia/model/`. La app se abre en Android Studio y requiere el SDK de Android 36, un proyecto Firebase con Play Integrity y un backend HTTPS accesible desde la red del personal.

## Estado y licencia

PlatiQo es un prototipo académico. El repositorio incluye el código fuente; las credenciales, el modelo de IA y el APK quedan fuera. Consulta la [licencia MIT](LICENSE).
