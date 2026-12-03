const API_BASE = '/api/admin';

export async function fetchCategories(token) {
  const res = await fetch('/api/admin/categorias', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const { message } = await res.json().catch(() => ({}));
    throw new Error(message || 'Error al cargar categorías');
  }
  return (await res.json()).categories;
}

export async function createCategory(token, { nombre, descripcion }) {
  const res = await fetch('/api/admin/categorias', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ nombre, descripcion })
  });
  if (!res.ok) {
    const { message } = await res.json().catch(() => ({}));
    throw new Error(message || 'Error al crear categoría');
  }
  return (await res.json()).category;
}

export async function updateCategory(token, id, { nombre, descripcion }) {
  const res = await fetch(`/api/admin/categorias/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ nombre, descripcion })
  });
  if (!res.ok) {
    const { message } = await res.json().catch(() => ({}));
    throw new Error(message || 'Error al actualizar categoría');
  }
  return (await res.json()).category;
}

export async function deleteCategory(token, id) {
  const res = await fetch(`/api/admin/categorias/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const { message } = await res.json().catch(() => ({}));
    throw new Error(message || 'Error al eliminar categoría');
  }
  return true;
}

export async function listUsers(token) {
  const res = await fetch('/api/admin/usuarios', {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function updateUser(token, id, data) {
  const res = await fetch(`/api/admin/usuarios/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteUser(token, id) {
  const res = await fetch(`/api/admin/usuarios/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) throw new Error(await res.text())
}

export async function cambiarPermisoCamarero(token, id, activo) {
  const res = await fetch(`/api/admin/usuarios/${id}/camarero`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ activo })
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || 'No se pudo actualizar el acceso de camarero.')
  return data
}

export async function listCategories(token) {
  const res = await fetch('/api/admin/categorias', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al listar categorías');
  }
  const data = await res.json();
  return Array.isArray(data.categories) ? data.categories : [];
}

export async function listPlatos(token) {
  const res = await fetch('/api/admin/platos', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al listar platos');
  }
  const data = await res.json();
  return Array.isArray(data) ? data : (Array.isArray(data.platos) ? data.platos : []);
}

export async function createPlato(token, formData) {
  const res = await fetch('/api/admin/platos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al crear plato');
  }
  return res.json();
}

export async function updatePlato(token, id, formData) {
  const res = await fetch(`/api/admin/platos/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al actualizar plato');
  }
  return res.json();
}

export async function deletePlato(token, id) {
  const res = await fetch(`/api/admin/platos/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al eliminar plato');
  }
}

export async function listPlatosLimitados(token) {
  const res = await fetch('/api/admin/platos-limitados', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al listar platos limitados');
  }
  const data = await res.json();
  return Array.isArray(data) ? data : data.platosLimitados || [];
}

export async function createPlatoLimitado(token, formData) {
  const res = await fetch('/api/admin/platos-limitados', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Error al crear plato limitado');
  }
  return res.json();
}

export async function updatePlatoLimitado(token, id, formData) {
  const res = await fetch(`/api/admin/platos-limitados/${id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.text().catch(() => null);
    throw new Error(err || `Error actualizando plato limitado`);
  }
}

export async function deletePlatoLimitado(token, id) {
  const res = await fetch(`/api/admin/platos-limitados/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.text().catch(() => null);
    throw new Error(err || `Error eliminando plato limitado`);
  }
}

export async function getPedidos(token) {
  const res = await fetch(`${API_BASE}/pedidos`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!res.ok) {
    const err = await res.text().catch(() => null);
    throw new Error(err || 'Error al cargar pedidos');
  }
  return res.json();
}

export async function getPedidoPlatos(token, pedidoId) {
  const res = await fetch(`${API_BASE}/pedidos/${pedidoId}/platos`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!res.ok) throw new Error('Error al cargar platos del pedido');
  return res.json();
}

export async function getPopularDishes(token) {
  const res = await fetch('/api/admin/metrics/popular-dishes', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Error al cargar métricas');
  const data = await res.json();
  console.log("getPopularDishes:", data);
  return data;
}

export async function getRevenueByMonth(token) {
  const res = await fetch('/api/admin/metrics/revenue-by-month', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Error al cargar métricas');
  return res.json();
}

export async function getOrdersByDay(token) {
  const res = await fetch('/api/admin/metrics/orders-by-day', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Error al cargar métricas');
  return res.json();
}
