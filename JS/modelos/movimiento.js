export class Movimiento {
  #monto;
  #descripcion;

  constructor({ id, categoria, monto, descripcion, fecha }) {
    this.id = id;
    this.categoria = categoria; // Instancia de Categoria
    this.monto = monto;
    this.descripcion = descripcion;
    this.fecha = fecha || new Date().toLocaleDateString("es-PE");
  }

  get monto() {
    return this.#monto;
  }

  set monto(valor) {
    const numero = Number(valor);
    if (Number.isNaN(numero) || numero <= 0) {
      throw new Error("El monto debe ser un número mayor a 0.");
    }
    this.#monto = Number(numero.toFixed(2));
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(texto) {
    if (!texto || !texto.trim()) {
      throw new Error("La descripción no puede estar vacía.");
    }
    this.#descripcion = texto.trim();
  }

  // Método pensado para sobrescribirse en las clases hijas (polimorfismo)
  getTipo() {
    return "movimiento";
  }

  // Aporta al saldo: positivo si suma, negativo si resta
  getImpactoSaldo() {
    return 0;
  }

  getDetalle() {
    return "-";
  }

  toJSON() {
    return {
      id: this.id,
      tipo: this.getTipo(),
      categoria: this.categoria.toJSON ? this.categoria.toJSON() : this.categoria,
      monto: this.#monto,
      descripcion: this.#descripcion,
      fecha: this.fecha
    };
  }
}