import React, { useState } from 'react';
import { Layout } from '../components/layout';
import { Card, CardHeader, CardContent, Button } from '../components/ui';

/**
 * NextExercise.jsx
 * Ejercicio Sombra - Sprint 1: Integración UI y Flujo Paralelo.
 * 
 * Simula la coordinación visual de múltiples tareas asíncronas
 * manejando estados individuales, globales y errores.
 */

export default function NextExercise() {
    // --- Estados ---
    const [loading, setLoading] = useState(false);
    const [taskA, setTaskA] = useState({ status: 'idle', data: null, error: null });
    const [taskB, setTaskB] = useState({ status: 'idle', data: null, error: null });
    const [result, setResult] = useState(null);

    // --- Servicios Simulados ---
    const simulateService = async (name, minTime = 800, maxTime = 2000) => {
        const time = Math.floor(Math.random() * (maxTime - minTime)) + minTime;
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() < 0.2) { // 20% probabilidad de fallo
                    reject(new Error(`Error en ${name}`));
                } else {
                    resolve({ name, time: `${time}ms`, value: Math.floor(Math.random() * 100) });
                }
            }, time);
        });
    };

    // --- Manejador Principal ---
    const runParallelSimulation = async () => {
        // Reset estados
        setLoading(true);
        setResult(null);
        setTaskA({ status: 'loading', data: null, error: null });
        setTaskB({ status: 'loading', data: null, error: null });

        try {
            /**
             * COORDINACIÓN: Ejecutamos ambas tareas al mismo tiempo.
             * Usamos envoltorios individuales para capturar estados específicos
             * mientras Promise.all coordina el fin global.
             */
            const taskAWrap = simulateService("Servicio A (Métricas)")
                .then(data => { setTaskA({ status: 'success', data, error: null }); return data; })
                .catch(err => { setTaskA({ status: 'error', data: null, error: err.message }); throw err; });

            const taskBWrap = simulateService("Servicio B (Preferencias)")
                .then(data => { setTaskB({ status: 'success', data, error: null }); return data; })
                .catch(err => { setTaskB({ status: 'error', data: null, error: err.message }); throw err; });

            const [resA, resB] = await Promise.all([taskAWrap, taskBWrap]);

            // Integración final
            setResult({
                integrated: true,
                totalMetrics: resA.value + resB.value,
                summary: `Integración exitosa entre ${resA.name} y ${resB.name}`
            });

        } catch (error) {
            console.error("Una o más tareas fallaron:", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout title="Next.js Shadow Exercise" subtitle="Demostración de paralelismo UI y coordinación de estados.">
            <div className="max-w-4xl mx-auto space-y-8 p-4">

                {/* Control Principal */}
                <Card className="border-blue-100 bg-blue-50/50">
                    <CardContent className="p-6 flex flex-col items-center gap-4">
                        <h2 className="text-xl font-bold text-slate-800">Simulador de Flujo Paralelo</h2>
                        <p className="text-sm text-slate-600 text-center max-w-md">
                            Presiona el botón para disparar dos peticiones simultáneas.
                            Observa cómo cada una tiene su propio "spinner" pero el estado global se coordina al final.
                        </p>
                        <Button
                            onClick={runParallelSimulation}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg shadow-lg"
                        >
                            {loading ? "Ejecutando en paralelo..." : "Run Parallel Tasks"}
                        </Button>
                    </CardContent>
                </Card>

                {/* Grid de Tareas Individuales */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* UI Tarea A */}
                    <Card className={`transition-all duration-500 ${taskA.status === 'error' ? 'border-rose-200' : 'border-slate-100'}`}>
                        <CardHeader title="Servicio A (Métricas)" />
                        <CardContent className="h-32 flex flex-col items-center justify-center">
                            {taskA.status === 'idle' && <span className="text-slate-400 italic">Esperando...</span>}
                            {taskA.status === 'loading' && (
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                                    <span className="text-xs text-blue-600 font-medium animate-pulse">Consultando métricas...</span>
                                </div>
                            )}
                            {taskA.status === 'success' && (
                                <div className="text-center text-emerald-600">
                                    <div className="text-2xl font-bold">✓ {taskA.data.value}</div>
                                    <div className="text-[10px] uppercase font-bold">{taskA.data.time}</div>
                                </div>
                            )}
                            {taskA.status === 'error' && (
                                <div className="text-center text-rose-500">
                                    <div className="text-xl font-bold">⚠️ Error</div>
                                    <div className="text-xs">{taskA.error}</div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* UI Tarea B */}
                    <Card className={`transition-all duration-500 ${taskB.status === 'error' ? 'border-rose-200' : 'border-slate-100'}`}>
                        <CardHeader title="Servicio B (Preferencias)" />
                        <CardContent className="h-32 flex flex-col items-center justify-center">
                            {taskB.status === 'idle' && <span className="text-slate-400 italic">Esperando...</span>}
                            {taskB.status === 'loading' && (
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
                                    <span className="text-xs text-amber-600 font-medium animate-pulse">Leyendo preferencias...</span>
                                </div>
                            )}
                            {taskB.status === 'success' && (
                                <div className="text-center text-emerald-600">
                                    <div className="text-2xl font-bold">✓ {taskB.data.value}</div>
                                    <div className="text-[10px] uppercase font-bold">{taskB.data.time}</div>
                                </div>
                            )}
                            {taskB.status === 'error' && (
                                <div className="text-center text-rose-500">
                                    <div className="text-xl font-bold">⚠️ Error</div>
                                    <div className="text-xs">{taskB.error}</div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Resultado Integrado */}
                {result && (
                    <Card className="border-emerald-100 bg-emerald-50/30 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <CardContent className="p-6 text-center">
                            <h3 className="text-emerald-800 font-bold mb-2">Integración de Datos Exitosa</h3>
                            <div className="text-4xl font-black text-emerald-900 mb-2">{result.totalMetrics}</div>
                            <p className="text-xs text-emerald-700">{result.summary}</p>
                        </CardContent>
                    </Card>
                )}

                {/* Leyenda Escolar */}
                <div className="text-[10px] text-slate-400 border-t pt-4">
                    <p>• <strong>Loading:</strong> useState(true) global + estados locales.</p>
                    <p>• <strong>Error:</strong> Capturado individualmente pero manejado por el catch de Promise.all.</p>
                    <p>• <strong>Integración:</strong> El objeto final solo aparece si AMBAS promesas se resolvieron.</p>
                </div>
            </div>
        </Layout>
    );
}
