import { useState, useEffect, useMemo } from 'react';
import { Layout } from '../components/layout';
import { Card, CardHeader, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import * as jornadasService from '../services/jornadasService';
import holidaysService from '../services/holidaysService';
import { useNotification } from '../context/NotificationContext';
import debugLogger from '../utils/debugLogger';

// Sub-componente Mini Calendario (Outside for performance)
const MiniCalendar = ({ holidays, jornadas }) => {
    const [viewDate, setViewDate] = useState(new Date());
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const diasSemana = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
    const nombreMes = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(viewDate);

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
    const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

    const getDayStatus = (day) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const holiday = holidays.find(h => h.date === dateStr);
        const hasWork = jornadas.some(j => j.fecha === dateStr);
        return { holiday, hasWork };
    };

    return (
        <Card className="border-slate-100 shadow-sm overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-100 px-4 py-2 flex justify-between items-center">
                <button onClick={prevMonth} className="p-1 hover:bg-white rounded transition-colors text-slate-400">‹</button>
                <span className="text-xs font-bold text-slate-700 capitalize">{nombreMes} {year}</span>
                <button onClick={nextMonth} className="p-1 hover:bg-white rounded transition-colors text-slate-400">›</button>
            </div>
            <CardContent className="p-3">
                <div className="grid grid-cols-7 gap-1 text-center mb-1">
                    {diasSemana.map(d => (
                        <span key={d} className="text-[10px] font-bold text-slate-400">{d}</span>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const { holiday, hasWork } = getDayStatus(day);
                        const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

                        return (
                            <div
                                key={day}
                                className={`
                                    relative h-7 flex items-center justify-center text-[11px] rounded transition-all cursor-default
                                    ${isToday ? 'ring-1 ring-blue-500 font-bold' : ''}
                                    ${holiday ? 'bg-amber-100 text-amber-700 font-bold' : 'hover:bg-slate-50'}
                                `}
                                title={holiday ? holiday.localName : ''}
                            >
                                {day}
                                {hasWork && (
                                    <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full" />
                                )}
                            </div>
                        );
                    })}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-50 flex gap-4 justify-center">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 bg-amber-100 rounded-full" />
                        <span className="text-[9px] text-slate-500 font-medium">Feriado</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                        <span className="text-[9px] text-slate-500 font-medium">Trabajado</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default function Historial() {
    const { user } = useAuth();
    const { showNotification } = useNotification();
    const [jornadas, setJornadas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [holidays, setHolidays] = useState([]);
    const [loadingHolidays, setLoadingHolidays] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        if (user) {
            loadHistorial(controller.signal);
        }
        return () => controller.abort();
    }, [user]);

    useEffect(() => {
        const controller = new AbortController();
        // Cargar feriados del año actual y anterior si hay jornadas
        const years = [...new Set(jornadas
            .map(j => j.fecha ? new Date(j.fecha).getFullYear() : null)
            .filter(year => year && !isNaN(year))
        )];

        if (years.length > 0) {
            loadHolidays(years, controller.signal);
        } else if (!loading) {
            // Cargar al menos el año actual si no hay datos históricos
            loadHolidays([new Date().getFullYear()], controller.signal);
        }
        return () => controller.abort();
    }, [jornadas, loading]);

    const loadHistorial = async (signal) => {
        setLoading(true);
        debugLogger.log('JORNADA', 'Iniciando carga de historial');
        try {
            const { data } = await jornadasService.getHistorialJornadas(user.id);
            if (signal?.aborted) return;
            setJornadas(data || []);
            debugLogger.log('JORNADA', 'Historial cargado con éxito', { count: data?.length });
        } catch (error) {
            if (error.name === 'AbortError') return;
            debugLogger.error('JORNADA', 'Error al cargar historial', error);
            showNotification('No se pudo cargar el historial de jornadas', 'error');
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    };

    const loadHolidays = async (years, signal) => {
        if (loadingHolidays) return;
        setLoadingHolidays(true);
        debugLogger.log('API', 'Iniciando carga de feriados', { years });

        try {
            const allHolidays = await Promise.all(
                years.map(year => holidaysService.getPublicHolidays(year, 'PE'))
            );
            if (signal?.aborted) return;
            const flatHolidays = allHolidays.flat();
            setHolidays(flatHolidays);
            debugLogger.log('API', 'Feriados cargados con éxito');
        } catch (error) {
            if (error.name === 'AbortError') return;
            debugLogger.error('API', 'Error al cargar feriados públicos', error);
            showNotification('No se pudieron cargar los feriados públicos', 'warning');
        } finally {
            if (!signal?.aborted) setLoadingHolidays(false);
        }
    };

    const isHoliday = (dateString) => {
        if (!dateString) return false;
        try {
            const date = new Date(dateString).toISOString().split('T')[0];
            return holidays.find(h => h.date === date);
        } catch (e) {
            return false;
        }
    };

    const formatearFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatearHora = (hora) => {
        return hora ? hora.substring(0, 5) : '--:--';
    };

    const parseIntervalToHours = (interval) => {
        if (!interval) return 0;
        if (typeof interval === 'number') return interval;

        // Formato HH:MM:SS
        if (typeof interval === 'string' && interval.includes(':')) {
            const parts = interval.split(':');
            const h = parseFloat(parts[0]) || 0;
            const m = parseFloat(parts[1]) || 0;
            const s = parseFloat(parts[2]) || 0;
            return h + (m / 60) + (s / 3600);
        }

        // Otros formatos (X hours)
        return parseFloat(interval) || 0;
    };

    const formatearDuracion = (val) => {
        if (val === null || val === undefined) return '--';
        const horas = parseIntervalToHours(val);
        if (isNaN(horas) || (horas === 0 && val !== 0)) {
            // Si es finalizada pero el valor es 0 muy pequeño, mostrar 0h 1m por lo menos si hay record
            if (val !== null) {
                const h = Math.floor(horas);
                const m = Math.round((horas - h) * 60);
                return `${h}h ${m}m`;
            }
            return '--';
        }

        const h = Math.floor(horas);
        const m = Math.round((horas - h) * 60);
        return `${h}h ${m}m`;
    };

    const getEstadoBadgeColor = (estado) => {
        const colors = {
            finalizada: 'bg-emerald-100 text-emerald-700',
            activa: 'bg-blue-100 text-blue-700',
            pausada: 'bg-amber-100 text-amber-700'
        };
        return colors[estado] || 'bg-slate-100 text-slate-700';
    };

    const calcularTotalHoras = () => {
        return jornadas.reduce((total, jornada) => {
            const horas = parseIntervalToHours(jornada.horas_trabajadas);
            return total + horas;
        }, 0);
    };

    const calcularPromedioDiario = () => {
        if (jornadas.length === 0) return 0;
        const totalHoras = calcularTotalHoras();
        return totalHoras / jornadas.length;
    };


    return (
        <Layout
            title="Historial de Jornadas"
            subtitle="Consulta el registro completo de tus jornadas laborales."
        >
            <div className="space-y-6">
                <div className="flex flex-col xl:flex-row gap-6">
                    <div className="flex-1 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card>
                                <CardContent className="p-6 flex flex-col items-center text-center">
                                    <div className="text-3xl font-bold text-slate-900 mb-1">{jornadas.length}</div>
                                    <div className="text-sm font-medium text-slate-500">Jornadas Registradas</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-6 flex flex-col items-center text-center">
                                    <div className="text-3xl font-bold text-slate-900 mb-1">{formatearDuracion(calcularTotalHoras())}</div>
                                    <div className="text-sm font-medium text-slate-500">Total Horas Trabajadas</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-6 flex flex-col items-center text-center">
                                    <div className="text-3xl font-bold text-slate-900 mb-1">{formatearDuracion(calcularPromedioDiario())}</div>
                                    <div className="text-sm font-medium text-slate-500">Promedio Diario</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Lateral: Calendario */}
                    <div className="xl:w-80 space-y-4">
                        <MiniCalendar holidays={holidays} jornadas={jornadas} />
                    </div>
                </div>

                <Card className="overflow-hidden">
                    <CardHeader title="Registro de Jornadas" />
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="p-8 text-center text-slate-500">Cargando historial...</div>
                        ) : jornadas.length === 0 ? (
                            <div className="p-12 text-center">
                                <span className="block text-4xl mb-3">📅</span>
                                <h3 className="text-lg font-medium text-slate-900">No hay jornadas registradas</h3>
                                <p className="text-slate-500 mt-1">Comienza registrando tu primera jornada en la sección "Jornada".</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Fecha</TableHead>
                                        <TableHead>Hora Inicio</TableHead>
                                        <TableHead>Hora Fin</TableHead>
                                        <TableHead>Duración</TableHead>
                                        <TableHead>Estado</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {jornadas.map((jornada) => {
                                        const holidayNotify = isHoliday(jornada.fecha);
                                        return (
                                            <TableRow key={jornada.id} className={holidayNotify ? 'bg-amber-100/30' : ''}>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium text-slate-900">
                                                                {new Date(jornada.fecha).toLocaleDateString('es-ES')}
                                                            </span>
                                                            {holidayNotify && (
                                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 uppercase" title={holidayNotify.localName}>
                                                                    Feriado
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-xs text-slate-500 capitalize">
                                                            {new Date(jornada.fecha).toLocaleDateString('es-ES', { weekday: 'long' })}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-mono text-slate-600">
                                                    {formatearHora(jornada.hora_inicio)}
                                                </TableCell>
                                                <TableCell className="font-mono text-slate-600">
                                                    {formatearHora(jornada.hora_fin)}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium text-slate-900">
                                                        {formatearDuracion(jornada.horas_trabajadas)}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getEstadoBadgeColor(jornada.estado)}`}>
                                                        {jornada.estado}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
