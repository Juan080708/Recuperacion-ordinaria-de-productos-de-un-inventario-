import {
  apiListProducts,
  apiCreateProduct,
  apiUpdateProduct,
  apiDeleteProduct
} from "../service/Service.js";

const form = document.getElementById("productForm");
const idProducto = document.getElementById("idProducto");
const nombreProducto = document.getElementById("nombreProducto");
const categoriaProducto = document.getElementById("categoriaProducto");
const descripcionProducto = document.getElementById("descripcionProducto");
const precioProducto = document.getElementById("precioProducto");
const stockProducto = document.getElementById("stockProducto");
const tablaBody = document.querySelector("#tablaProductos tbody");
const searchInput = document.getElementById("searchInput");
const btnRefrescar = document.getElementById("btnRefrescar");
const btnCancelar = document.getElementById("btnCancelar");
const alertContainer = document.getElementById("alertContainer");
const itemsPerPageSelect = document.getElementById("itemsPerPage");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

const imagenProducto = document.getElementById("imagenProducto");
const previewImagen = document.getElementById("previewImagen");
const uploadProgressContainer = document.getElementById("uploadProgressContainer");
const uploadProgressBar = document.getElementById("uploadProgressBar");

const editModal = new bootstrap.Modal(document.getElementById("editModal"));
const editForm = document.getElementById("editForm");
const editIdProducto = document.getElementById("editIdProducto");
const editNombreProducto = document.getElementById("editNombreProducto");
const editCategoriaProducto = document.getElementById("editCategoriaProducto");
const editDescripcionProducto = document.getElementById("editDescripcionProducto");
const editPrecioProducto = document.getElementById("editPrecioProducto");
const editStockProducto = document.getElementById("editStockProducto");
const editImagenProducto = document.getElementById("editImagenProducto");
const editPreviewImagen = document.getElementById("editPreviewImagen");
const editUploadProgressContainer = document.getElementById("editUploadProgressContainer");
const editUploadProgressBar = document.getElementById("editUploadProgressBar");

let editMode = false;
let allProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let paginationContainer = null;
let uploadedImageUrl = "";
let editImageUrl = "";

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dk3b92eaw/image/upload";
const CLOUDINARY_UPLOAD_PRESET = "ml_default";

function showAlert(message, type = "success") {
  const alert = document.createElement("div");
  const colors = {
    success: "bg-success",
    info: "bg-primary",
    warning: "bg-warning",
    danger: "bg-danger"
  };
  alert.className = `toast align-items-center text-white ${colors[type] || "bg-success"} border-0 show fade mt-2`;
  alert.role = "alert";
  alert.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;
  alertContainer.appendChild(alert);
  setTimeout(() => alert.remove(), 3000);
}

function showLoader() {
  tablaBody.innerHTML = `
    <tr>
      <td colspan="7" class="text-center py-4">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">Cargando productos...</p>
      </td>
    </tr>
  `;
}

function paginateData(data) {
  const start = (currentPage - 1) * itemsPerPage;
  return data.slice(start, start + itemsPerPage);
}

function renderPagination(totalItems) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (paginationContainer) paginationContainer.remove();
  paginationContainer = document.createElement("div");
  paginationContainer.className = "pagination-container";

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(startItem + itemsPerPage - 1, totalItems);

  const info = document.createElement("span");
  info.className = "pagination-info";
  info.textContent = `Página ${currentPage} de ${totalPages} — Mostrando ${totalItems === 0 ? 0 : startItem}-${endItem} de ${totalItems}`;

  const controls = document.createElement("div");
  controls.className = "pagination-buttons";

  const prevBtn = document.createElement("button");
  prevBtn.className = "btn";
  prevBtn.innerHTML = `<i class="bi bi-arrow-left-circle"></i> Anterior`;
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => {
    currentPage--;
    animateTable();
    renderProducts(allProducts);
  };

  const nextBtn = document.createElement("button");
  nextBtn.className = "btn";
  nextBtn.innerHTML = `Siguiente <i class="bi bi-arrow-right-circle"></i>`;
  nextBtn.disabled = currentPage === totalPages || totalPages === 0;
  nextBtn.onclick = () => {
    currentPage++;
    animateTable();
    renderProducts(allProducts);
  };

  controls.append(prevBtn, nextBtn);
  paginationContainer.append(info, controls);
  document.querySelector("section:last-of-type .card").appendChild(paginationContainer);
}

function animateTable() {
  tablaBody.classList.remove("fade-in");
  tablaBody.classList.add("fade-out");
  setTimeout(() => {
    tablaBody.classList.remove("fade-out");
    tablaBody.classList.add("fade-in");
  }, 200);
}

