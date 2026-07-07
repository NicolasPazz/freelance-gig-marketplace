export class Paquete {
  constructor(
    public readonly id: string,
    public nombre: string,
    public descripcion: string,
    public precio: number,
    public diasEntrega: number,
  ) {}
}
