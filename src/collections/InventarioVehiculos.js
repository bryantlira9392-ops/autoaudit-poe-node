import appEmitter from '../events/AppEventEmitter.js';
import { EVENTS } from '../config/constants.js';

export class InventarioVehiculos {
    #items = new Map();

    agregar(vehiculo) {
        this.#items.set(vehiculo.id, vehiculo);
    }

    obtener(id) {
        return this.#items.get(id);
    }

    eliminar(id) {
        const vehiculo = this.#items.get(id);
        if (vehiculo) {
            this.#items.delete(id);
            appEmitter.emit(EVENTS.OBJECT_CLEANUP, {
                id,
                marca: vehiculo.marca,
                modelo: vehiculo.modelo,
                timestamp: new Date().toISOString()
            });
            return true;
        }
        return false;
    }

    get total() {
        return this.#items.size;
    }

    toArray() {
        return Array.from(this.#items.values()).map(v => v.toJSON());
    }

    // Implementación nativa de iterador para soportar bucles for...of
    *[Symbol.iterator]() {
        for (const vehiculo of this.#items.values()) {
            yield vehiculo;
        }
    }
}
