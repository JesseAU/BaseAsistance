/**
 * debugLogger.js
 * Utilidad desacoplada para trazabilidad del sistema.
 * Sigue la regla de Separación de Responsabilidades (SoC).
 */

const IS_DEV = import.meta.env.DEV;

const debugLogger = {
  /**
   * Log estructurado para cambios de estado o acciones.
   * @param {string} category - Categoría del log (ej: 'AUTH', 'JORNADA', 'API')
   * @param {string} action - Acción realizada
   * @param {any} data - Datos asociados
   */
  log: (category, action, data = null) => {
    if (!IS_DEV) return;

    const timestamp = new Date().toLocaleTimeString();
    console.group(`%c[${timestamp}] [${category}] ${action}`, 'color: #3b82f6; font-weight: bold;');
    if (data) console.log('Payload:', data);
    console.groupEnd();
  },

  /**
   * Log de error trazable.
   */
  error: (category, message, error = null) => {
    const timestamp = new Date().toLocaleTimeString();
    console.error(`%c[${timestamp}] [${category}] ERROR: ${message}`, 'color: #ef4444; font-weight: bold;', error);
  },

  /**
   * Log de advertencia.
   */
  warn: (category, message) => {
    if (!IS_DEV) return;
    const timestamp = new Date().toLocaleTimeString();
    console.warn(`%c[${timestamp}] [${category}] WARN: ${message}`, 'color: #f59e0b; font-weight: bold;');
  }
};

export default debugLogger;
