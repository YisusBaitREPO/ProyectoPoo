import { FinanzasService } from "./servicios/financieraServicio.js";

const servicio = new FinanzasService();

const form = document.getElementById("form-movimiento");
const selectTipo = document.getElementById("tipo");
const selectCategoria = document.getElementById("categoria");
const inputMonto = document.getElementById("monto");
const inputDescripcion = document.getElementById("descripcion");
const inputExtra = document.getElementById("extra");
const labelExtra = document.querySelector('label[for="extra"]');
const mensajeEl = document.getElementById("mensaje");

const filtroTipo = document.getElementById("filtro-tipo");
const filtroCategoria = document.getElementById("filtro-categoria");
const buscarCodigo = document.getElementById("buscar-codigo");
const btnLimpiar = document.getElementById("btn-limpiar-filtros");

const tablaBody = document.getElementById("tabla-movimientos");
const totalIngresosEl = document.getElementById("total-ingresos");
const totalGastosEl = document.getElementById("total-gastos");
const saldoActualEl = document.getElementById("saldo-actual");

function mostrarMensaje(texto, esError = false) {
  mensajeEl.textContent = texto;
  mensajeEl.className = esError ? "mensaje negativo" : "mensaje positivo";
}

function cargarSelectCategorias() {
  const tipoActual = selectTipo.value;
  const categoriasDelTipo = servicio.categorias.filter((c) => c.tipo === tipoActual);

  selectCategoria.innerHTML = categoriasDelTipo
    .map((c) => `<option value="${c.id}">${c.nombre}</option>`)
    .join("");

  filtroCategoria.innerHTML =
    `<option value="todas">Todas las categorías</option>` +
    servicio.categorias.map((c) => `<option value="${c.id}">${c.nombre}</option>`).join("");

  if (tipoActual === "ingreso") {
    labelExtra.textContent = "Fuente del ingreso";
    inputExtra.placeholder = "Ej. Sueldo, freelance";
  } else {
    labelExtra.textContent = "Medio de pago";
    inputExtra.placeholder = "Ej. Yape, efectivo, tarjeta";
  }
}

function renderizarResumen() {
  const { totalIngresos, totalGastos, saldo } = servicio.calcularResumen();
  totalIngresosEl.textContent = `S/ ${totalIngresos.toFixed(2)}`;
  totalGastosEl.textContent = `S/ ${totalGastos.toFixed(2)}`;
  saldoActualEl.textContent = `S/ ${saldo.toFixed(2)}`;
  saldoActualEl.className = saldo >= 0 ? "positivo" : "negativo";
}

function renderizarTabla() {
  const filtrados = servicio.filtrar({
    tipo: filtroTipo.value,
    categoriaId: filtroCategoria.value,
    codigo: buscarCodigo.value
  });

  const filas = servicio.obtenerFilasFormateadas(filtrados);

  if (filas.length === 0) {
    tablaBody.innerHTML = `<tr><td colspan="8">No hay movimientos que coincidan.</td></tr>`;
    return;
  }

  tablaBody.innerHTML = filas
    .map((f) => {
      const signo = f.tipo === "ingreso" ? "+" : "-";
      const claseMonto = f.tipo === "ingreso" ? "positivo" : "negativo";
      return `
        <tr>
          <td><strong>${f.id}</strong></td>
          <td>${f.tipo.toUpperCase()}</td>
          <td>${f.categoriaNombre}</td>
          <td>${f.descripcion}</td>
          <td>${f.detalle}</td>
          <td>${f.fecha}</td>
          <td class="${claseMonto}"><strong>${signo} S/ ${f.monto.toFixed(2)}</strong></td>
          <td class="acciones-fila">
            <button type="button" class="btn editar" data-accion="editar" data-id="${f.id}">Monto</button>
            <button type="button" class="btn eliminar" data-accion="eliminar" data-id="${f.id}">Borrar</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function actualizarVista() {
  renderizarResumen();
  renderizarTabla();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    servicio.registrarMovimiento({
      tipo: selectTipo.value,
      categoriaId: selectCategoria.value,
      monto: inputMonto.value,
      descripcion: inputDescripcion.value,
      extra: inputExtra.value
    });
    form.reset();
    cargarSelectCategorias();
    actualizarVista();
    mostrarMensaje("Movimiento guardado correctamente.");
  } catch (error) {
    mostrarMensaje(error.message, true);
  }
});

tablaBody.addEventListener("click", (e) => {
  const boton = e.target.closest("button");
  if (!boton) return;

  const { accion, id } = boton.dataset;

  try {
    if (accion === "eliminar") {
      servicio.eliminarMovimiento(id);
      actualizarVista();
      mostrarMensaje(`Movimiento ${id} eliminado.`);
    } else if (accion === "editar") {
      const actual = servicio.buscarPorCodigo(id);
      const nuevo = prompt(`Nuevo monto para ${id} (actual: S/ ${actual.monto.toFixed(2)}):`, actual.monto);
      if (nuevo === null) return;
      servicio.modificarMonto(id, nuevo);
      actualizarVista();
      mostrarMensaje(`Monto de ${id} actualizado.`);
    }
  } catch (error) {
    mostrarMensaje(error.message, true);
  }
});

selectTipo.addEventListener("change", cargarSelectCategorias);
filtroTipo.addEventListener("change", renderizarTabla);
filtroCategoria.addEventListener("change", renderizarTabla);
buscarCodigo.addEventListener("input", renderizarTabla);

btnLimpiar.addEventListener("click", () => {
  filtroTipo.value = "todos";
  filtroCategoria.value = "todas";
  buscarCodigo.value = "";
  renderizarTabla();
});

cargarSelectCategorias();
actualizarVista();