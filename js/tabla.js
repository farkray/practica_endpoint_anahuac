function formatearPrecio(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) {
    return String(valor);
  }

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(numero);
}

function crearCardProducto(producto) {
  const col = document.createElement("div");
  col.className = "col";

  const card = document.createElement("div");
  card.className = "card h-100 border-0 shadow-sm product-card";

  const imagen = document.createElement("img");
  imagen.className = "card-img-top product-image";
  imagen.alt = producto.title || "Producto";
  imagen.src =
    producto.image ||
    "https://via.placeholder.com/600x400/f8f9fa/6c757d?text=Sin+imagen";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column";

  const titulo = document.createElement("h5");
  titulo.className = "card-title fw-semibold mb-2";
  titulo.textContent = producto.title || "Sin título";

  const precio = document.createElement("div");
  precio.className = "fs-5 fw-bold text-success mb-2";
  precio.textContent = formatearPrecio(producto.price);

  const descripcion = document.createElement("p");
  descripcion.className = "card-text text-secondary small flex-grow-1";
  descripcion.textContent = producto.description || "Sin descripción disponible.";

  const footer = document.createElement("div");
  footer.className = "d-flex gap-2 mt-3";

  const botonVer = document.createElement("a");
  botonVer.className = "btn btn-dark btn-sm flex-grow-1";
  botonVer.textContent = "Ver producto";
  botonVer.href = producto.url || "#";
  botonVer.target = "_blank";
  botonVer.rel = "noreferrer";

  const badge = document.createElement("span");
  badge.className = "badge text-bg-light border text-secondary align-self-center";
  badge.textContent = producto.type || "producto";

  footer.appendChild(botonVer);
  footer.appendChild(badge);

  body.appendChild(titulo);
  body.appendChild(precio);
  body.appendChild(descripcion);
  body.appendChild(footer);

  card.appendChild(imagen);
  card.appendChild(body);
  col.appendChild(card);

  return col;
}

function mostrarEstado(mensaje, tipo = "muted") {
  const estado = document.getElementById("form-status");
  if (!estado) return;
  estado.className = `small text-${tipo}`;
  estado.textContent = mensaje;
}

async function cargarProductos() {
  const contenedor = document.getElementById("tabla-container");

  try {
    const respuesta = await fetch("/api/products");
    if (!respuesta.ok) {
      throw new Error("Error al obtener los productos");
    }

    const data = await respuesta.json();
    const grid = document.createElement("div");
    grid.className = "row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xxl-4 g-4";

    data.rows.forEach((producto) => {
      grid.appendChild(crearCardProducto(producto));
    });

    contenedor.innerHTML = "";
    contenedor.appendChild(grid);
  } catch (error) {
    contenedor.innerHTML = `
      <div class="alert alert-danger d-flex align-items-center gap-2 mb-0" role="alert">
        <strong>Ups:</strong>
        <span>${error.message}</span>
      </div>
    `;
  }
}

async function enviarFormulario(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  payload.price = Number(payload.price);

  try {
    mostrarEstado("Guardando producto...", "muted");

    const respuesta = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(data.error || "No se pudo guardar el producto");
    }

    form.reset();
    mostrarEstado("Producto agregado correctamente.", "success");
    await cargarProductos();
  } catch (error) {
    mostrarEstado(error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  cargarProductos();
  const form = document.getElementById("product-form");
  if (form) {
    form.addEventListener("submit", enviarFormulario);
  }
});
