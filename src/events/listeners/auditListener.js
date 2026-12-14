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
        console.log(`[AUDIT] ${registro.accion} -> Vehículo ${registro.vehiculoId}`);
        await guardarBitacora(registro);
    });

    appEmitter.on(EVENTS.OBJECT_CLEANUP, async (payload) => {
        await guardarBitacora({
            timestamp: payload.timestamp,
            accion: 'DESTRUCCION_MEMORIA',
            vehiculoId: payload.id,
            detalle: payload
        });
    });
}
