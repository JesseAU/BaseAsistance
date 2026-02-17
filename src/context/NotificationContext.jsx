import React, { createContext, useContext, useState, useCallback } from 'react';
import debugLogger from '../utils/debugLogger';
import Toast from '../components/common/Toast';

const NotificationContext = createContext();

const MAX_NOTIFICATIONS = 3;
const DEFAULT_DURATION = 5000; // 5 segundos

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [timers, setTimers] = useState({});

    /**
     * Elimina una notificación por su ID y limpia su timer asociado.
     */
    const removeNotification = useCallback((id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        if (timers[id]) {
            clearTimeout(timers[id]);
            setTimers(prev => {
                const newTimers = { ...prev };
                delete newTimers[id];
                return newTimers;
            });
        }
    }, [timers]);

    /**
     * Añade una nueva notificación a la cola.
     */
    const showNotification = useCallback((message, type = 'info', duration = DEFAULT_DURATION) => {
        const id = Date.now();

        setNotifications((prev) => {
            const newNotifications = [...prev, { id, message, type, duration }];
            return newNotifications.slice(-MAX_NOTIFICATIONS);
        });

        debugLogger.log('NOTIFICATION', `Mostrando toast: ${type}`, { message });

        // Auto-dismiss con tracking de timer para limpieza
        if (duration > 0) {
            const timer = setTimeout(() => {
                removeNotification(id);
            }, duration);

            setTimers(prev => ({ ...prev, [id]: timer }));
        }
    }, [removeNotification]);

    return (
        <NotificationContext.Provider value={{ showNotification, removeNotification, notifications }}>
            {children}
            {/* Container para los Toasts */}
            <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
                {notifications.map((n) => (
                    <Toast key={n.id} {...n} onClose={() => removeNotification(n.id)} />
                ))}
            </div>
        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification debe usarse dentro de un NotificationProvider');
    }
    return context;
};
