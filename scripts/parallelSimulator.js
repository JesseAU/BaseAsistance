/**
 * parallelSimulator.js
 * Ejercicio Sombra - Sprint 1: Coordinación lógica e integración paralela.
 * 
 * Este script simula la carga de datos de una aplicación (Auth, Datos, Feriados)
 * ejecutándolas de forma asíncrona y paralela para maximizar la eficiencia.
 */

// --- 1. Funciones Asíncronas Independientes ---

/**
 * Simula la verificación de autenticación del usuario.
 */
async function simulateAuthCheck() {
    const delay = Math.floor(Math.random() * 1000) + 500; // 500-1500ms
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Probabilidad de fallo del 10%
            if (Math.random() < 0.1) {
                reject(new Error("Auth Error: Sesión expirada"));
            } else {
                console.log(`[AUTH] Verificado en ${delay}ms`);
                resolve({ userId: 1, name: "Zaid" });
            }
        }, delay);
    });
}

/**
 * Simula la obtención de datos de jornadas desde el backend.
 */
async function simulateDataFetch() {
    const delay = Math.floor(Math.random() * 1000) + 500;
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() < 0.1) {
                reject(new Error("Fetch Error: No se pudo conectar a la DB"));
            } else {
                console.log(`[DATA] Jornadas cargadas en ${delay}ms`);
                resolve([{ id: 101, duration: 8 }, { id: 102, duration: 7.5 }]);
            }
        }, delay);
    });
}

/**
 * Simula la validación de feriados mediante una API externa.
 */
async function simulateHolidayValidation() {
    const delay = Math.floor(Math.random() * 1000) + 500;
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() < 0.1) {
                reject(new Error("API Error: Nager.Date no responde"));
            } else {
                console.log(`[API] Feriados sincronizados en ${delay}ms`);
                resolve(["2026-05-01", "2026-07-28"]);
            }
        }, delay);
    });
}

// --- 2. Función Principal de Ejecución Paralela ---

async function runParallelSimulation() {
    console.log("=== Iniciando Simulación de Carga Paralela (Sprint 1) ===\n");
    const startTime = Date.now();

    try {
        /**
         * PARALELISMO: Promise.all ejecuta todas las promesas al mismo tiempo.
         * El tiempo total de ejecución será el de la tarea más lenta, 
         * no la suma de todas las tareas.
         */
        const [user, data, holidays] = await Promise.all([
            simulateAuthCheck(),
            simulateDataFetch(),
            simulateHolidayValidation()
        ]);

        /**
         * INTEGRACIÓN: Una vez que todas las promesas se resuelven satisfactoriamente,
         * integramos los resultados en un único estado de aplicación.
         */
        const appState = {
            status: "READY",
            user,
            dataCount: data.length,
            holidaysFound: holidays.length,
            syncTime: `${Date.now() - startTime}ms`
        };

        console.log("\n[SUCCESS] Datos integrados con éxito:");
        console.table(appState);

    } catch (error) {
        /**
         * MANEJO DE ERRORES: Promise.all falla si CUALQUIERA de las promesas falla.
         * Aquí capturamos el primer error ocurrido y evitamos que el script se rompa.
         */
        console.error(`\n[FATAL ERROR] Simulación abortada: ${error.message}`);

        // En una app real, aquí dispararíamos un showNotification(error, 'error')
    } finally {
        console.log(`\n=== Proceso finalizado en ${Date.now() - startTime}ms ===`);
    }
}

// Ejecutar el simulador
runParallelSimulation();
