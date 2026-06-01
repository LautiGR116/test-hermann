'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BarChart3, ChevronLeft, Clock3, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { QUADRANTS, type Quadrant } from '@/lib/hbdi-modules';
import { useHbdiAssessmentStore } from '@/lib/store';

const quadrantOrder: Quadrant[] = ['A', 'B', 'C', 'D'];
const moduleLabels = {
  activity: 'Módulo 1',
  cognitive: 'Módulo 2',
  behavior: 'Módulo 3',
};

function formatDuration(ms: number) {
  if (!ms) return 'Sin datos';
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

export default function ResultsPage() {
  const store = useHbdiAssessmentStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-background px-4 py-8 text-foreground">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-center justify-between gap-4">
            <Link href="/assessment" className="inline-flex items-center text-primary hover:text-primary/80">
              <ChevronLeft className="mr-2 h-5 w-5" /> Volver al test
            </Link>
          </div>

          <section className="assessment-card p-8">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-primary shadow-sm">
              <BarChart3 className="h-4 w-4" /> Panel para orientador
            </p>
            <h1 className="text-4xl font-bold text-foreground md:text-5xl">Preparando lectura HBDI</h1>
            <p className="mt-3 text-muted-foreground">Cargando respuestas guardadas del prototipo.</p>
          </section>
        </div>
      </div>
    );
  }

  const results = store.calculateHbdiResults();
  const primary = QUADRANTS[results.dominant];
  const secondary = QUADRANTS[results.secondary];
  const rankedQuadrants = [...quadrantOrder].sort((a, b) => results.rawScores[b] - results.rawScores[a]);

  return (
    <div className="min-h-screen bg-background px-4 py-8 text-foreground">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link href="/assessment" className="inline-flex items-center text-primary hover:text-primary/80">
            <ChevronLeft className="mr-2 h-5 w-5" /> Volver al test
          </Link>
          <button onClick={store.resetHbdi} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm text-muted-foreground hover:bg-secondary">
            <RotateCcw className="h-4 w-4" /> Reiniciar respuestas
          </button>
        </div>

        <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-primary shadow-sm">
            <BarChart3 className="h-4 w-4" /> Panel para orientador
          </p>
          <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <h1 className="text-4xl font-bold text-foreground md:text-5xl">Lectura HBDI del prototipo</h1>
              <p className="mt-3 max-w-3xl text-muted-foreground">
                Resumen exploratorio para revisar dominancias, consistencia por módulo y tiempos de respuesta durante validación.
              </p>
            </div>
            <div className="rounded-lg border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-100">
              Resultado exploratorio. Usar como insumo de conversación profesional, no como diagnóstico cerrado.
            </div>
          </div>
        </motion.header>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="assessment-card p-5 lg:col-span-2">
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Dominancia primaria</p>
            <div className={`mt-4 h-3 w-20 rounded-full ${primary.color}`} />
            <h2 className="mt-4 text-3xl font-bold text-foreground">{primary.name}</h2>
            <p className="mt-1 text-lg text-foreground">{primary.label}</p>
            <p className="mt-4 text-sm text-muted-foreground">{primary.description}</p>
          </div>

          <div className="assessment-card p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Dominancia secundaria</p>
            <div className={`mt-4 h-3 w-20 rounded-full ${secondary.color}`} />
            <h3 className="mt-4 text-2xl font-bold text-foreground">{secondary.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{secondary.label}</p>
            <div className="mt-5 rounded-lg border border-border bg-background p-3 text-sm text-muted-foreground">
              Perfil combinado: {results.dominant}/{results.secondary}
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          {rankedQuadrants.map((quadrant, index) => {
            const data = QUADRANTS[quadrant];
            return (
              <div key={quadrant} className="rounded-lg border border-border bg-card p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div className={`h-3 w-12 rounded-full ${data.color}`} />
                  <span className="text-xs text-muted-foreground">#{index + 1}</span>
                </div>
                <h3 className="font-bold text-foreground">{data.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{data.label}</p>
                <div className="mt-4 flex items-end justify-between">
                  <span className="text-3xl font-bold text-foreground">{results.percentages[quadrant]}%</span>
                  <span className="text-sm text-muted-foreground">{results.rawScores[quadrant]} pts</span>
                </div>
              </div>
            );
          })}
        </section>

        <section className="mt-6 assessment-card p-5 md:p-6">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-foreground">Desglose por módulo</h3>
            <p className="mt-2 text-sm text-muted-foreground">Comparación de aporte bruto y porcentual por cuadrante en cada dinámica.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="pb-3 font-medium">Módulo</th>
                  {quadrantOrder.map((quadrant) => (
                    <th key={quadrant} className="pb-3 font-medium">{QUADRANTS[quadrant].name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(Object.keys(moduleLabels) as Array<keyof typeof moduleLabels>).map((module) => (
                  <tr key={module} className="border-b border-border">
                    <td className="py-4 font-semibold text-foreground">{moduleLabels[module]}</td>
                    {quadrantOrder.map((quadrant) => (
                      <td key={quadrant} className="py-4 text-muted-foreground">
                        <span className="font-semibold text-foreground">{results.moduleScores[module][quadrant]}</span>
                        <span className="ml-2 text-muted-foreground">({results.modulePercentages[module][quadrant]}%)</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="assessment-card p-5">
            <p className="mb-4 inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-muted-foreground">
              <Clock3 className="h-4 w-4" /> Tiempos
            </p>
            {results.responseSummary.usesLegacyTiming && (
              <div className="mb-4 rounded-lg border border-yellow-400/20 bg-yellow-400/10 p-3 text-xs text-yellow-100">
                Tiempos estimados desde latencias por respuesta. Repetir el test para registrar duración real por módulo.
              </div>
            )}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-muted-foreground">Total registrado</span>
                <span className="font-semibold text-foreground">{formatDuration(results.responseSummary.totalMs)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-muted-foreground">Promedio por respuesta</span>
                <span className="font-semibold text-foreground">{formatDuration(results.responseSummary.averageMs)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Preguntas con tiempo registrado</span>
                <span className="font-semibold text-foreground">{results.responseSummary.answeredCount}</span>
              </div>
            </div>
          </div>

          <div className="assessment-card p-5">
            <h3 className="mb-4 text-xl font-bold text-foreground">Tiempo por módulo</h3>
            <div className="grid gap-3 md:grid-cols-3">
              {(Object.keys(moduleLabels) as Array<keyof typeof moduleLabels>).map((module) => (
                <div key={module} className="rounded-lg border border-border bg-background p-4">
                  <p className="text-sm text-muted-foreground">{moduleLabels[module]}</p>
                  <p className="mt-2 text-2xl font-bold text-foreground">{formatDuration(results.responseSummary.moduleTotals[module])}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-10 text-center">
          <Link href="/assessment" className="inline-flex rounded-lg bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-lg hover:shadow-xl">
            Volver a módulos
          </Link>
        </div>
      </div>
    </div>
  );
}
