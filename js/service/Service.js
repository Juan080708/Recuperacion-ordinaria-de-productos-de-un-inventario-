const API_BASE = "https://retoolapi.dev/r0CxAa/productosCRUD";

function buildHeaders() {
  return { "Content-Type": "application/json" };
}

export async function apiListProducts(query = "") {
  try {
    let url = API_BASE;
    if (query && query.trim() !== "") {
      url += `?nombreProducto_like=${encodeURIComponent(query)}`;
    }
    const res = await fetch(url, { headers: buildHeaders() });
    if (!res.ok) throw new Error(`Error al listar productos (${res.status})`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("❌ apiListProducts:", err);
    throw new Error("Error al obtener la lista de productos");
  }
}

export async function apiCreateProduct(payload) {
  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`Error al crear producto (${res.status})`);
    return await res.json();
  } catch (err) {
    console.error("❌ apiCreateProduct:", err);
    throw new Error("Error al crear el producto");
  }
}

export async function apiUpdateProduct(id, payload) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: buildHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`Error al actualizar producto (${res.status})`);
    return await res.json();
  } catch (err) {
    console.error("❌ apiUpdateProduct:", err);
    throw new Error("Error al actualizar el producto");
  }
}

export async function apiDeleteProduct(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
      headers: buildHeaders()
    });
    if (!res.ok) throw new Error(`Error al eliminar producto (${res.status})`);
    return true;
  } catch (err) {
    console.error("❌ apiDeleteProduct:", err);
    throw new Error("Error al eliminar el producto");
  }
}
