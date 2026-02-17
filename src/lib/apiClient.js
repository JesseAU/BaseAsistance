import debugLogger from '../utils/debugLogger';

/**
 * apiClient.js
 * Capa de red agnóstica para el proyecto.
 * Implementa fetch con timeout y manejo centralizado de excepciones.
 */

const DEFAULT_TIMEOUT = 8000; // 8 segundos

/**
 * Realiza una petición fetch con tiempo de espera máximo.
 * @param {string} url - URL del recurso.
 * @param {Object} options - Opciones de fetch (method, headers, body, etc).
 * @returns {Promise<any>} - JSON parseado de la respuesta.
 * @throws {Error} - Lanza error si la respuesta no es OK, hay timeout o error de red.
 */
async function apiClient(url, options = {}) {
    const { timeout = DEFAULT_TIMEOUT, ...fetchOptions } = options;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...fetchOptions,
            signal: controller.signal,
        });

        clearTimeout(id);

        // Si la respuesta no es 2xx, lanzamos excepción
        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const errorMessage = errorBody.message || `Error HTTP: ${response.status}`;

            debugLogger.error('API', `Fallo en petición: ${url}`, {
                status: response.status,
                message: errorMessage
            });

            const error = new Error(errorMessage);
            error.status = response.status;
            throw error;
        }

        // Devolver siempre JSON intentando manejar errores de parseo
        return await response.json().catch(() => {
            throw new Error('La respuesta del servidor no tiene un formato JSON válido.');
        });

    } catch (error) {
        clearTimeout(id);

        if (error.name === 'AbortError') {
            debugLogger.error('API', `TIEMPO AGOTADO (Timeout) en: ${url}`);
            throw new Error('La petición tardó demasiado tiempo. Inténtalo de nuevo.');
        }

        if (!(error.status)) {
            // Errores de red (nativos de fetch)
            debugLogger.error('API', `Fallo de red en: ${url}`, error.message);
        }

        throw error;
    }
}

export default apiClient;
