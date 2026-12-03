export async function listPlatosLimitadosPublic() {
    const res = await fetch('/api/menu/limitados');
  
    if (!res.ok) {
      throw new Error('No se pudieron cargar los platos limitados.');
    }
  
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Respuesta inesperada del servidor.');
    }
  
    const data = await res.json();
    return data;
  }
  