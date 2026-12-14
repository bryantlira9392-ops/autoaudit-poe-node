import { Vehiculo } from './Vehiculo.js';

export class AutoDeportivo extends Vehiculo {
    get tipo() {
        return 'DEPORTIVO';
    }

    calcularDepreciacion() {
        // Alta depreciación inicial y sensibilidad extrema al kilometraje
        const tasaAnual = 0.11;
        const penalizacionKm = this.kilometraje > 60000 ? 0.82 : 1;
        return Math.round(this.precio * Math.pow(1 - tasaAnual, this.antiguedad) * penalizacionKm);
    }
}
