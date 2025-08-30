import React, { useState, useCallback, useEffect, useRef } from 'react';
import { questionData } from '../constants';
import { Question, QuizMode } from '../types';
import Card from './Card';
import { updateStats, getStats } from '../stats';
import Citation from './Citation';

type QuizState = 'intro' | 'active' | 'results';

// Helper function to shuffle an array
const shuffleArray = (array: Question[]): Question[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

const QuizView: React.FC = () => {
    const [quizState, setQuizState] = useState<QuizState>('intro');
    const [quizMode, setQuizMode] = useState<QuizMode>('exam');
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
    const [score, setScore] = useState(0);
    const [numQuestions, setNumQuestions] = useState(10);
    const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isPracticeAnswered, setIsPracticeAnswered] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (quizState === 'active' && quizMode === 'timed' && timeLeft > 0) {
            timerRef.current = window.setInterval(() => {
                setTimeLeft(prevTime => prevTime - 1);
            }, 1000);
        } else if (timeLeft <= 0 && timerRef.current) {
            clearInterval(timerRef.current);
            if (quizState === 'active' && quizMode === 'timed') {
                finishQuiz();
            }
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [quizState, quizMode, timeLeft]);


    const startQuiz = useCallback(() => {
        const shuffledQuestions = shuffleArray(questionData);
        const selectedQuestions = shuffledQuestions.slice(0, numQuestions);
        
        setQuizQuestions(selectedQuestions);
        setCurrentQuestionIndex(0);
        setUserAnswers(Array(selectedQuestions.length).fill(null));
        setScore(0);
        setIsPracticeAnswered(false);
        setQuizState('active');

        if (quizMode === 'timed') {
            setTimeLeft(numQuestions * 75); // 1.25 minutes (75 seconds) per question
        }
    }, [numQuestions, quizMode]);

    const handleAnswerSelect = (answer: string) => {
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = answer;
        setUserAnswers(newAnswers);
    };

    const navigateQuestion = (direction: 'next' | 'prev') => {
        const newIndex = direction === 'next'
            ? Math.min(currentQuestionIndex + 1, quizQuestions.length - 1)
            : Math.max(currentQuestionIndex - 1, 0);
        setCurrentQuestionIndex(newIndex);
    };
    
    const handlePracticeAnswer = (answer: string) => {
        const question = quizQuestions[currentQuestionIndex];
        const isCorrect = question.answer === answer;
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = answer;
        setUserAnswers(newAnswers);
        updateStats([{ questionId: question.id, isCorrect }]);
        setIsPracticeAnswered(true);
    };

    const nextPracticeQuestion = () => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setIsPracticeAnswered(false);
        } else {
            finishQuiz();
        }
    };

    const finishQuiz = () => {
        if (quizMode === 'exam' || quizMode === 'timed') {
            let finalScore = 0;
            const resultsForStats: { questionId: number; isCorrect: boolean }[] = [];
            quizQuestions.forEach((q, i) => {
                const isCorrect = q.answer === userAnswers[i];
                if (isCorrect) {
                    finalScore++;
                }
                // Only track stats for answered questions
                if(userAnswers[i]) {
                    resultsForStats.push({ questionId: q.id, isCorrect });
                }
            });
            setScore(finalScore);
            updateStats(resultsForStats);
        }
        setQuizState('results');
    };

    const restartQuiz = () => {
        setQuizState('intro');
        if (timerRef.current) clearInterval(timerRef.current);
        setTimeLeft(0);
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const renderIntro = () => {
        const modeDetails = {
            practice: { title: "Practice Mode", icon: "🏋️", description: "Get immediate feedback after each question. Perfect for learning." },
            exam: { title: "Exam Mode", icon: "📝", description: "Simulate the exam. Get your score and explanations at the end." },
            timed: { title: "Timed Mode", icon: "⏱️", description: "Replicate MPJE pressure with 1.25 minutes per question." }
        };

        return (
            <Card className="text-center">
                <h2 className="text-2xl font-bold mb-2">Quiz Hub</h2>
                <p className="text-brand-text-secondary mb-6">Select a mode, choose the number of questions, and start your prep!</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    {(Object.keys(modeDetails) as QuizMode[]).map(mode => (
                        <div
                            key={mode}
                            onClick={() => setQuizMode(mode)}
                            className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${quizMode === mode ? 'border-brand-primary bg-brand-primary/20 shadow-lg scale-105' : 'border-brand-border hover:border-gray-500'}`}
                            role="button"
                            tabIndex={0}
                            aria-pressed={quizMode === mode}
                        >
                            <span className="text-4xl" aria-hidden="true">{modeDetails[mode].icon}</span>
                            <h3 className="font-bold text-lg mt-2 text-brand-text">{modeDetails[mode].title}</h3>
                            <p className="text-sm text-brand-text-secondary mt-1 h-16">{modeDetails[mode].description}</p>
                        </div>
                    ))}
                </div>

                <div className="max-w-md mx-auto mb-6">
                    <label htmlFor="num-questions" className="block text-lg font-medium text-brand-text mb-2">
                        Number of Questions: <span className="font-bold text-brand-primary">{numQuestions}</span>
                    </label>
                    <input
                        id="num-questions"
                        type="range"
                        min="5"
                        max={questionData.length}
                        step="1"
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(Number(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                    />
                    <div className="flex justify-between text-xs text-brand-text-secondary mt-1">
                        <span>5</span>
                        <span>{questionData.length}</span>
                    </div>
                </div>

                <button onClick={startQuiz} className="btn btn-primary bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold py-3 px-8 rounded-lg text-lg shadow-md hover:shadow-lg transition-shadow">
                    Start {modeDetails[quizMode].title}
                </button>
            </Card>
        );
    };

    const renderPracticeQuestion = () => {
        if (quizQuestions.length === 0) return null;
        const question = quizQuestions[currentQuestionIndex];
        const userAnswer = userAnswers[currentQuestionIndex];
        const progress = ((currentQuestionIndex) / quizQuestions.length) * 100;

        return (
            <div>
                <Card className="mb-4">
                    <div className="flex justify-between items-center mb-4">
                        <span className="font-semibold text-brand-text">Practice Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                        <span className="font-semibold text-brand-primary">Score: {score}/{currentQuestionIndex + (isPracticeAnswered ? 1 : 0)}</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-brand-primary h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                </Card>

                <Card>
                    <p className="text-lg font-semibold mb-4">{question.stem}</p>
                    <div className="space-y-3">
                        {question.options.map((opt, i) => {
                            const optionLetter = String.fromCharCode(65 + i);
                            const isCorrectAnswer = optionLetter === question.answer;
                            const isSelected = optionLetter === userAnswer;
                            let classes = 'flex items-center p-3 border rounded-lg transition-all duration-200 ';
                            
                            if (isPracticeAnswered) {
                                if (isCorrectAnswer) classes += 'bg-green-900/50 border-green-700 text-white font-bold';
                                else if (isSelected) classes += 'bg-red-900/50 border-red-700 text-white line-through';
                                else classes += 'bg-gray-800/60 border-brand-border opacity-70';
                            } else {
                                classes += 'cursor-pointer hover:bg-gray-700 hover:border-gray-500 border-brand-border';
                            }

                            return (
                                <button key={i} onClick={() => !isPracticeAnswered && handlePracticeAnswer(optionLetter)} disabled={isPracticeAnswered} className={`${classes} w-full text-left`}>
                                    <span className="font-bold mr-3">{optionLetter}.</span>
                                    <span>{opt}</span>
                                </button>
                            );
                        })}
                    </div>

                    {isPracticeAnswered && (
                        <div className="mt-4 pt-4 border-t border-brand-border animate-fade-in">
                            <Citation question={question} wrapperClass="" />
                            <div className="flex justify-end mt-6">
                                {currentQuestionIndex < quizQuestions.length - 1 ? (
                                    <button onClick={nextPracticeQuestion} className="btn btn-primary bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold py-2 px-6 rounded-lg">
                                        Next Question
                                    </button>
                                ) : (
                                    <button onClick={finishQuiz} className="btn btn-secondary bg-brand-secondary hover:bg-brand-secondary-dark text-white font-semibold py-2 px-6 rounded-lg">
                                        Finish & View Results
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        );
    };

    const renderExamOrTimedQuestion = () => {
        if (quizQuestions.length === 0) return null;
        const question = quizQuestions[currentQuestionIndex];
        const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;

        return (
            <div>
                <Card className="mb-4">
                    <div className="flex justify-between items-center mb-4">
                        <span className="font-semibold text-brand-text">Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                        {quizMode === 'timed' && (
                            <span className={`font-bold text-lg tabular-nums p-2 rounded ${timeLeft < 60 ? 'text-red-400 animate-pulse' : 'text-brand-secondary'}`}>
                                ⏱️ {formatTime(timeLeft)}
                            </span>
                        )}
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                </Card>

                <Card>
                    <p className="text-lg font-semibold mb-4">{question.stem}</p>
                    <fieldset>
                        <legend className="sr-only">Choose an answer</legend>
                        <div className="space-y-3">
                            {question.options.map((opt, i) => {
                                const optionLetter = String.fromCharCode(65 + i);
                                return (
                                    <label key={i} className="flex items-center p-3 border border-brand-border rounded-lg cursor-pointer hover:bg-gray-800 transition-colors has-[:checked]:bg-blue-900/50 has-[:checked]:border-blue-400">
                                        <input
                                            type="radio"
                                            name={`quiz-option-${question.id}`}
                                            value={optionLetter}
                                            checked={userAnswers[currentQuestionIndex] === optionLetter}
                                            onChange={() => handleAnswerSelect(optionLetter)}
                                            className="mr-3 h-4 w-4 text-brand-primary focus:ring-brand-primary"
                                        />
                                        <span>{optionLetter}. {opt}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>
                </Card>

                <div className="flex justify-between mt-6">
                    <button onClick={() => navigateQuestion('prev')} disabled={currentQuestionIndex === 0} className="btn bg-gray-600 text-gray-100 hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-2 px-6 rounded-lg">
                        Previous
                    </button>
                    {currentQuestionIndex === quizQuestions.length - 1 ? (
                        <button onClick={finishQuiz} className="btn btn-secondary bg-brand-secondary hover:bg-brand-secondary-dark text-white font-semibold py-2 px-6 rounded-lg">
                            Finish Quiz
                        </button>
                    ) : (
                        <button onClick={() => navigateQuestion('next')} className="btn btn-primary bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold py-2 px-6 rounded-lg">
                            Next
                        </button>
                    )}
                </div>
            </div>
        );
    };
    
    const renderActiveQuiz = () => {
        switch(quizMode) {
            case 'practice': return renderPracticeQuestion();
            case 'exam':
            case 'timed':
                return renderExamOrTimedQuestion();
            default:
                return null;
        }
    }

    const renderResults = () => {
        const percentage = quizQuestions.length > 0 ? ((score / quizQuestions.length) * 100).toFixed(1) : "0.0";
        const allStats = getStats();
        return (
            <Card>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Quiz Complete!</h2>
                    <p className={`text-5xl font-bold my-4 ${parseFloat(percentage) >= 75 ? 'text-green-400' : 'text-red-400'}`}>
                        {percentage}%
                    </p>
                    <p className="text-xl text-brand-text">You answered {score} out of {quizQuestions.length} questions correctly.</p>
                     {quizMode === 'timed' && timeLeft <= 0 && <p className="text-lg text-red-400 mt-2">Time ran out!</p>}
                    <button onClick={restartQuiz} className="btn btn-primary bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold py-2 px-6 rounded-lg mt-6">
                        Take Another Quiz
                    </button>
                </div>
                <h3 className="text-2xl font-bold border-t border-brand-border pt-6 mt-6 mb-4">Review Your Answers</h3>
                <div className="space-y-6">
                    {quizQuestions.map((q, i) => {
                        const userAnswer = userAnswers[i];
                        const isCorrect = q.answer === userAnswer;
                        const qStats = allStats[String(q.id)];
                        const total = qStats ? qStats.correct + qStats.incorrect : 0;
                        const accuracy = total > 0 ? ((qStats.correct / total) * 100).toFixed(0) : '0';

                        return (
                            <div key={q.id} className={`p-4 border rounded-lg ${!userAnswer ? 'bg-gray-800/50 border-gray-700' : isCorrect ? 'bg-green-900/50 border-green-700' : 'bg-red-900/50 border-red-700'}`}>
                                <p className="font-semibold mb-2">Q{q.id}: {q.stem}</p>
                                <div className="space-y-2">
                                    {q.options.map((opt, j) => {
                                        const optionLetter = String.fromCharCode(65 + j);
                                        let classes = 'p-2 rounded ';
                                        if (optionLetter === q.answer) classes += 'bg-green-500/40 font-bold';
                                        else if (optionLetter === userAnswer && !isCorrect) classes += 'bg-red-500/40 line-through';
                                        else classes += 'bg-gray-700';
                                        return <p key={j} className={classes}>{optionLetter}. {opt}</p>;
                                    })}
                                </div>
                                <p className="mt-2 text-sm">Your answer: {userAnswer || <span className="font-semibold text-brand-text-secondary">Not answered</span>}.</p>
                                <Citation question={q} />
                                {qStats && total > 0 && (
                                    <div className="mt-2 text-xs text-brand-text-secondary p-2 bg-gray-700/50 rounded">
                                        <strong>Lifetime Stats:</strong> Correct: {qStats.correct}, Incorrect: {qStats.incorrect} ({accuracy}% accuracy over {total} attempts).
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </Card>
        );
    };

    return (
        <section id="view-quiz" className="space-y-6">
            {quizState === 'intro' && renderIntro()}
            {quizState === 'active' && renderActiveQuiz()}
            {quizState === 'results' && renderResults()}
        </section>
    );
};

export default QuizView;