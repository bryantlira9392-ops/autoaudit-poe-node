import { Vehiculo } from './Vehiculo.js';

export class AutoSedan extends Vehiculo {
    get tipo() {
        return 'SEDAN';
    }

    calcularDepreciacion() {
        // Los sedanes conservan mejor valor por bajo costo de mantenimiento urbano
        const tasaAnual = 0.065;
        const penalizacionKm = this.kilometraje > 120000 ? 0.92 : 1;
        return Math.round(this.precio * Math.pow(1 - tasaAnual, this.antiguedad) * penalizacionKm);
    }
}
