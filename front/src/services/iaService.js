/**
 * @param {string} mensaje
 * @returns {Promise<string>}
 */
export async function recomendarPlato(mensaje) {
    try {
        const res = await fetch("/preguntar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mensaje }),
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(
                `Error en petición a IA: ${res.status} ${errorData.error || res.statusText}`
            );
        }

        const data = await res.json();
        return data.respuesta;
    } catch (err) {
        console.error("Error en iaService:", err);
        throw err;
    }
}
