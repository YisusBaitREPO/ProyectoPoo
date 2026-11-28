import { Categoria } from "../modelos/categoria.js";
import { Ingreso } from "../modelos/ingreso.js";
import { Gasto } from "../modelos/gasto.js";

const STORAGE_KEY = "sistema_gastos_personales_v1";

export class FinanzasService {
  constructor() {
    this.categorias = [
      new Categoria("CAT-1", "Alimentación", "gasto"),
      new Categoria("CAT-2", "Transporte", "gasto"),
      new Categoria("CAT-3", "Vivienda y servicios", "gasto"),
      new Categoria("CAT-4", "Salud y ocio", "gasto"),
      new Categoria("CAT-5", "Sueldo / Trabajo", "ingreso"),
      new Categoria("CAT-6", "Ingresos extra", "ingreso")
    ];
    this.movimientos = [];
    this.correlativo = 1;
    this.cargarDesdeStorage();
  }

  registrarMovimiento({ tipo, categoriaId, monto, descripcion, extra }) {
    const categoriaEncontrada = this.categorias.find((c) => c.id === categoriaId);
    if (!categoriaEncontrada) {
      throw new Error("Selecciona una categoría válida.");
    }

    const id = `MOV-${this.correlativo++}`;
    let nuevoMovimiento;

    if (tipo === "ingreso") {
      nuevoMovimiento = new Ingreso({
        id,
        categoria: categoriaEncontrada,
        monto,
        descripcion,
        fuente: extra
      });
    } else if (tipo === "gasto") {
      nuevoMovimiento = new Gasto({
        id,
        categoria: categoriaEncontrada,
        monto,
        descripcion,
        medioPago: extra
      });
    } else {
      throw new Error("El tipo de movimiento debe ser ingreso o gasto.");
    }

    this.movimientos.push(nuevoMovimiento);
    this.guardarEnStorage();
    return nuevoMovimiento;
  }

  buscarPorCodigo(codigo) {
    const limpio = codigo.trim().toUpperCase();
    if (!limpio) return null;
    return this.movimientos.find((m) => m.id.toUpperCase() === limpio) || null;
  }

  filtrar({ tipo = "todos", categoriaId = "todas", codigo = "" }) {
    return this.movimientos.filter((mov) => {
      const cumpleTipo = tipo === "todos" || mov.getTipo() === tipo;
      const cumpleCategoria = categoriaId === "todas" || mov.categoria.id === categoriaId;
      const cumpleCodigo =
        !codigo.trim() || mov.id.toLowerCase().includes(codigo.trim().toLowerCase());
      return cumpleTipo && cumpleCategoria && cumpleCodigo;
    });
  }

  modificarMonto(id, nuevoMonto) {
    const mov = this.buscarPorCodigo(id);
    if (!mov) {
      throw new Error("No se encontró el movimiento indicado.");
    }
    mov.monto = nuevoMonto; // Usa el setter con validación
    this.guardarEnStorage();
  }

  eliminarMovimiento(id) {
    const existe = this.buscarPorCodigo(id);
    if (!existe) {
      throw new Error("No se encontró el movimiento para eliminar.");
    }
    this.movimientos = this.movimientos.filter((m) => m.id !== id);
    this.guardarEnStorage();
  }

  calcularResumen() {
    const totalIngresos = this.movimientos
      .filter((m) => m.getTipo() === "ingreso")
      .reduce((acc, m) => acc + m.monto, 0);

    const totalGastos = this.movimientos
      .filter((m) => m.getTipo() === "gasto")
      .reduce((acc, m) => acc + m.monto, 0);

    const saldo = this.movimientos.reduce((acc, m) => acc + m.getImpactoSaldo(), 0);

    return {
      totalIngresos: Number(totalIngresos.toFixed(2)),
      totalGastos: Number(totalGastos.toFixed(2)),
      saldo: Number(saldo.toFixed(2))
    };
  }

  obtenerFilasFormateadas(lista = this.movimientos) {
    return lista.map((mov) => ({
      id: mov.id,
      tipo: mov.getTipo(),
      categoriaNombre: mov.categoria.nombre,
      descripcion: mov.descripcion,
      detalle: mov.getDetalle(),
      fecha: mov.fecha,
      monto: mov.monto
    }));
  }

  guardarEnStorage() {
    const payload = {
      correlativo: this.correlativo,
      movimientos: this.movimientos.map((m) => m.toJSON())
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  cargarDesdeStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      this.correlativo = parsed.correlativo || 1;

      const listaGuardada = Array.isArray(parsed.movimientos) ? parsed.movimientos : [];
      this.movimientos = listaGuardada.map((item) => {
        const cat = new Categoria(
          item.categoria?.id || "CAT-0",
          item.categoria?.nombre || "General",
          item.categoria?.tipo || item.tipo
        );

        if (item.tipo === "ingreso") {
          return new Ingreso({
            id: item.id,
            categoria: cat,
            monto: item.monto,
            descripcion: item.descripcion,
            fecha: item.fecha,
            fuente: item.fuente
          });
        }

        return new Gasto({
          id: item.id,
          categoria: cat,
          monto: item.monto,
          descripcion: item.descripcion,
          fecha: item.fecha,
          medioPago: item.medioPago
        });
      });
    } catch (error) {
      console.error("Error al recuperar datos de localStorage:", error);
      this.movimientos = [];
    }
  }
}