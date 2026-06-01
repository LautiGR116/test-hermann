import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AssessmentState, Phase, UserData } from './types';
import { PREFERENCE_CARDS } from './assessment-data';

interface AssessmentStore extends AssessmentState {
  // User
  setUser: (user: UserData) => void;

  // Phase navigation
  moveToPhase: (phase: Phase) => void;
  goToNextCard: () => void;

  // Card selections
  selectCard: (cardId: string, selected: boolean) => void;
  getSelectedCards: () => string[];

  // Refinement stage
  setRefinementRanking: (ranking: string[]) => void;
  addToRefinement: (cardId: string) => void;
  removeFromRefinement: (cardId: string) => void;

  // Reset
  resetAssessment: () => void;
}

const initialState: AssessmentState = {
  user: null,
  currentPhase: 'context1',
  cardSelections: {},
  refinementRanking: [],
  currentGroupIndex: 0,
  currentCardIndexInGroup: 0,
  transitionProgress: 0,
};

export const useAssessmentStore = create<AssessmentStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setUser: (user: UserData) => set({ user }),

      moveToPhase: (phase: Phase) => set({ currentPhase: phase }),

      goToNextCard: () => {
        const state = get();
        const isLastCard = state.currentCardIndexInGroup >= 3;

        if (isLastCard) {
          // Determine next phase
          if (state.currentPhase === 'group1') {
            set({ currentPhase: 'transition2', currentCardIndexInGroup: 0 });
          } else if (state.currentPhase === 'group2') {
            set({ currentPhase: 'transition3', currentCardIndexInGroup: 0 });
          } else if (state.currentPhase === 'group3') {
            set({ currentPhase: 'refinement', currentCardIndexInGroup: 0 });
          }
        } else {
          set({ currentCardIndexInGroup: state.currentCardIndexInGroup + 1 });
        }
      },

      selectCard: (cardId: string, selected: boolean) => {
        const state = get();
        const newSelections = { ...state.cardSelections };
        newSelections[cardId] = selected;
        set({ cardSelections: newSelections });
      },

      getSelectedCards: () => {
        const state = get();
        return Object.entries(state.cardSelections)
          .filter(([_, selected]) => selected)
          .map(([cardId]) => cardId);
      },

      setRefinementRanking: (ranking: string[]) => {
        set({ refinementRanking: ranking });
      },

      addToRefinement: (cardId: string) => {
        const state = get();
        if (!state.refinementRanking.includes(cardId)) {
          set({ refinementRanking: [...state.refinementRanking, cardId] });
        }
      },

      removeFromRefinement: (cardId: string) => {
        const state = get();
        set({ refinementRanking: state.refinementRanking.filter(id => id !== cardId) });
      },

      resetAssessment: () => set(initialState),
    }),
    {
      name: 'assessment-store',
    }
  )
);

import type { Quadrant } from './hbdi-modules';
import { ACTIVITY_QUESTIONS, BEHAVIOR_QUESTIONS, COGNITIVE_QUESTIONS, emptyScores } from './hbdi-modules';

export interface HbdiAnswers {
  activitySelections: Record<string, string[]>;
  cognitiveSelections: Record<string, string[]>;
  behaviorRatings: Record<string, number>;
}

export interface HbdiResponseMetrics {
  questionStartedAt: Record<string, number>;
  responseTimes: Record<string, number>;
  moduleStartedAt: Partial<Record<'activity' | 'cognitive' | 'behavior', number>>;
  moduleDurations: Record<'activity' | 'cognitive' | 'behavior', number>;
}

export interface HbdiResults {
  rawScores: Record<Quadrant, number>;
  percentages: Record<Quadrant, number>;
  dominant: Quadrant;
  secondary: Quadrant;
  moduleScores: Record<'activity' | 'cognitive' | 'behavior', Record<Quadrant, number>>;
  modulePercentages: Record<'activity' | 'cognitive' | 'behavior', Record<Quadrant, number>>;
  responseSummary: {
    totalMs: number;
    answeredCount: number;
    averageMs: number;
    moduleTotals: Record<'activity' | 'cognitive' | 'behavior', number>;
    usesLegacyTiming: boolean;
  };
}

