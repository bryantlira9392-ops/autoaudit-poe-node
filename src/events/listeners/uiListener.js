import appEmitter from '../AppEventEmitter.js';
import { EVENTS } from '../../config/constants.js';

const clientesSSE = new Set();

export function agregarClienteSSE(res) {
    clientesSSE.add(res);
    res.on('close', () => clientesSSE.delete(res));
}

function difundir(tipoEvento, datos) {
    const mensaje = `event: ${tipoEvento}\ndata: ${JSON.stringify(datos)}\n\n`;
    for (const cliente of clientesSSE) {
        cliente.write(mensaje);
    }
}

export function registrarUiListener() {
    appEmitter.on(EVENTS.UI_UPDATE, (datos) => difundir('inventario_actualizado', datos));
    appEmitter.on(EVENTS.CRITICAL_ALERT, (alerta) => difundir('alerta_critica', alerta));
    appEmitter.on(EVENTS.SYSTEM_HEARTBEAT, (estado) => difundir('heartbeat', estado));
    appEmitter.on(EVENTS.EVENT_LOG, (log) => difundir('consola_evento', log));
}
