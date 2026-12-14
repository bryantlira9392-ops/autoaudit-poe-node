import { parentPort, workerData } from 'worker_threads';

// Simulación de cálculo intensivo de auditoría mecánica y financiera en hilo separado
function ejecutarAuditoriaPesada(vehiculo) {
    const anioActual = new Date().getFullYear();
    const antiguedad = Math.max(0, anioActual - vehiculo.anio);

    // Cálculo de puntaje de riesgo (0 a 100)
    let riesgo = 0;
    riesgo += Math.min(40, antiguedad * 4);
    riesgo += Math.min(45, (vehiculo.kilometraje / 150000) * 45);

    if (vehiculo.tipo === 'DEPORTIVO') riesgo += 10;
    if (vehiculo.oferta_estado === 'OFERTA_ASEQUIBLE' && vehiculo.kilometraje > 90000) {
        riesgo += 12; // Posible vicio oculto por precio sospechosamente bajo
    }

    riesgo = Math.min(100, Math.round(riesgo));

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
