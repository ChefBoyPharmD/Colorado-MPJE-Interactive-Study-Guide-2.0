import React, { useMemo, useState } from 'react';
import Card from './Card';
import ProgressBar from './ProgressBar';
import { getStats } from '../stats';
import { questionData } from '../constants';
import { Question, QuestionStats } from '../types';

const ChallengingQuestion: React.FC<{ question: Question, stats: QuestionStats }> = ({ question, stats }) => {
    const [isOpen, setIsOpen] = useState(false);
    const total = stats.correct + stats.incorrect;
    const accuracy = total > 0 ? Math.round((stats.correct / total) * 100) : 0;

    return (
        <div className="border-b border-brand-border last:border-b-0 py-2">
            <div
                className="flex justify-between items-center cursor-pointer gap-4"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
            >
                <p className="font-semibold pr-4 flex-grow text-sm">Q{question.id}: {question.stem}</p>
                <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-sm font-bold text-red-400 w-24 text-right">
                        {accuracy}% accuracy
                    </div>
                    <span className={`text-xl transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
                </div>
            </div>
            {isOpen && (
                <div className="mt-4 pt-4 space-y-3 animate-fade-in">
                    <div className="space-y-2">
                        {question.options.map((opt, i) => {
                            const optionLetter = String.fromCharCode(65 + i);
                            const isCorrect = optionLetter === question.answer;
                            return (
                                <p key={i} className={`p-2 rounded text-sm ${isCorrect ? 'bg-green-900/50 font-semibold' : 'bg-brand-background'}`}>
                                    {optionLetter}. {opt}
                                </p>
                            );
                        })}
                    </div>
                    <div className="p-3 bg-yellow-900/50 border-l-4 border-yellow-500 rounded text-sm">
                        <p><strong>Explanation:</strong> {question.explanation}</p>
                        <p className="text-xs text-brand-text-secondary mt-1"><em>Citation: {question.citation}</em></p>
                    </div>
                    <div className="mt-2 text-xs text-brand-text-secondary p-2 bg-brand-background rounded">
                        <strong>Your Stats:</strong> Correct: {stats.correct}, Incorrect: {stats.incorrect}, Total Attempts: {total}.
                    </div>
                </div>
            )}
        </div>
    );
};


const StatsView: React.FC = () => {
    const allStats = getStats();
    const questionMap = useMemo(() => new Map(questionData.map(q => [String(q.id), q])), []);

    const calculatedStats = useMemo(() => {
        let totalCorrect = 0;
        let totalIncorrect = 0;
        const answeredQuestionIds = Object.keys(allStats);

        const categoryStats = {
            competency: { A: { correct: 0, incorrect: 0 }, B: { correct: 0, incorrect: 0 }, C: { correct: 0, incorrect: 0 } },
            jurisdiction: { Colorado: { correct: 0, incorrect: 0 }, Federal: { correct: 0, incorrect: 0 } },
            difficulty: { Easy: { correct: 0, incorrect: 0 }, Moderate: { correct: 0, incorrect: 0 }, Hard: { correct: 0, incorrect: 0 } },
        };

        for (const qId of answeredQuestionIds) {
            const question = questionMap.get(qId);
            const stats = allStats[qId];
            if (question && stats) {
                totalCorrect += stats.correct;
                totalIncorrect += stats.incorrect;
                categoryStats.competency[question.area].correct += stats.correct;
                categoryStats.competency[question.area].incorrect += stats.incorrect;
                categoryStats.jurisdiction[question.jurisdiction].correct += stats.correct;
                categoryStats.jurisdiction[question.jurisdiction].incorrect += stats.incorrect;
                categoryStats.difficulty[question.difficulty].correct += stats.correct;
                categoryStats.difficulty[question.difficulty].incorrect += stats.incorrect;
            }
        }
        
        const totalAttempts = totalCorrect + totalIncorrect;
        const overallAccuracy = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 0;

        const challengingQuestions = answeredQuestionIds
            .map(qId => ({ qId, stats: allStats[qId] }))
            .filter(({ stats }) => (stats.correct + stats.incorrect) >= 1) // At least 1 attempt
            .map(({ qId, stats }) => {
                const total = stats.correct + stats.incorrect;
                const accuracy = total > 0 ? (stats.correct / total) * 100 : 0;
                return { qId, stats, accuracy };
            })
            .sort((a, b) => a.accuracy - b.accuracy)
            .slice(0, 5);

        return {
            totalAttempts,
            overallAccuracy,
            uniqueQuestionsAnswered: answeredQuestionIds.length,
            categoryStats,
            challengingQuestions
        };

    }, [allStats, questionMap]);
    
    const getAccuracy = (correct: number, incorrect: number) => {
        const total = correct + incorrect;
        return total > 0 ? (correct / total) * 100 : 0;
    };

    if (calculatedStats.totalAttempts === 0) {
        return (
             <Card className="text-center">
                <h2 className="text-2xl font-bold mb-2">Statistics</h2>
                <p className="text-brand-text-secondary">You haven't completed any quizzes yet. Take a quiz to see your performance statistics!</p>
            </Card>
        );
    }
    
    return (
        <section id="view-stats" className="space-y-8">
            <Card>
                <h2 className="text-2xl font-bold mb-4 text-center">Your Performance Snapshot</h2>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                     <div>
                        <p className="text-4xl font-bold text-brand-primary">{calculatedStats.overallAccuracy.toFixed(1)}%</p>
                        <p className="text-brand-text-secondary font-semibold">Overall Accuracy</p>
                    </div>
                     <div>
                        <p className="text-4xl font-bold text-brand-secondary">{calculatedStats.totalAttempts}</p>
                        <p className="text-brand-text-secondary font-semibold">Total Answers</p>
                    </div>
                     <div>
                        <p className="text-4xl font-bold text-brand-accent">{calculatedStats.uniqueQuestionsAnswered}</p>
                        <p className="text-brand-text-secondary font-semibold">Unique Questions</p>
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <h3 className="text-xl font-semibold mb-4 text-center">Accuracy by Category</h3>
                    <div>
                        <h4 className="font-bold text-lg mb-2">Competency Area</h4>
                        <ProgressBar label="Area A" value={getAccuracy(calculatedStats.categoryStats.competency.A.correct, calculatedStats.categoryStats.competency.A.incorrect)} colorClass="bg-brand-primary" />
                        <ProgressBar label="Area B" value={getAccuracy(calculatedStats.categoryStats.competency.B.correct, calculatedStats.categoryStats.competency.B.incorrect)} colorClass="bg-brand-secondary" />
                        <ProgressBar label="Area C" value={getAccuracy(calculatedStats.categoryStats.competency.C.correct, calculatedStats.categoryStats.competency.C.incorrect)} colorClass="bg-brand-accent" />
                    </div>
                     <div className="mt-6">
                        <h4 className="font-bold text-lg mb-2">Jurisdiction</h4>
                        <ProgressBar label="Colorado" value={getAccuracy(calculatedStats.categoryStats.jurisdiction.Colorado.correct, calculatedStats.categoryStats.jurisdiction.Colorado.incorrect)} colorClass="bg-blue-500" />
                        <ProgressBar label="Federal" value={getAccuracy(calculatedStats.categoryStats.jurisdiction.Federal.correct, calculatedStats.categoryStats.jurisdiction.Federal.incorrect)} colorClass="bg-indigo-500" />
                    </div>
                     <div className="mt-6">
                        <h4 className="font-bold text-lg mb-2">Difficulty</h4>
                        <ProgressBar label="Easy" value={getAccuracy(calculatedStats.categoryStats.difficulty.Easy.correct, calculatedStats.categoryStats.difficulty.Easy.incorrect)} colorClass="bg-green-500" />
                        <ProgressBar label="Moderate" value={getAccuracy(calculatedStats.categoryStats.difficulty.Moderate.correct, calculatedStats.categoryStats.difficulty.Moderate.incorrect)} colorClass="bg-yellow-500" />
                        <ProgressBar label="Hard" value={getAccuracy(calculatedStats.categoryStats.difficulty.Hard.correct, calculatedStats.categoryStats.difficulty.Hard.incorrect)} colorClass="bg-red-500" />
                    </div>
                </Card>

                <Card>
                    <h3 className="text-xl font-semibold mb-4 text-center">Most Challenging Questions</h3>
                     {calculatedStats.challengingQuestions.length > 0 ? (
                        <div>
                            <p className="text-sm text-brand-text-secondary text-center mb-4">These are your questions with the lowest accuracy. Click to review.</p>
                            {calculatedStats.challengingQuestions.map(({qId, stats}) => {
                                const question = questionMap.get(qId);
                                if (!question) return null;
                                return <ChallengingQuestion key={qId} question={question} stats={stats} />
                            })}
                        </div>
                    ) : (
                        <p className="text-brand-text-secondary text-center">Not enough data to determine challenging questions. Keep practicing!</p>
                    )}
                </Card>
            </div>
        </section>
    );
}

export default StatsView;