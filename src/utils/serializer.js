import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logsDir = path.join(__dirname, '../../logs');

export async function guardarBitacora(registro) {
    const jsonPath = path.join(logsDir, 'auditoria.json');
    const xmlPath = path.join(logsDir, 'auditoria.xml');

    // 1. Guardar / Actualizar JSON
    let historial = [];
    try {
        const contenido = await fs.readFile(jsonPath, 'utf-8');
        historial = JSON.parse(contenido);
    } catch {
        historial = [];
    }
    historial.push(registro);
    await fs.writeFile(jsonPath, JSON.stringify(historial, null, 2), 'utf-8');

    // 2. Generar XML estructurado
    const xmlItems = historial.map(item => `
  <evento>
    <timestamp>${item.timestamp}</timestamp>
    <accion>${item.accion}</accion>
    <vehiculoId>${item.vehiculoId}</vehiculoId>
    <detalle>${escaparXml(JSON.stringify(item.detalle))}</detalle>
  </evento>`).join('');

    const xmlDoc = `<?xml version="1.0" encoding="UTF-8"?>\n<auditoria>${xmlItems}\n</auditoria>`;
    await fs.writeFile(xmlPath, xmlDoc, 'utf-8');
}

function escaparXml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
