const API_BASE = "http://127.0.0.1:8000";

let productosCache = [];

const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("es-ES");

function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0);
}

function formatNumber(value) {
  return numberFormatter.format(Number(value) || 0);
}

async function fetchJSON(url, options = {}) {
  const { silent, ...fetchOptions } = options;
  try {
    const response = await fetch(url, fetchOptions);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Error ${response.status}`);
    }
    const hasBody = response.headers.get("content-length") !== "0";
    return hasBody ? response.json() : null;
  } catch (error) {
    console.error("Error en la solicitud:", error);
    if (!silent) {
      alert("Hubo un problema al comunicarse con la API. Revisa la consola para más detalles.");
    }
    throw error;
  }
}

function renderProductos(productos) {
  const tabla = document.getElementById("tablaProductos");
  if (!tabla) {
    return;
  }

  if (!productos.length) {
    tabla.innerHTML = `
      <tr>
        <td colspan="4" class="px-6 py-6 text-center text-sm text-slate-400">
          No hay productos registrados todavía.
        </td>
      </tr>
    `;
    return;
  }

  tabla.innerHTML = productos
    .map(
      (p) => `
        <tr class="transition hover:bg-blue-50/40">
          <td class="px-6 py-4">
            <p class="font-semibold text-slate-900">${p.nombre}</p>
            <span class="text-xs text-slate-400">ID ${p.id}</span>
          </td>
          <td class="px-6 py-4 font-medium text-slate-700">${formatNumber(p.cantidad)}</td>
          <td class="px-6 py-4 font-medium text-slate-700">${formatCurrency(p.precio)}</td>
          <td class="px-6 py-4 text-right">
            <button data-id="${p.id}" class="btn-eliminar inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-red-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-500/30 transition hover:shadow-md hover:shadow-rose-500/40">
              Eliminar
            </button>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderProductosResumen(productos) {
  const tabla = document.getElementById("tablaProductosResumen");
  if (!tabla) {
    return;
  }

  if (!productos.length) {
    tabla.innerHTML = `
      <tr>
        <td colspan="3" class="px-6 py-6 text-center text-sm text-slate-400">
          No hay productos registrados todavía.
        </td>
      </tr>
    `;
    return;
  }

  const destacados = [...productos]
    .sort((a, b) => (b.cantidad || 0) - (a.cantidad || 0))
    .slice(0, 5);

  tabla.innerHTML = destacados
    .map(
      (p, index) => `
        <tr class="transition hover:bg-blue-50/60">
          <td class="px-6 py-3">
            <div class="flex items-center gap-3">
              <span class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">${index + 1}</span>
              <div>
                <p class="font-medium text-slate-800">${p.nombre}</p>
                <p class="text-xs text-slate-400">ID ${p.id}</p>
              </div>
            </div>
          </td>
          <td class="px-6 py-3 font-medium text-slate-700">${formatNumber(p.cantidad)}</td>
          <td class="px-6 py-3 font-medium text-slate-700">${formatCurrency(p.precio)}</td>
        </tr>
      `
    )
    .join("");
}

function renderProductosSelect(productos) {
  const select = document.getElementById("productoSelect");
  if (!select) {
    return;
  }

  if (!productos.length) {
    select.innerHTML = `<option value="">No hay productos disponibles</option>`;
    select.disabled = true;
    return;
  }

  select.disabled = false;
  select.innerHTML = [
    '<option value="" disabled selected>Selecciona un producto</option>',
    ...productos.map((p) => `<option value="${p.id}">${p.nombre}</option>`),
  ].join("");
  select.value = "";
}

function actualizarMetricas(productos) {
  const totalProductosEl = document.getElementById("totalProductos");
  if (totalProductosEl) {
    totalProductosEl.textContent = formatNumber(productos.length);
  }

  const totalStock = productos.reduce((acc, p) => acc + (Number(p.cantidad) || 0), 0);
  const stockTotalEl = document.getElementById("stockTotal");
  if (stockTotalEl) {
    stockTotalEl.textContent = formatNumber(totalStock);
  }

  const valorInventario = productos.reduce(
    (acc, p) => acc + (Number(p.precio) || 0) * (Number(p.cantidad) || 0),
    0
  );
  const valorInventarioEl = document.getElementById("valorInventario");
  if (valorInventarioEl) {
    valorInventarioEl.textContent = formatCurrency(valorInventario);
  }

  const destacado = productos
    .filter((p) => (Number(p.cantidad) || 0) > 0)
    .sort((a, b) => (b.cantidad || 0) - (a.cantidad || 0))[0];
  const destacadoNombreEl = document.getElementById("productoDestacadoNombre");
  const destacadoStockEl = document.getElementById("productoDestacadoStock");

  if (destacadoNombreEl && destacadoStockEl) {
    if (!destacado) {
      destacadoNombreEl.textContent = "Sin productos registrados";
      destacadoStockEl.textContent = "Agrega un nuevo producto para comenzar.";
    } else {
      destacadoNombreEl.textContent = destacado.nombre;
      destacadoStockEl.textContent = `Stock disponible: ${formatNumber(destacado.cantidad)}`;
    }
  }
}

async function cargarProductos() {
  const productos = await fetchJSON(`${API_BASE}/productos/`);
  productosCache = productos;
  renderProductos(productos);
  renderProductosResumen(productos);
  renderProductosSelect(productos);
  actualizarMetricas(productos);
}

function renderVentas(ventas) {
  const tabla = document.getElementById("tablaVentas");
  if (!tabla) {
    return;
  }

  if (!ventas.length) {
    tabla.innerHTML = `
      <tr>
        <td colspan="6" class="px-6 py-6 text-center text-sm text-slate-400">
          Aún no se han registrado ventas.
        </td>
      </tr>
    `;
    return;
  }

  tabla.innerHTML = ventas
    .map((v) => {
      const producto = productosCache.find((p) => p.id === v.producto_id);
      const nombreProducto = producto ? producto.nombre : `ID ${v.producto_id}`;
      const fecha = v.fecha
        ? new Date(v.fecha).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" })
        : "-";
      const total = (Number(v.cantidad) || 0) * (Number(v.precio_venta) || 0);
      return `
        <tr class="transition hover:bg-indigo-50/40">
          <td class="px-6 py-4 text-sm text-slate-500">#${v.id}</td>
          <td class="px-6 py-4">
            <p class="font-semibold text-slate-900">${nombreProducto}</p>
            <p class="text-xs text-slate-400">Producto ID ${v.producto_id}</p>
          </td>
          <td class="px-6 py-4 font-medium text-slate-700">${formatNumber(v.cantidad)}</td>
          <td class="px-6 py-4 font-medium text-slate-700">${formatCurrency(v.precio_venta)}</td>
          <td class="px-6 py-4 font-semibold text-indigo-600">${formatCurrency(total)}</td>
          <td class="px-6 py-4 text-sm text-slate-500">${fecha}</td>
        </tr>
      `;
    })
    .join("");
}

async function cargarVentas() {
  const ventas = await fetchJSON(`${API_BASE}/ventas/`);
  renderVentas(ventas);
}

async function cargarResumen() {
  const resumenContainer = document.getElementById("resumenVentas");
  const ventasTotalesEl = document.getElementById("ventasTotales");
  const gananciasTotalesEl = document.getElementById("gananciasTotales");
  const margenEl = document.getElementById("margenVentas");

  if (!resumenContainer && !ventasTotalesEl && !gananciasTotalesEl && !margenEl) {
    return;
  }

  try {
    const data = await fetchJSON(`${API_BASE}/reportes/resumen`, { silent: true });
    const ventasTotales = Number(data?.ventas_totales) || 0;
    const gananciasTotales = Number(data?.ganancias_totales) || 0;
    const margen = ventasTotales > 0 ? Math.max(0, (gananciasTotales / ventasTotales) * 100) : 0;

    if (ventasTotalesEl) {
      ventasTotalesEl.textContent = formatCurrency(ventasTotales);
    }
    if (gananciasTotalesEl) {
      gananciasTotalesEl.textContent = formatCurrency(gananciasTotales);
    }
    if (margenEl) {
      margenEl.textContent = `Margen promedio ${margen.toFixed(1)}%`;
    }

    if (resumenContainer) {
      const progreso = Math.min(100, Math.round(margen)) || 0;
      resumenContainer.innerHTML = `
        <div class="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
          <div class="flex items-center justify-between text-sm text-slate-600">
            <span>Ventas brutas</span>
            <span class="font-semibold text-slate-800">${formatCurrency(ventasTotales)}</span>
          </div>
          <div class="mt-3 h-2 rounded-full bg-blue-100">
            <div class="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style="width: ${progreso}%"></div>
          </div>
          <p class="mt-3 text-xs text-slate-500">La ganancia estimada se calcula con un margen del 25%.</p>
        </div>
        <div class="rounded-2xl border border-slate-100 bg-white/80 p-4">
          <div class="flex items-center justify-between text-sm text-slate-600">
            <span>Ganancia proyectada</span>
            <span class="font-semibold text-indigo-600">${formatCurrency(gananciasTotales)}</span>
          </div>
          <p class="mt-2 text-xs text-slate-500">Revisa más detalles en el módulo de reportes.</p>
        </div>
      `;
    }
  } catch (error) {
    if (resumenContainer) {
      resumenContainer.innerHTML = `
        <div class="rounded-2xl border border-rose-100 bg-rose-50/70 p-4 text-sm text-rose-600">
          No fue posible obtener el resumen de ventas.
        </div>
      `;
    }
  }
}

async function crearProducto(e) {
  e.preventDefault();
  const nombre = document.getElementById("nombre").value.trim();
  const precio = parseFloat(document.getElementById("precio").value);
  const cantidad = parseInt(document.getElementById("cantidadProducto").value, 10);

  if (!nombre || isNaN(precio) || isNaN(cantidad)) {
    alert("Completa todos los campos correctamente.");
    return;
  }

  await fetchJSON(`${API_BASE}/productos/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, precio, cantidad }),
  });

  e.target.reset();
  await cargarProductos();
}

async function eliminarProducto(productoId) {
  if (!confirm("¿Eliminar este producto?")) {
    return;
  }

  await fetchJSON(`${API_BASE}/productos/${productoId}`, {
    method: "DELETE",
  });

  await cargarProductos();
}

async function registrarVenta(e) {
  e.preventDefault();
  const productoId = parseInt(document.getElementById("productoSelect").value, 10);
  const cantidad = parseInt(document.getElementById("cantidad").value, 10);
  const precioVenta = parseFloat(document.getElementById("precioVenta").value);

  if (!productoId || isNaN(cantidad) || isNaN(precioVenta)) {
    alert("Completa todos los campos de venta.");
    return;
  }

  await fetchJSON(`${API_BASE}/ventas/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      producto_id: productoId,
      cantidad,
      precio_venta: precioVenta,
    }),
  });

  e.target.reset();
  await cargarProductos();
  await cargarVentas();
  await cargarResumen();
}

document.addEventListener("DOMContentLoaded", () => {
  cargarProductos()
    .then(() => {
      cargarVentas().catch(() => {});
      cargarResumen().catch(() => {});
    })
    .catch(() => {});

  const formProducto = document.getElementById("formProducto");
  if (formProducto) {
    formProducto.addEventListener("submit", crearProducto);
    document.getElementById("tablaProductos")?.addEventListener("click", (event) => {
      const button = event.target.closest(".btn-eliminar");
      if (button) {
        eliminarProducto(button.dataset.id);
      }
    });
  }

  const formVenta = document.getElementById("formVenta");
  if (formVenta) {
    formVenta.addEventListener("submit", registrarVenta);
  }
});
