import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './config/database.js';
import appEmitter from './events/AppEventEmitter.js';
import { registrarAuditListener } from './events/listeners/auditListener.js';
import { registrarAlertListener } from './events/listeners/alertListener.js';
import { registrarUiListener, agregarClienteSSE } from './events/listeners/uiListener.js';
import vehiculoService from './services/VehiculoService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

registrarAuditListener();
registrarAlertListener();
registrarUiListener();

app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    agregarClienteSSE(res);
});

app.get('/api/vehiculos', async (_req, res) => {
    const lista = await db.all('SELECT * FROM vehiculos');
    res.json(lista);
});

app.post('/api/vehiculos', async (req, res) => {
    try {
        const creado = await vehiculoService.registrar(req.body);
        res.status(201).json(creado);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/vehiculos/:id', async (req, res) => {
    try {
        const actualizado = await vehiculoService.actualizarPrecio(req.params.id, req.body.precio);
        res.json(actualizado);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/vehiculos/:id/vender', async (req, res) => {
    try {
        const vendido = await vehiculoService.cerrarVenta(
            req.params.id,
            req.body.comprador,
            req.body.precioCierre
        );
        res.json(vendido);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/vehiculos/:id', async (req, res) => {
    try {
        await vehiculoService.eliminar(req.params.id);
        res.json({ ok: true });
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
});

async function iniciar() {
    await db.init();
    await vehiculoService.cargarDesdeDB();
    appEmitter.iniciarHeartbeat(15000);

    app.listen(PORT, () => {
        console.log(`Servidor AutoAudit POE activo en http://localhost:${PORT}`);
    });
}

iniciar();
