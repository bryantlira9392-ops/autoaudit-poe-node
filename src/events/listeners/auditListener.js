import appEmitter from '../AppEventEmitter.js';
import { EVENTS } from '../../config/constants.js';
import { guardarBitacora } from '../../utils/serializer.js';

export function registrarAuditListener() {
    appEmitter.on(EVENTS.CRUD_CHANGE, async (payload) => {
        const registro = {
            timestamp: new Date().toISOString(),
            accion: payload.accion,
            vehiculoId: payload.vehiculo?.id || payload.id,
            detalle: payload.vehiculo || { id: payload.id }
        };
        await guardarBitacora(registro);
        appEmitter.emit(EVENTS.EVENT_LOG, {
            tipo: 'CRUD',
            mensaje: `Operación ${registro.accion} ejecutada sobre ${registro.vehiculoId}`,
            timestamp: registro.timestamp
        });
    });

    appEmitter.on(EVENTS.SALE_COMPLETED, async (venta) => {
        const registro = {
            timestamp: new Date().toISOString(),
            accion: 'VENTA_COMPLETADA',
            vehiculoId: venta.id,
            detalle: venta
        };
        await guardarBitacora(registro);
        appEmitter.emit(EVENTS.EVENT_LOG, {
            tipo: 'VENTA',
            mensaje: `Vendido ${venta.marca} ${venta.modelo} a ${venta.comprador} por $${Number(venta.precio_venta_final).toLocaleString()} (Utilidad: $${Number(venta.ganancia).toLocaleString()})`,
            timestamp: registro.timestamp
        });
    });

    appEmitter.on(EVENTS.OBJECT_CLEANUP, async (payload) => {
        await guardarBitacora({
            timestamp: payload.timestamp,
            accion: 'DESTRUCCION_MEMORIA',
            vehiculoId: payload.id,
            detalle: payload
        });
        appEmitter.emit(EVENTS.EVENT_LOG, {
            tipo: 'CLEANUP',
            mensaje: `Objeto ${payload.id} (${payload.marca} ${payload.modelo}) liberado de memoria`,
            timestamp: payload.timestamp
        });
    });
}
