import { AllQuestionStats } from './types';

const STATS_STORAGE_KEY = 'mpjeQuizStats';

/**
 * Retrieves question statistics from localStorage.
 * @returns An object containing stats for all questions.
 */
export const getStats = (): AllQuestionStats => {
    try {
        // Check if localStorage is available to prevent errors in non-browser environments.
        if (typeof localStorage === 'undefined') return {};
        const statsJson = localStorage.getItem(STATS_STORAGE_KEY);
        return statsJson ? JSON.parse(statsJson) : {};
    } catch (e) {
        console.error("Failed to parse stats from localStorage", e);
        return {};
    }
};

/**
 * Updates question statistics in localStorage based on the latest quiz results.
 * @param results - An array of objects representing the user's answers in the last quiz.
 */
export const updateStats = (results: Array<{ questionId: number; isCorrect: boolean }>): void => {
    // Check if localStorage is available.
    if (typeof localStorage === 'undefined') return;
    
    const stats = getStats();
    results.forEach(result => {
        const { questionId, isCorrect } = result;
        const qId = String(questionId);
        if (!stats[qId]) {
            stats[qId] = { correct: 0, incorrect: 0 };
        }
        if (isCorrect) {
            stats[qId].correct++;
        } else {
            stats[qId].incorrect++;
        }
    });

    try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
        console.error("Failed to save stats to localStorage", e);
    }
};
