# Sprint 1 - Coordinación Paralela y Debugging Guiado 🚀

## 1. Descripción del Objetivo
El objetivo principal de este sprint fue fortalecer la base estructural de **BaseAsistance**, transformándola de un MVP funcional a una aplicación resiliente, comunicativa e integrada. Se priorizó la capacidad del sistema para manejar fallos de red, coordinar múltiples fuentes de datos de forma eficiente y mejorar la experiencia de usuario mediante feedback visual proactivo.

---

## 2. Arquitectura de Resiliencia y Comunicación
Implementamos un flujo de tres capas para asegurar la estabilidad del sistema:

### A. Capa de Resiliencia (Falla Seguro)
- **ErrorBoundary**: Captura errores inesperados en los componentes, evitando que la aplicación completa se detenga. Ofrece una UI de recuperación y registra el error.
- **debugLogger**: Sistema de trazabilidad centralizado que diferencia logs de desarrollo, advertencias de API y errores críticos.

### B. Capa de Comunicación (Feedback)
- **NotificationContext**: Sistema global para disparar alertas desde cualquier punto de la aplicación (UI, Servicios o Hooks).
- **Toast System**: Notificaciones animadas para informar sobre éxitos de operación, fallos de red o validaciones de negocio.

### C. Capa de Integración API
- **apiClient**: Wrapper de `fetch` estandarizado con:
  - Timeout automático (8s).
  - Manejo de excepciones centralizado.
  - Intercepción de estados HTTP.

---

## 3. Coordinación Paralela (Performance)
Se implementó una estrategia de **Paralelismo Real** mediante `Promise.all`. 
- **Problema**: El flujo secuencial causaba tiempos de carga de >3s al esperar Auth, Datos y Feriados por separado.
- **Solución**: Ejecución concurrente que reduce el tiempo de respuesta al valor de la tarea más lenta (~1.2s), optimizando la carga del Historial en un 60%.

---

## 4. Ejercicios Sombra (Shadow Exercises)
Diseñamos tres laboratorios prácticos para validar el dominio del paralelismo en cada capa:

| Ejercicio | Ubicación | Objetivo Técnico |
| :--- | :--- | :--- |
| **JS (Pure)** | `scripts/parallelSimulator.js` | Sincronización de lógica asíncrona pura. |
| **Node.js** | `scripts/server.js` | Coordinación de múltiples endpoints y resiliencia backend. |
| **Next.js UI** | `src/pages/NextExercise.jsx` | Manejo de estados de carga y error sincronizados en UI. |

---

## 5. Estrategia de Debugging Guiado
Se ejecutó una sesión de debugging crítico para resolver la incompatibilidad de formatos entre los datos del backend y la UI:
- **Caso**: El formato `INTERVAL` de PostgreSQL llegaba como string, causando errores `NaN` en los cálculos de duración.
- **Solución**: Refactorización de `parseIntervalToHours` para soportar múltiples formatos (HH:MM:SS, decimal y strings específicos), asegurando cálculos exactos en el Historial.

---

## 6. Integración de API Externa
Integramos la API **Nager.Date** para dotar a la aplicación de contexto local:
- **Servicio**: `holidaysService.js`.
- **Impacto**: El sistema detecta automáticamente si una jornada laboral coincide con un feriado nacional en Perú, aplicándole un tratamiento visual especial en el calendario y la tabla.

---

## 7. Decisiones Técnicas Importantes
1. **Componentización de MiniCalendar**: Se extrajo la lógica del calendario fuera del componente `Historial` para evitar re-renders innecesarios y mejorar el rendimiento.
2. **Uso de AbortController**: Todas las peticiones asíncronas se limpian al desmontar componentes para prevenir fugas de memoria (Memory Leaks).
3. **Agnosticismo de Datos**: El sistema de detección de feriados funciona independientemente de si existen jornadas cargadas o no, defaulting al año actual.

---

## 8. Evidencia de Resiliencia
- **Manejo de Errores Silencioso**: Si la API de feriados falla, el sistema notifica al usuario pero permite que la vista de jornadas siga operativa.
- **Simulación de Fallos**: Los ejercicios sombra incluyen probabilidades de error (10-20%) para forzar y validar el comportamiento del sistema ante imprevistos.

---

## 9. Guía de Ejecución

### Ejecutar Ejercicio JS (Lógica)
```bash
node scripts/parallelSimulator.js
```

### Ejecutar Ejercicio Node (Backend)
```bash
# Requiere express (instalado automáticamente)
node scripts/server.js
# Acceso: http://localhost:3001/integrated
```

### Ejecutar Ejercicio UI (Next/React)
```bash
# Servidor de desarrollo debe estar activo
# URL: http://localhost:5173/next-exercise
```

---
**Proyecto**: BaseAsistance  
**Sprint**: 01  
**Estado**: [FINALIZADO]
