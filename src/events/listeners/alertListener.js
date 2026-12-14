import appEmitter from '../AppEventEmitter.js';
import { EVENTS, UMBRALES } from '../../config/constants.js';

export function registrarAlertListener() {
    appEmitter.on(EVENTS.WORKER_DONE, (resultado) => {
        if (resultado.riesgo_score >= UMBRALES.RIESGO_MAXIMO || resultado.kilometraje >= UMBRALES.KM_ALTO) {
            const alerta = {
                nivel: 'CRITICO',
                vehiculoId: resultado.id,
                mensaje: `Riesgo elevado (${resultado.riesgo_score}/100) o kilometraje excesivo (${resultado.kilometraje} km).`,
                diagnostico: resultado.diagnostico,
                timestamp: new Date().toISOString()
            };
            console.warn(`[ALERTA CRÍTICA] ${alerta.mensaje}`);
            appEmitter.emit(EVENTS.CRITICAL_ALERT, alerta);
        }
    });
}
