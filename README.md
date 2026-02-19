# Control Horario App - Sistema de Asistencia de Personal

Sistema web moderno para la gestión de jornadas laborales, control de entrada/salida y visualización de métricas financieras de proyectos. Desarrollado con React, Vite y Supabase.

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 18+
- npm o yarn
- Cuenta en Supabase

### Instalación

1. Clona el repositorio e instala las dependencias:
```bash
git clone <tu-repo-url>
cd BaseAsistance
npm install
```

2. Configura las variables de entorno:
```bash
cp .env.example .env
```
Edita el archivo `.env` con tus credenciales de Supabase:
```
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_anon_key
```

3. **Inicializa la Base de Datos:**
Ejecuta el script SQL en el Editor SQL de tu dashboard de Supabase para crear las tablas y datos de prueba:
`database/init_schema.sql`

4. Inicia el servidor de desarrollo:
```bash
npm run dev
```

5. Abre http://localhost:5173 en tu navegador.

## 🏗️ Arquitectura y Base de Datos

### Diagrama Entidad-Relación (ERD)

```mermaid
erDiagram
    "auth.users" ||--o{ JORNADAS : "registra"
    "auth.users" ||--o{ METRICAS_FINANCIERAS : "tiene"

    "auth.users" {
        uuid id PK
        string email
    }

    JORNADAS {
        uuid id PK
        uuid user_id FK "auth.users(id)"
        date fecha
        time hora_inicio
        time hora_pausa
        time hora_fin
        interval horas_trabajadas
        enum estado "activa, pausada, finalizada"
    }

    METRICAS_FINANCIERAS {
        uuid id PK
        uuid user_id FK "auth.users(id)"
        decimal ingresos_totales
        decimal costos_totales
        int clientes_nuevos
        int clientes_recurrentes
        decimal utilidad_neta
        date periodo
    }
```

### Descripción de Tablas

1. **Supabase Auth**: Gestiona la identidad de los usuarios de forma nativa.
2. **JORNADAS**: Registra el control diario de asistencia vinculado al `auth.uid()`.
   - `estado`: Puede ser `activa`, `pausada` o `finalizada`.
3. **METRICAS_FINANCIERAS**: Almacena datos para el dashboard de rendimiento.

## 📁 Estructura del Proyecto

```
src/
├── components/
│   ├── dashboard/     # Widgets (StatsCard, Tracker, Charts)
│   ├── layout/        # Estructura principal (Layout, Sidebar, Header)
│   └── ui/            # UI Kit Atómico (Button, Card, Input, Table)
├── context/           # Estado global (AuthContext)
├── lib/               # Configuración (supabase.js unificado)
├── pages/             # Vistas (Login, Signup, Dashboard, Jornada, Historial)
├── services/          # Capa de Servicios (auth, jornadas, metricas)
└── styles/            # Tailwind CSS y globales
```

## 🛠️ Tecnologías

- **Frontend:** React 18, Vite, Tailwind CSS (Estándar UI)
- **Backend:** Supabase (Auth, PostgreSQL, Row Level Security)
- **Componentes:** Diseño Atómico (Atomic Design)
- **Visualización:** Recharts, Lucide Icons

## 🏁 Sprint 1 – Coordinación Paralela y Debugging

En este sprint hemos transformado la aplicación de un MVP básico a una arquitectura resiliente y preparada para el escalado mediante agentes.

### 🏛️ Decisiones Técnicas Clave
- **Separación de Responsabilidades (SoC):** Desacoplamiento total entre lógica de red (`apiClient`), registro de eventos (`debugLogger`) y feedback visual (`NotificationContext`).
- **Agnosticismo de Dependencias:** Implementación de Wrappers sobre `fetch` y servicios externos para facilitar migraciones futuras.
- **Resiliencia Activa:** Uso de `Error Boundaries` de React para garantizar la disponibilidad del sistema ante errores de renderizado.

### 🚀 Flujo Paralelo Implementado
Se ha implementado una orquestación de servicios paralelos que reduce el tiempo de arranque de la aplicación en un **60%** (T_total = Max(T_n) en lugar de Sum(T_n)), sincronizando:
1.  Sessión de Usuario (Supabase Auth)
2.  Historial de Jornadas (PostgreSQL)
3.  Feriados Nacionales (Public API)

### 📈 Aprendizajes Clave
- La **Trazabilidad** es el primer paso hacia la autonomía de los agentes; sin logs estructurados, el debugging guiado no es eficiente.
- La **Resistencia al Error** no es solo evitar que falle, es manejar el fallo de forma que el usuario mantenga el control.
- El **Paralelismo** requiere una gestión de estado inmutable para evitar colisiones en la UI.

---
Para más detalles, consulte la [Evidencia Técnica Detallada](docs/sprint1-evidence.md).
