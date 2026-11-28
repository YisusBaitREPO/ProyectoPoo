 export class Categoria {
  constructor(id, nombre, tipo) {
    if (!nombre || !nombre.trim()) {
      throw new Error("El nombre de la categoría es obligatorio.");
    }
    this.id = id;
    this.nombre = nombre.trim();
    this.tipo = tipo; // "ingreso" o "gasto"
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      tipo: this.tipo
    };
  }
}