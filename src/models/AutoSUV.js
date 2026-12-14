import { Vehiculo } from './Vehiculo.js';

export class AutoSUV extends Vehiculo {
    get tipo() {
        return 'SUV';
    }

    calcularDepreciacion() {
        // Mayor desgaste de suspensión y transmisión por peso
        const tasaAnual = 0.085;
        const penalizacionKm = this.kilometraje > 100000 ? 0.88 : 1;
        return Math.round(this.precio * Math.pow(1 - tasaAnual, this.antiguedad) * penalizacionKm);
    }
}
