export class Vehiculo {
    static totalInstancias = 0;

    #id;
    #marca;
    #modelo;
    #anio;
    #precio;
    #kilometraje;

    constructor({ id, marca, modelo, anio, precio, kilometraje }) {
        if (new.target === Vehiculo) {
            throw new Error('Vehiculo es una clase base abstracta; instancia una subclase.');
        }
        this.#id = id || `VEH-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        this.#marca = marca;
        this.#modelo = modelo;
        this.#anio = Number(anio);
        this.#precio = Number(precio);
        this.#kilometraje = Number(kilometraje);
        Vehiculo.totalInstancias++;
    }

    get id() { return this.#id; }
    get marca() { return this.#marca; }
    get modelo() { return this.#modelo; }
    get anio() { return this.#anio; }
    get precio() { return this.#precio; }
    get kilometraje() { return this.#kilometraje; }

    get antiguedad() {
        return Math.max(0, new Date().getFullYear() - this.#anio);
    }

    get tipo() {
        return 'GENERICO';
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
            oferta_estado: this.evaluarOferta(this.calcularDepreciacion())
        };
    }
}
