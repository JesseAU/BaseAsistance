import React from 'react';
import debugLogger from '../../utils/debugLogger';

/**
 * ErrorBoundary.jsx
 * Captura errores en tiempo de renderizado de componentes hijos.
 * Sigue el principio de Manejo de Errores Global.
 */
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        // Actualiza el estado para que el siguiente renderizado muestre la UI de repuesto.
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // Loguear el error usando nuestra utilidad de infraestructura
        debugLogger.error('RUNTIME', 'React Error Boundary capturó un fallo', {
            error: error.toString(),
            componentStack: errorInfo.componentStack
        });
    }

    render() {
        if (this.state.hasError) {
            // UI de repuesto (Fallback)
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                    <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-red-100">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Algo salió mal</h2>
                        <p className="text-gray-600 mb-6">
                            La aplicación encontró un error inesperado pero no te preocupes, tus datos están a salvo.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                        >
                            Recargar aplicación
                        </button>
                        <p className="mt-4 text-xs text-gray-400 font-mono">
                            ID del error: {this.state.error?.name || 'Unknown'}
                        </p>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
