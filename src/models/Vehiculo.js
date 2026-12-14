export class Vehiculo {
    static totalInstancias = 0;

    #id;
    #marca;
    #modelo;
    #anio;
    #precio;
    #kilometraje;
    #estado;
    #comprador;
    #precioVentaFinal;
    #ganancia;

    constructor({
        id, marca, modelo, anio, precio, kilometraje,
        estado = 'DISPONIBLE', comprador = null, precio_venta_final = null, ganancia = 0
    }) {
        if (new.target === Vehiculo) {
            throw new Error('Vehiculo es una clase base abstracta; instancia una subclase.');
        }
        this.#id = id || `VEH-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        this.#marca = marca;
        this.#modelo = modelo;
        this.#anio = Number(anio);
        this.#precio = Number(precio);
        this.#kilometraje = Number(kilometraje);
        this.#estado = estado;
        this.#comprador = comprador;
        this.#precioVentaFinal = precio_venta_final ? Number(precio_venta_final) : null;
        this.#ganancia = Number(ganancia || 0);
        Vehiculo.totalInstancias++;
    }

    get id() { return this.#id; }
    get marca() { return this.#marca; }
    get modelo() { return this.#modelo; }
    get anio() { return this.#anio; }
    get precio() { return this.#precio; }
    get kilometraje() { return this.#kilometraje; }
    get estado() { return this.#estado; }
    get comprador() { return this.#comprador; }
    get precioVentaFinal() { return this.#precioVentaFinal; }
    get ganancia() { return this.#ganancia; }

    get antiguedad() {
        return Math.max(0, new Date().getFullYear() - this.#anio);
    }

    get tipo() {
        return 'GENERICO';
    }

    vender(comprador, precioCierre) {
        if (this.#estado === 'VENDIDO') {
            throw new Error('Este vehículo ya fue vendido.');
        }
        const monto = Number(precioCierre);
        if (!comprador || isNaN(monto) || monto <= 0) {
            throw new Error('Datos de venta inválidos.');
        }
        this.#estado = 'VENDIDO';
        this.#comprador = comprador.trim();
        this.#precioVentaFinal = monto;
        // Utilidad neta considerando costo base de adquisición estimado (82% del precio lista)
        const costoBase = Math.round(this.#precio * 0.82);
        this.#ganancia = monto - costoBase;
    }

    calcularDepreciacion() {
        const tasaAnual = 0.08;
        const factor = Math.pow(1 - tasaAnual, this.antiguedad);
        return Math.round(this.#precio * factor);
    }

    evaluarOferta(valorMercadoEstimado) {
        const diferencia = valorMercadoEstimado - this.#precio;
        const porcentaje = (diferencia / valorMercadoEstimado) * 100;
        if (porcentaje >= 10) return 'OFERTA_ASEQUIBLE';
        if (porcentaje <= -15) return 'SOBREPRECIO';
        return 'PRECIO_JUSTO';
    }

    toJSON() {
        return {
            id: this.#id,
            tipo: this.tipo,
            marca: this.#marca,
            modelo: this.#modelo,
            anio: this.#anio,
            precio: this.#precio,
            kilometraje: this.#kilometraje,
            valorMercado: this.calcularDepreciacion(),
            oferta_estado: this.evaluarOferta(this.calcularDepreciacion()),
            estado: this.#estado,
            comprador: this.#comprador,
            precio_venta_final: this.#precioVentaFinal,
            ganancia: this.#ganancia
        };
    }
}