function renderProducts(data) {
  tablaBody.innerHTML = "";
  if (!Array.isArray(data) || data.length === 0) {
    tablaBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">No hay productos registrados</td></tr>`;
    if (paginationContainer) paginationContainer.remove();
    return;
  }

  const paginated = paginateData(data);
  paginated.forEach((p) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td><img src="${p.imagenProducto || "https://placehold.co/60x60"}" width="60" height="60" class="rounded shadow-sm"></td>
      <td>${p.nombreProducto}</td>
      <td>${p.categoriaProducto}</td>
      <td>${p.descripcionProducto}</td>
      <td class="text-end">$${Number(p.precioProducto).toFixed(2)}</td>
      <td class="text-end">${p.stockProducto}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-primary me-2" onclick="editProduct(${p.id})"><i class="bi bi-pencil-square"></i></button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${p.id})"><i class="bi bi-trash3"></i></button>
      </td>
    `;
    tablaBody.appendChild(fila);
  });

  renderPagination(data.length);
}

async function uploadImage(file, progressContainer, progressBar) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  progressContainer.style.display = "block";
  progressBar.style.width = "0%";
  progressBar.textContent = "0%";

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", CLOUDINARY_URL);
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        progressBar.style.width = `${percent}%`;
        progressBar.textContent = `${percent}%`;
      }
    });
    xhr.onload = () => {
      progressContainer.style.display = "none";
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        resolve(response.secure_url);
      } else reject("Error al subir imagen");
    };
    xhr.onerror = () => {
      progressContainer.style.display = "none";
      reject("Error al conectar con Cloudinary");
    };
    xhr.send(formData);
  });
}

imagenProducto.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => (previewImagen.src = reader.result);
  reader.readAsDataURL(file);
  try {
    uploadedImageUrl = await uploadImage(file, uploadProgressContainer, uploadProgressBar);
    showAlert("✅ Imagen subida correctamente", "success");
  } catch {
    showAlert("❌ Error al subir imagen", "danger");
  }
});

editImagenProducto.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => (editPreviewImagen.src = reader.result);
  reader.readAsDataURL(file);
  try {
    editImageUrl = await uploadImage(file, editUploadProgressContainer, editUploadProgressBar);
    showAlert("✅ Imagen actualizada correctamente", "success");
  } catch {
    showAlert("❌ Error al subir imagen", "danger");
  }
});

async function loadProducts(query = "") {
  try {
    showLoader();
    const products = await apiListProducts(query);
    allProducts = products;
    currentPage = 1;
    setTimeout(() => renderProducts(products), 300);
  } catch {
    tablaBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">❌ Error al cargar productos</td></tr>`;
  }
}

function clearForm() {
  form.reset();
  idProducto.value = "";
  uploadedImageUrl = "";
  previewImagen.src = "https://placehold.co/120x120";
  editMode = false;
  btnCancelar.hidden = true;
  document.getElementById("btnGuardar").textContent = "💾 Guardar";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const producto = {
    nombreProducto: nombreProducto.value.trim(),
    categoriaProducto: categoriaProducto.value.trim(),
    descripcionProducto: descripcionProducto.value.trim(),
    precioProducto: parseFloat(precioProducto.value),
    stockProducto: parseInt(stockProducto.value),
    imagenProducto: uploadedImageUrl || ""
  };
  try {
    if (!editMode) {
      await apiCreateProduct(producto);
      showAlert("✅ Producto guardado con éxito", "success");
    } else {
      await apiUpdateProduct(idProducto.value, producto);
      showAlert("✏️ Producto actualizado correctamente", "info");
    }
    clearForm();
    await loadProducts();
  } catch {
    showAlert("❌ Error al guardar el producto", "danger");
  }
});

btnCancelar.addEventListener("click", () => clearForm());
searchInput.addEventListener("input", async () => await loadProducts(searchInput.value));
btnRefrescar.addEventListener("click", async () => await loadProducts());
itemsPerPageSelect.addEventListener("change", (e) => {
  itemsPerPage = parseInt(e.target.value);
  currentPage = 1;
  renderProducts(allProducts);
});

window.editProduct = function (id) {
  const product = allProducts.find((p) => p.id == id);
  if (product) {
    editIdProducto.value = product.id;
    editNombreProducto.value = product.nombreProducto;
    editCategoriaProducto.value = product.categoriaProducto;
    editDescripcionProducto.value = product.descripcionProducto;
    editPrecioProducto.value = product.precioProducto;
    editStockProducto.value = product.stockProducto;
    editPreviewImagen.src = product.imagenProducto || "https://placehold.co/100x100";
    editImageUrl = product.imagenProducto || "";
    editModal.show();
  } else showAlert("❌ No se encontró el producto", "danger");
};

editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const producto = {
    nombreProducto: editNombreProducto.value.trim(),
    categoriaProducto: editCategoriaProducto.value.trim(),
    descripcionProducto: editDescripcionProducto.value.trim(),
    precioProducto: parseFloat(editPrecioProducto.value),
    stockProducto: parseInt(editStockProducto.value),
    imagenProducto: editImageUrl
  };
  try {
    await apiUpdateProduct(editIdProducto.value, producto);
    showAlert("✅ Producto actualizado correctamente", "info");
    editModal.hide();
    await loadProducts();
  } catch {
    showAlert("❌ Error al actualizar producto", "danger");
  }
});

window.deleteProduct = async function (id) {
  if (confirm("¿Deseas eliminar este producto?")) {
    try {
      await apiDeleteProduct(id);
      showAlert("🗑️ Producto eliminado correctamente", "warning");
      await loadProducts();
    } catch {
      showAlert("❌ Error al eliminar producto", "danger");
    }
  }
};

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  document.documentElement.classList.add("theme-transition");
  setTimeout(() => document.documentElement.classList.remove("theme-transition"), 600);

  if (theme === "dark") {
    themeToggle.classList.replace("btn-outline-light", "btn-outline-dark");
    themeIcon.className = "bi bi-sun-fill text-warning fs-4";
  } else {
    themeToggle.classList.replace("btn-outline-dark", "btn-outline-light");
    themeIcon.className = "bi bi-moon-stars-fill text-light fs-4";
  }
}

const savedTheme =
  localStorage.getItem("theme") ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

loadProducts();
