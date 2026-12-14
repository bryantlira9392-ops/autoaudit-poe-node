import { Vehiculo } from './Vehiculo.js';

export class AutoElectrico extends Vehiculo {
    get tipo() {
        return 'ELECTRICO';
    }

    calcularDepreciacion() {
        // En autos eléctricos la antigüedad pesa más por degradación de batería de litio
        const tasaAnual = 0.095;
        const penalizacionKm = this.kilometraje > 90000 ? 0.85 : 1;
        return Math.round(this.precio * Math.pow(1 - tasaAnual, this.antiguedad) * penalizacionKm);
    }
}
