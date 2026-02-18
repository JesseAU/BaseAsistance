const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

/**
 * Service for fetching weather data from OpenWeatherMap.
 * Follows the Separation of Concerns principle.
 */
export const weatherService = {
  /**
   * Fetches current weather for a city.
   * @param {string} city - Name of the city (e.g., 'London,uk')
   * @param {string} lang - Language code (default: 'es')
   * @returns {Promise<Object>} Formatted weather data
   */
  async getWeather(city = 'Buenos Aires', lang = 'es') {
    if (!API_KEY) {
      console.warn('WeatherService: API Key is missing. Please set VITE_OPENWEATHER_API_KEY in .env');
      throw new Error('API Key faltante');
    }

    try {
      const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&lang=${lang}&appid=${API_KEY}`;
      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 404) throw new Error('Ciudad no encontrada');
        if (response.status === 401) throw new Error('API Key inválida');
        throw new Error('Error al obtener el clima');
      }

      const data = await response.json();
      return this._transformData(data);
    } catch (error) {
      console.error('WeatherService Error:', error);
      throw error;
    }
  },

  /**
   * Transforms raw API response into a clean domain object.
   * @private
   */
  _transformData(data) {
    return {
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      condition: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      city: data.name,
      country: data.sys.country,
    };
  }
};
