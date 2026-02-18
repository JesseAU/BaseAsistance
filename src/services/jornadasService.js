import { supabase } from './supabase';

const handleSupabaseError = (operation, error) => {
    console.error(`Error en ${operation}:`, error);
    return { data: null, error };
};

export async function iniciarJornada(userId) {
    console.log("Service: iniciarJornada llamada para", userId);
    try {
        // 1. Verificar si ya existe una jornada activa o pausada
        const { data: activeJornada } = await getJornadaActiva(userId);
        if (activeJornada) {
            console.warn("User already has an active/paused journey:", activeJornada);
            return { data: null, error: { message: "Ya tienes una jornada activa o pausada." } };
        }

        const now = new Date();
        // Use local date format YYYY-MM-DD
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const fecha = `${year}-${month}-${day}`;
        const hora_inicio = now.toTimeString().split(' ')[0]; // HH:MM:SS

        const { data, error } = await supabase
            .from('jornadas')
            .insert([{
                usuario_id: userId,
                fecha,
                hora_inicio,
                estado: 'activa'
            }])
            .select()
            .single();

        if (error) throw error;
        return { data, error: null };
    } catch (error) {
        return handleSupabaseError("iniciar jornada", error);
    }
}

export async function pausarJornada(jornadaId) {
    try {
        const hora_pausa = new Date().toTimeString().split(' ')[0];
        const { data, error } = await supabase
            .from('jornadas')
            .update({ estado: 'pausada', hora_pausa })
            .eq('id', jornadaId)
            .select()
            .single();

        if (error) throw error;
        return { data, error: null };
    } catch (error) {
        return handleSupabaseError("pausar jornada", error);
    }
}

export async function reanudarJornada(jornadaId) {
    try {
        // Al reanudar, cambiamos a activa.
        // Nota: Si se requiere rastrear el tiempo de pausa acumulado, se necesitaría una lógica más compleja
        // o una tabla separada de 'pausas'. Por ahora, solo cambiamos el estado.
        const { data, error } = await supabase
            .from('jornadas')
            .update({ estado: 'activa' }) // Mantenemos hora_pausa como el último inicio de pausa o lo limpiamos si es necesario. Lo dejaremos intacto por historial.
            .eq('id', jornadaId)
            .select()
            .single();

        if (error) throw error;
        return { data, error: null };
    } catch (error) {
        return handleSupabaseError("reanudar jornada", error);
    }
}

export async function finalizarJornada(jornadaId) {
    try {
        const { data: currentJornada, error: fetchError } = await supabase
            .from('jornadas')
            .select('fecha, hora_inicio')
            .eq('id', jornadaId)
            .single();

        if (fetchError) throw fetchError;
        if (!currentJornada) throw new Error("Jornada no encontrada");

        const now = new Date();
        const horaFin = now.toTimeString().split(' ')[0];

        // Calcular tiempo trabajado de forma robusta
        // Asumimos fechas en formato ISO YYYY-MM-DD y hora HH:MM:SS
        const startDateTimeStr = `${currentJornada.fecha}T${currentJornada.hora_inicio}`;
        const startDateTime = new Date(startDateTimeStr);
        
        // Validación básica de fecha
        if (isNaN(startDateTime.getTime())) {
            throw new Error(`Fecha de inicio inválida: ${startDateTimeStr}`);
        }

        const diffInMs = now.getTime() - startDateTime.getTime();

        // Convertir a HH:MM:SS
        const totalSeconds = Math.max(0, Math.floor(diffInMs / 1000));
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;

        const horasTrabajadas = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

        const { data, error } = await supabase
            .from('jornadas')
            .update({
                estado: 'finalizada',
                hora_fin: horaFin,
                horas_trabajadas: horasTrabajadas
            })
            .eq('id', jornadaId)
            .select()
            .single();

        if (error) throw error;
        return { data, error: null };
    } catch (error) {
        return handleSupabaseError("finalizar jornada", error);
    }
}

export async function getJornadaActiva(userId) {
    try {
        const { data, error } = await supabase
            .from('jornadas')
            .select('*')
            .eq('usuario_id', userId)
            .in('estado', ['activa', 'pausada'])
            .order('created_at', { ascending: false }) // Priorizar la más reciente creada
            .limit(1)
            .maybeSingle();

        if (error) throw error;
        return { data, error: null };
    } catch (error) {
        return handleSupabaseError("obtener jornada activa", error);
    }
}

export async function getHistorialJornadas(userId, limit = 50) {
    try {
        const { data, error } = await supabase
            .from('jornadas')
            .select('*')
            .eq('usuario_id', userId)
            .order('fecha', { ascending: false })
            .order('hora_inicio', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return { data: data || [], error: null };
    } catch (error) {
        return handleSupabaseError("obtener historial", error);
    }
}

export default {
    iniciarJornada,
    pausarJornada,
    reanudarJornada,
    finalizarJornada,
    getJornadaActiva,
    getHistorialJornadas
};