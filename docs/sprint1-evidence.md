# Evidencia Técnica: Sprint 1 – Coordinación Paralela y Debugging

Este documento constituye la evidencia formal del cumplimiento de los hitos técnicos del Sprint 1, enfocándose en la eficiencia operativa, la resiliencia del sistema y la orquestación mediante agentes.

---

## 1️⃣ Evidencia de Tareas Paralelas

En este Sprint, se implementó el patrón de **Ejecución Concurrente No Bloqueante** para optimizar el tiempo de carga de la aplicación.

### Análisis del Flujo Paralelo
Utilizamos la utilidad `Promise.all` para disparar múltiples tareas asíncronas de manera simultánea, de modo que el tiempo total de espera sea igual al de la tarea más lenta y no a la suma de todas ellas.

- **Tareas ejecutadas en paralelo:**
  1.  **Verificación de Autenticación (`simulateAuthCheck`)**: Valida la sesión de Supabase.
  2.  **Carga de Datos de Negocio (`simulateDataFetch`)**: Obtiene registros de la DB.
  3.  **Sincronización de Servicios Externos (`simulateHolidayValidation`)**: Consulta la API de Nager.Date.

- **Archivos involucrados:**
  - `scripts/parallelSimulator.js`: Laboratorio de pruebas de concurrencia.
  - `src/lib/apiClient.js`: Ejecución de peticiones fetch atómicas.
  - `src/services/holidaysService.js`: Consumo de la API externa.

- **Responsabilidad de los Agentes:**
  El flujo se dividió en agentes de **Infraestructura** (Network/Auth) y agentes de **Dominio** (Business Logic/Service Integration), permitiendo que cada uno operara sobre su propio wrapper sin generar colisiones de estado.

- **Prevención de conflictos (Merge Risks):**
  Se evitó el "Race Condition" mediante el uso de estados inmutables en los hooks de carga y la centralización de errores en el `Promise.all`, que actúa como barrera de sincronización.

---

## 2️⃣ Evidencia de Debugging Guiado

El sistema implementa una trazabilidad de errores que permite al desarrollador (u otro agente)diagnosticar fallos sin necesidad de depuración manual extensiva.

### Caso de Estudio: Error 404/500 en API externa
1.  **Simulación del Error:** Se induce un fallo en la URL de `holidaysService`.
2.  **Captura en `apiClient`:** El cliente detecta que `response.ok` es falso.
3.  **Registro en `debugLogger`:** Se dispara un log estructurado con el stack de error.

**Ejemplo de Log Estructurado en Consola (Simulado):**
```javascript
// [19:40:12] [API] ERROR: Fallo en petición: https://date.nager.at/api/v3/PublicHolidays/2026/XX
// Payload: {
//   status: 404,
//   message: "Not Found",
//   timestamp: "2026-02-18T19:40:12.450Z"
// }
```

4.  **Manejo en UI:** El error se propaga hasta el componente, que a través de `useNotification` dispara un aviso al usuario, mientras que el `ErrorBoundary` protege el resto del layout para que la app siga operativa.

---

## 3️⃣ Evidencia de Visual Feedback (Toast System)

Implementamos un sistema de mensajería desacoplado mediante un **Patrón de Observador** basado en Context API.

- **Mecanismo:** El `NotificationProvider` expone una función `showNotification(message, type)`.
- **Activación desde Servicios:** Los servicios (ej. `jornadasService`) invocan esta función al completar operaciones I/O.
- **Flujo de Éxito:** Si una jornada se registra correctamente, se dispara un `info` toast con visual suave (Azul/Verde).
- **Flujo de Error:** Si falla la red, se dispara un `error` toast (Rojo) con auto-dismiss de 5 segundos, garantizando que el usuario esté siempre informado de la salud del sistema.

---

## 4️⃣ Validación de Resiliencia (ErrorBoundary)

La aplicación utiliza **Límites de Error (Error Boundaries)** para evitar la "Pantalla Blanca de la Muerte" ante fallos no controlados.

- **Diferencia Técnica:**
  - **Error Síncrono:** Capturado directamente por el `render()` o `componentDidCatch` del `ErrorBoundary`.
  - **Error Asíncrono:** Capturado en la capa de servicios por `apiClient` y manejado vía Toasts para evitar interrumpir el renderizado.
- **Resultados:** Ante un fallo crítico en un widget específico del Dashboard, el `ErrorBoundary` renderiza una **UI de Fallback** (con opción de recarga) afectando únicamente a ese componente y manteniendo el resto de la aplicación funcional.

---

## 5️⃣ Resumen de Arquitectura Final - Sprint 1

```mermaid
graph TD
    A[UI Components] --> B[NotificationContext]
    A --> C[ErrorBoundary]
    B --> D[Toast System]
    A --> E[Service Layer]
    E --> F[apiClient Wrapper]
    F --> G[External APIS / Supabase]
    F --> H[debugLogger]
```
