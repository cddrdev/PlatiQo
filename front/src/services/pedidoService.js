async function solicitarPedido(ruta, token, error, { method = "GET", body, signal } = {}) {
  const headers = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(ruta, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new Error(data?.message || error);
  return data;
}

export async function crearPedido(items, token) {
  if (!token) throw new Error("Debes iniciar sesión para realizar un pedido");
  if (!items.length) throw new Error("El carrito está vacío");

  const { pedidoId } = await solicitarPedido(
    "/api/pedidos",
    token,
    "No se pudo crear el pedido",
    { method: "POST", body: { items } }
  );
  return pedidoId;
}

export async function crearSesionPago(pedidoId, token) {
  const { url } = await solicitarPedido(
    "/api/pagos/create-checkout-session",
    token,
    "No se pudo iniciar el pago",
    { method: "POST", body: { pedidoId } }
  );
  return url;
}

export function obtenerPedido(pedidoId, token) {
  return solicitarPedido(`/api/pedidos/${encodeURIComponent(pedidoId)}`, token, "No se pudo obtener el pedido");
}

export function obtenerPedidoPorSesion(sessionId, token, signal) {
  return solicitarPedido(
    `/api/pedidos/session/${encodeURIComponent(sessionId)}`,
    token,
    "No se pudo recuperar el estado del pedido",
    { signal }
  );
}

export async function obtenerCodigosPedido(token, signal) {
  const codigos = await solicitarPedido(
    "/api/pedidos/mis-codigos",
    token,
    "No se pudieron cargar tus códigos QR",
    { signal }
  );
  if (!Array.isArray(codigos)) throw new Error("No se pudieron cargar tus códigos QR");
  return codigos;
}

export function obtenerPedidosPendientes(token, signal) {
  return solicitarPedido(
    "/api/kitchen/pendientes",
    token,
    "No se pudieron cargar los pedidos",
    { signal }
  );
}

export function marcarPedidoPreparado(pedidoId, token) {
  return solicitarPedido(
    `/api/kitchen/${encodeURIComponent(pedidoId)}/preparado`,
    token,
    "No se pudo marcar el pedido como preparado",
    { method: "POST" }
  );
}
