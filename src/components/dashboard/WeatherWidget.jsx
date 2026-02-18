import React, { useState, useEffect } from 'react';
import { weatherService } from '../../services/weatherService';
import './WeatherWidget.css';
import { CloudRain, Sun, Cloud, Wind, Droplets } from 'lucide-react';

const WeatherWidget = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Default city could be configurable or dynamic based on user location later
                const data = await weatherService.getWeather('Buenos Aires,AR');
                setWeather(data);
                setError(null);
            } catch (err) {
                setError('No se pudo cargar el clima');
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, []);

    if (loading) return <div className="weather-widget skeleton"></div>;
    if (error) return <div className="weather-widget error">{error}</div>;
    if (!weather) return null;

    return (
        <div className="weather-widget">
            <div className="weather-header">
                <h3>{weather.city}, {weather.country}</h3>
                <span className="weather-condition">{weather.condition}</span>
            </div>
            
            <div className="weather-main">
                <img 
                    src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} 
                    alt={weather.condition} 
                    className="weather-icon"
                />
                <div className="weather-temp">
                    {weather.temp}°
                    <span className="feels-like">Térmica {weather.feelsLike}°</span>
                </div>
            </div>

            <div className="weather-details">
                <div className="detail-item">
                    <Droplets size={16} />
                    <span>{weather.humidity}%</span>
                </div>
                <div className="detail-item">
                    <Wind size={16} />
                    <span>{weather.windSpeed} m/s</span>
                </div>
            </div>
        </div>
    );
};

export default WeatherWidget;
