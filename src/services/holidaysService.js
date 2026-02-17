import apiClient from '../lib/apiClient';
import debugLogger from '../utils/debugLogger';

/**
 * holidaysService.js
 * Servicio de dominio para consulta de feriados.
 * Sigue el principio de Agnosticismo de Dependencias.
 */

const BASE_URL = 'https://date.nager.at/api/v3';

const holidaysService = {
    /**
     * Obtiene los feriados públicos para un año y país específicos.
     * @param {number} year - Año de consulta (ej: 2026)
     * @param {string} countryCode - Código ISO del país (ej: 'PE' para Perú)
     * @returns {Promise<Array>} - Lista de feriados
     */
    getPublicHolidays: async (year, countryCode = 'PE') => {
        const url = `${BASE_URL}/PublicHolidays/${year}/${countryCode}`;

        try {
            const data = await apiClient(url);

            debugLogger.log('API', `Feriados obtenidos para ${countryCode} en ${year}`, {
                count: data.length,
                firstHoliday: data[0]?.localName
            });

            return data;
        } catch (error) {
            // Propagamos el error para que la capa de UI decida cómo informarlo
            throw error;
        }
    }
};

export default holidaysService;
