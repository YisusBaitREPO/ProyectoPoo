import { Movimiento } from "./movimiento.js";

export class Gasto extends Movimiento {
  constructor({ id, categoria, monto, descripcion, fecha, medioPago = "Efectivo" }) {
    super({ id, categoria, monto, descripcion, fecha });
    this.medioPago = medioPago.trim() || "Efectivo";
  }

  // Polimorfismo: sobrescribe métodos de Movimiento
  getTipo() {
    return "gasto";
  }

  getImpactoSaldo() {
    return -this.monto;
  }

  getDetalle() {
    return `Pago: ${this.medioPago}`;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      medioPago: this.medioPago
    };
  }
}