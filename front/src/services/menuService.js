export async function fetchMenuCategories() {
  const res = await fetch('/api/categorias');
  if (!res.ok) {
    const { message } = await res.json().catch(() => ({}));
    throw new Error(message || 'Error cargando categorías');
  }
  const { categories } = await res.json();
  return categories;
}

export async function fetchMenuPlatos() {
  const res = await fetch('/api/platos');
  if (!res.ok) {
    const { message } = await res.json().catch(() => ({}));
    throw new Error(message || 'Error cargando platos');
  }
  const data = await res.json();
  return Array.isArray(data) ? data : data.platos || [];
}
