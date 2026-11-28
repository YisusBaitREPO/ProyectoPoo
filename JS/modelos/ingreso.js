import { Movimiento } from "./movimiento.js";

export class Ingreso extends Movimiento {
  constructor({ id, categoria, monto, descripcion, fecha, fuente = "Ingreso general" }) {
    super({ id, categoria, monto, descripcion, fecha });
    this.fuente = fuente.trim() || "Ingreso general";
  }

  // Polimorfismo: sobrescribe métodos de Movimiento
  getTipo() {
    return "ingreso";
  }

  getImpactoSaldo() {
    return this.monto;
  }

  getDetalle() {
    return `Fuente: ${this.fuente}`;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      fuente: this.fuente
    };
  }
}