interface HbdiStore {
  hbdiAnswers: HbdiAnswers;
  hbdiMetrics: HbdiResponseMetrics;
  setActivitySelections: (questionId: string, selections: string[]) => void;
  setCognitiveSelections: (questionId: string, selections: string[]) => void;
  setBehaviorRating: (questionId: string, rating: number) => void;
  startQuestionTimer: (questionKey: string) => void;
  recordQuestionResponseTime: (questionKey: string) => void;
  startModuleTimer: (module: 'activity' | 'cognitive' | 'behavior') => void;
  pauseModuleTimer: (module: 'activity' | 'cognitive' | 'behavior') => void;
  resetHbdi: () => void;
  calculateHbdiResults: () => HbdiResults;
}

const initialHbdiAnswers: HbdiAnswers = {
  activitySelections: {},
  cognitiveSelections: {},
  behaviorRatings: {},
};

const initialHbdiMetrics: HbdiResponseMetrics = {
  questionStartedAt: {},
  responseTimes: {},
  moduleStartedAt: {},
  moduleDurations: {
    activity: 0,
    cognitive: 0,
    behavior: 0,
  },
};

export const useHbdiAssessmentStore = create<HbdiStore>()(
  persist(
    (set, get) => ({
      hbdiAnswers: initialHbdiAnswers,
      hbdiMetrics: initialHbdiMetrics,

      setActivitySelections: (questionId: string, selections: string[]) => {
        const answers = get().hbdiAnswers;
        set({
          hbdiAnswers: {
            ...answers,
            activitySelections: { ...answers.activitySelections, [questionId]: selections },
          },
        });
      },

      setCognitiveSelections: (questionId: string, selections: string[]) => {
        const answers = get().hbdiAnswers;
        set({
          hbdiAnswers: {
            ...answers,
            cognitiveSelections: { ...answers.cognitiveSelections, [questionId]: selections },
          },
        });
      },

      setBehaviorRating: (questionId: string, rating: number) => {
        const answers = get().hbdiAnswers;
        set({
          hbdiAnswers: {
            ...answers,
            behaviorRatings: { ...answers.behaviorRatings, [questionId]: rating },
          },
        });
      },

      startQuestionTimer: (questionKey: string) => {
        const metrics = get().hbdiMetrics;
        if (metrics.questionStartedAt[questionKey]) return;

        set({
          hbdiMetrics: {
            ...metrics,
            questionStartedAt: { ...metrics.questionStartedAt, [questionKey]: Date.now() },
          },
        });
      },

      recordQuestionResponseTime: (questionKey: string) => {
        const metrics = get().hbdiMetrics;
        const startedAt = metrics.questionStartedAt[questionKey];
        if (!startedAt || metrics.responseTimes[questionKey]) return;

        set({
          hbdiMetrics: {
            ...metrics,
            responseTimes: { ...metrics.responseTimes, [questionKey]: Date.now() - startedAt },
          },
        });
      },

      startModuleTimer: (module) => {
        const metrics = get().hbdiMetrics;
        if (metrics.moduleStartedAt?.[module]) return;

        set({
          hbdiMetrics: {
            ...metrics,
            moduleStartedAt: { ...metrics.moduleStartedAt, [module]: Date.now() },
            moduleDurations: { ...initialHbdiMetrics.moduleDurations, ...metrics.moduleDurations },
          },
        });
      },

      pauseModuleTimer: (module) => {
        const metrics = get().hbdiMetrics;
        const startedAt = metrics.moduleStartedAt?.[module];
        if (!startedAt) return;

        const moduleStartedAt = { ...metrics.moduleStartedAt };
        delete moduleStartedAt[module];

        set({
          hbdiMetrics: {
            ...metrics,
            moduleStartedAt,
            moduleDurations: {
              ...initialHbdiMetrics.moduleDurations,
              ...metrics.moduleDurations,
              [module]: (metrics.moduleDurations?.[module] || 0) + Date.now() - startedAt,
            },
          },
        });
      },

      resetHbdi: () => set({ hbdiAnswers: initialHbdiAnswers, hbdiMetrics: initialHbdiMetrics }),

      calculateHbdiResults: () => {
        const answers = get().hbdiAnswers;
        const metrics = get().hbdiMetrics;
        const scores = emptyScores();
        const moduleScores = {
          activity: emptyScores(),
          cognitive: emptyScores(),
          behavior: emptyScores(),
        };

        ACTIVITY_QUESTIONS.forEach((question) => {
          const selectedIds = answers.activitySelections[question.id] || [];
          selectedIds.forEach((itemId) => {
            const item = question.items.find((candidate) => candidate.id === itemId);
            if (item) {
              scores[item.quadrant] += 2;
              moduleScores.activity[item.quadrant] += 2;
            }
          });
        });

        COGNITIVE_QUESTIONS.forEach((question) => {
          const selectedIds = answers.cognitiveSelections[question.id] || [];
          selectedIds.forEach((optionId) => {
            const option = question.options.find((candidate) => candidate.id === optionId);
            if (option) {
              const value = question.type === 'single' ? 3 : 2;
              scores[option.quadrant] += value;
              moduleScores.cognitive[option.quadrant] += value;
            }
          });
        });

        BEHAVIOR_QUESTIONS.forEach((question) => {
          const rating = answers.behaviorRatings[question.id] || 0;
          scores[question.quadrant] += rating;
          moduleScores.behavior[question.quadrant] += rating;
        });

        const total = Object.values(scores).reduce((sum, value) => sum + value, 0) || 1;
        const percentages = emptyScores();
        (Object.keys(scores) as Quadrant[]).forEach((quadrant) => {
          percentages[quadrant] = Math.round((scores[quadrant] / total) * 100);
        });

        const modulePercentages = {
          activity: emptyScores(),
          cognitive: emptyScores(),
          behavior: emptyScores(),
        };

        (Object.keys(moduleScores) as Array<keyof typeof moduleScores>).forEach((module) => {
          const moduleTotal = Object.values(moduleScores[module]).reduce((sum, value) => sum + value, 0) || 1;
          (Object.keys(moduleScores[module]) as Quadrant[]).forEach((quadrant) => {
            modulePercentages[module][quadrant] = Math.round((moduleScores[module][quadrant] / moduleTotal) * 100);
          });
        });

        const [dominant, secondary] = (Object.keys(scores) as Quadrant[]).sort((a, b) => scores[b] - scores[a]);
        const responseEntries = Object.entries(metrics.responseTimes);
        const summedQuestionDurations = {
          activity: 0,
          cognitive: 0,
          behavior: 0,
        };

        responseEntries.forEach(([questionKey, duration]) => {
          const moduleKey = questionKey.split(':')[0] as keyof typeof summedQuestionDurations;
          if (moduleKey in summedQuestionDurations) summedQuestionDurations[moduleKey] += duration;
        });

        const now = Date.now();
        const moduleTotals = {
          ...initialHbdiMetrics.moduleDurations,
          ...metrics.moduleDurations,
        };

        (Object.keys(moduleTotals) as Array<keyof typeof moduleTotals>).forEach((module) => {
          const activeStartedAt = metrics.moduleStartedAt?.[module];
          if (activeStartedAt) moduleTotals[module] += now - activeStartedAt;
        });

        const hasModuleDurations = Object.values(moduleTotals).some((duration) => duration > 0);
        const usesLegacyTiming = !hasModuleDurations && responseEntries.length > 0;
        const totalMs = hasModuleDurations
          ? Object.values(moduleTotals).reduce((sum, duration) => sum + duration, 0)
          : responseEntries.reduce((sum, [, duration]) => sum + duration, 0);
        const answeredCount = responseEntries.length;
        const averageMs = answeredCount > 0 ? Math.round(totalMs / answeredCount) : 0;

        return {
          rawScores: scores,
          percentages,
          dominant,
          secondary,
          moduleScores,
          modulePercentages,
          responseSummary: {
            totalMs,
            answeredCount,
            averageMs,
            moduleTotals: hasModuleDurations ? moduleTotals : summedQuestionDurations,
            usesLegacyTiming,
          },
        };
      },
    }),
    { name: 'hbdi-assessment-store' }
  )
);
