import { parentPort, workerData } from 'worker_threads';

function ejecutarAuditoriaPesada(vehiculo) {
    const anioActual = new Date().getFullYear();
    const antiguedad = Math.max(0, anioActual - vehiculo.anio);

    let riesgo = 0;
    riesgo += Math.min(40, antiguedad * 4);
    riesgo += Math.min(45, (vehiculo.kilometraje / 150000) * 45);

    if (vehiculo.tipo === 'DEPORTIVO') riesgo += 10;
    if (vehiculo.tipo === 'ELECTRICO' && antiguedad >= 6) {
        riesgo += 14; // Riesgo de reemplazo de celdas de batería
    }
    if (vehiculo.tipo === 'PICKUP') {
        riesgo -= 6; // Chasis reforzado de trabajo pesado
    }
    if (vehiculo.oferta_estado === 'OFERTA_ASEQUIBLE' && vehiculo.kilometraje > 90000) {
        riesgo += 12;
    }

    riesgo = Math.max(0, Math.min(100, Math.round(riesgo)));

    let diagnostico = 'APROBADO PARA COMPRA-VENTA: Estado mecánico y financiero óptimo.';
    if (riesgo >= 70) {
        diagnostico = 'ALTO RIESGO: Requiere peritaje mecánico profundo antes de cerrar trato.';
    } else if (riesgo >= 45) {
        diagnostico = 'RIESGO MODERADO: Considerar margen para mantenimiento preventivo.';
    }

    return {
        ...vehiculo,
        riesgo_score: riesgo,
        diagnostico
    };
}

const resultado = ejecutarAuditoriaPesada(workerData);
parentPort.postMessage(resultado);
