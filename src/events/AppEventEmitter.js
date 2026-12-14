import { EventEmitter } from 'events';
import { EVENTS } from '../config/constants.js';

class AppEventEmitter extends EventEmitter {
    #heartbeatTimer = null;

    iniciarHeartbeat(intervaloMs = 15000) {
        if (this.#heartbeatTimer) return;
        this.#heartbeatTimer = setInterval(() => {
            this.emit(EVENTS.SYSTEM_HEARTBEAT, {
                timestamp: new Date().toISOString(),
                memoriaMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
            });
        }, intervaloMs);
    }

    detenerHeartbeat() {
        if (this.#heartbeatTimer) {
            clearInterval(this.#heartbeatTimer);
            this.#heartbeatTimer = null;
        }
    }
}

export default new AppEventEmitter();
