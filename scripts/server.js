import express from 'express';

/**
 * server.js
 * Ejercicio Sombra - Sprint 1: Coordinación Backend y Flujo Integrado.
 * 
 * Este servidor demuestra cómo un backend profesional maneja múltiples
 * peticiones asíncronas de forma paralela para optimizar la respuesta final.
 */

const app = express();
const PORT = 3001;

// --- Middlewares ---
app.use(express.json());

// --- Funciones de Simulación ---

const simulateTask = async (name, delayRange = [500, 1500]) => {
    const delay = Math.floor(Math.random() * (delayRange[1] - delayRange[0])) + delayRange[0];
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Probabilidad de fallo del 15%
            if (Math.random() < 0.15) {
                reject(new Error(`Fallo crítico en ${name}`));
            } else {
                resolve({
                    source: name,
                    status: "COMPLETED",
                    processedAt: new Date().toISOString(),
                    duration: `${delay}ms`
                });
            }
        }, delay);
    });
};

// --- Endpoints ---

/**
 * Tarea A: Simula la obtención de métricas de usuario.
 */
app.get('/taskA', async (req, res) => {
    try {
        const result = await simulateTask("Task A (Metrics)");
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Tarea B: Simula la obtención de logs de sistema.
 */
app.get('/taskB', async (req, res) => {
    try {
        const result = await simulateTask("Task B (Logs)");
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Endpoint INTEGRADO: Demuestra la coordinación paralela real.
 */
app.get('/integrated', async (req, res) => {
    console.log(`\n[BACKEND] Iniciando integración paralela a las ${new Date().toLocaleTimeString()}`);
    const start = Date.now();

    try {
        /**
         * PARALELISMO: Mientras taskA está esperando, taskB ya está corriendo.
         * En lugar de esperar A + B, esperamos MAX(A, B).
         */
        const results = await Promise.all([
            simulateTask("Task A (Metrics)", [500, 1000]),
            simulateTask("Task B (Logs)", [700, 1500])
        ]);

        // Consolidación de resultados
        res.json({
            success: true,
            totalTime: `${Date.now() - start}ms`,
            payload: {
                metrics: results[0],
                logs: results[1]
            }
        });

        console.log(`[SUCCESS] Integración completada en ${Date.now() - start}ms`);

    } catch (error) {
        /**
         * RESILIENCIA: Si una falla, el endpoint responde con error estructurado
         * sin que el proceso de Node.js muera.
         */
        console.error(`[FAILURE] Error en el flujo paralelo: ${error.message}`);
        res.status(503).json({
            success: false,
            message: "Error en la coordinación de servicios",
            details: error.message
        });
    }
});

// Inicio del servidor
app.listen(PORT, () => {
    console.log(`
🚀 Servidor de Simulación (Sprint 1) corriendo en: http://localhost:${PORT}
------------------------------------------------------------------
Endpoints disponibles:
- GET http://localhost:${PORT}/taskA      -> Tarea Simple A
- GET http://localhost:${PORT}/taskB      -> Tarea Simple B
- GET http://localhost:${PORT}/integrated -> Coordinación Paralela Real
------------------------------------------------------------------
    `);
});
