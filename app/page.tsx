'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Brain } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-2xl text-center"
      >
        <div className="mb-8 flex justify-center">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="rounded-xl bg-primary/10 p-4">
              <Brain className="h-16 w-16 text-primary" />
            </div>
          </div>
        </div>

        <h1 className="mb-4 text-5xl font-bold text-foreground md:text-6xl">
          Evaluación de{' '}
          <span className="text-primary">
            Dominio Cognitivo
          </span>
        </h1>

        <p className="mb-8 text-xl leading-relaxed text-muted-foreground">
          Descubre tu perfil cognitivo completo con evaluaciones interactivas basadas en el
          Modelo de Cerebro Integral de Ned Herrmann.
        </p>

        <div className="mb-12 space-y-4 rounded-xl border border-border bg-card p-5 text-left shadow-sm">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3 text-foreground"
          >
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span>Preferencias Cognitivas</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-3 text-foreground"
          >
            <div className="h-2 w-2 rounded-full bg-chart-4" />
            <span>Estilos de Pensamiento</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center gap-3 text-foreground"
          >
            <div className="h-2 w-2 rounded-full bg-chart-2" />
            <span>Competencias Conductuales</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Link
            href="/assessment"
            className="group inline-flex items-center gap-3 rounded-lg bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-lg transition-all hover:shadow-xl"
          >
            Comenzar Evaluación
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-8 text-center text-sm text-muted-foreground"
      >
        <p>Basado en el Modelo de Cerebro Integral de Ned Herrmann</p>
      </motion.div>
    </div>
  );
}
