import { Worker } from 'worker_threads';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../config/database.js';
import { EVENTS } from '../config/constants.js';
import appEmitter from '../events/AppEventEmitter.js';
import { InventarioVehiculos } from '../collections/InventarioVehiculos.js';
import { AutoSedan } from '../models/AutoSedan.js';
import { AutoSUV } from '../models/AutoSUV.js';
import { AutoDeportivo } from '../models/AutoDeportivo.js';
import { AutoElectrico } from '../models/AutoElectrico.js';
import { CamionetaPickup } from '../models/CamionetaPickup.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerPath = path.join(__dirname, '../workers/auditoriaWorker.js');

class VehiculoService {
    #inventario = new InventarioVehiculos();

    #instanciarModelo(datos) {
        switch (datos.tipo?.toUpperCase()) {
            case 'SUV':
                return new AutoSUV(datos);
            case 'DEPORTIVO':
                return new AutoDeportivo(datos);
            case 'ELECTRICO':
                return new AutoElectrico(datos);
            case 'PICKUP':
                return new CamionetaPickup(datos);
            default:
                return new AutoSedan(datos);
        }
    }

    async cargarDesdeDB() {
        const filas = await db.all('SELECT * FROM vehiculos');
        for (const fila of filas) {
            const modelo = this.#instanciarModelo(fila);
            this.#inventario.agregar(modelo);
        }
        return this.listar();
    }

    listar() {
        return this.#inventario.toArray();
    }

    async registrar(datos) {
        const vehiculo = this.#instanciarModelo(datos);
        const info = vehiculo.toJSON();

        await db.run(
            `INSERT INTO vehiculos (id, tipo, marca, modelo, anio, precio, kilometraje, oferta_estado, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [info.id, info.tipo, info.marca, info.modelo, info.anio, info.precio, info.kilometraje, info.oferta_estado, info.estado]
        );

        this.#inventario.agregar(vehiculo);

        appEmitter.emit(EVENTS.CRUD_CHANGE, { accion: 'CREATE', vehiculo: info });
        appEmitter.emit(EVENTS.UI_UPDATE, await db.all('SELECT * FROM vehiculos'));

        this.#ejecutarWorkerAuditoria(info);
        return info;
    }

    async cargarFlotaDemo() {
        const flota = [
            { tipo: 'SEDAN', marca: 'Nissan', modelo: 'Versa Advance', anio: 2022, precio: 248000, kilometraje: 38000 },
            { tipo: 'SUV', marca: 'Mazda', modelo: 'CX-5 Grand Touring', anio: 2021, precio: 389000, kilometraje: 52000 },
            { tipo: 'ELECTRICO', marca: 'Tesla', modelo: 'Model 3 RWD', anio: 2023, precio: 640000, kilometraje: 24000 },
            { tipo: 'PICKUP', marca: 'Toyota', modelo: 'Hilux Diesel 4x4', anio: 2020, precio: 455000, kilometraje: 88000 },
            { tipo: 'DEPORTIVO', marca: 'Ford', modelo: 'Mustang GT V8', anio: 2016, precio: 420000, kilometraje: 118000 },
            { tipo: 'ELECTRICO', marca: 'Nissan', modelo: 'Leaf SL', anio: 2017, precio: 215000, kilometraje: 112000 }
        ];

        for (const auto of flota) {
            await this.registrar(auto);
        }
    }

    async actualizarPrecio(id, nuevoPrecio) {
        const actual = this.#inventario.obtener(id);
        if (!actual) throw new Error('Vehículo no encontrado');
        if (actual.estado === 'VENDIDO') throw new Error('No se puede editar un auto ya vendido');

        const actualizado = this.#instanciarModelo({
            id: actual.id,
            tipo: actual.tipo,
            marca: actual.marca,
            modelo: actual.modelo,
            anio: actual.anio,
            precio: Number(nuevoPrecio),
            kilometraje: actual.kilometraje,
            estado: actual.estado
        });

        const info = actualizado.toJSON();

        await db.run(
            `UPDATE vehiculos SET precio = ?, oferta_estado = ? WHERE id = ?`,
            [info.precio, info.oferta_estado, id]
        );

        this.#inventario.agregar(actualizado);

        appEmitter.emit(EVENTS.CRUD_CHANGE, { accion: 'UPDATE', vehiculo: info });
        appEmitter.emit(EVENTS.UI_UPDATE, await db.all('SELECT * FROM vehiculos'));
        this.#ejecutarWorkerAuditoria(info);

        return info;
    }

    async cerrarVenta(id, comprador, precioCierre) {
        const vehiculo = this.#inventario.obtener(id);
        if (!vehiculo) throw new Error('Vehículo no encontrado');

        vehiculo.vender(comprador, precioCierre);
        const info = vehiculo.toJSON();

        await db.run(
            `UPDATE vehiculos SET estado = ?, comprador = ?, precio_venta_final = ?, ganancia = ? WHERE id = ?`,
            [info.estado, info.comprador, info.precio_venta_final, info.ganancia, id]
        );

        appEmitter.emit(EVENTS.SALE_COMPLETED, info);
        appEmitter.emit(EVENTS.UI_UPDATE, await db.all('SELECT * FROM vehiculos'));

        return info;
    }

    async eliminar(id) {
        const eliminado = this.#inventario.eliminar(id);
        if (!eliminado) throw new Error('Vehículo no encontrado');

        await db.run('DELETE FROM vehiculos WHERE id = ?', [id]);

        appEmitter.emit(EVENTS.CRUD_CHANGE, { accion: 'DELETE', id });
        appEmitter.emit(EVENTS.UI_UPDATE, await db.all('SELECT * FROM vehiculos'));
    }

    #ejecutarWorkerAuditoria(vehiculoInfo) {
        const worker = new Worker(workerPath, { workerData: vehiculoInfo });

        worker.on('message', async (resultado) => {
            await db.run(
                `UPDATE vehiculos SET riesgo_score = ?, diagnostico = ? WHERE id = ?`,
                [resultado.riesgo_score, resultado.diagnostico, resultado.id]
            );
            appEmitter.emit(EVENTS.EVENT_LOG, {
                tipo: 'WORKER',
                mensaje: `Auditoría terminada para ${resultado.id}: Riesgo ${resultado.riesgo_score}/100`,
                timestamp: new Date().toISOString()
            });
            appEmitter.emit(EVENTS.WORKER_DONE, resultado);
            appEmitter.emit(EVENTS.UI_UPDATE, await db.all('SELECT * FROM vehiculos'));
        });

        worker.on('error', (err) => console.error('[Worker Error]:', err));
    }
}

export default new VehiculoService();
