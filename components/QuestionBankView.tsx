import React, { useState, useMemo } from 'react';
import { questionData } from '../constants';
import { Question, FilterState, QuestionStats } from '../types';
import Card from './Card';
import { getStats } from '../stats';
import Citation from './Citation';

// Helper component for displaying a single question with stats
const AccordionItem: React.FC<{ question: Question, stats: QuestionStats | undefined }> = ({ question, stats }) => {
    const [isOpen, setIsOpen] = useState(false);

    const total = stats ? stats.correct + stats.incorrect : 0;
    const accuracy = total > 0 ? Math.round((stats.correct / total) * 100) : 0;

    let accuracyBadgeClass = '';
    if (total > 0) {
        if (accuracy >= 75) accuracyBadgeClass = 'text-green-300 bg-green-900/50';
        else if (accuracy >= 50) accuracyBadgeClass = 'text-yellow-300 bg-yellow-900/50';
        else accuracyBadgeClass = 'text-red-300 bg-red-900/50';
    }

    return (
        <Card className="transition-all duration-300">
            <div
                className="flex justify-between items-center cursor-pointer gap-4"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-controls={`question-details-${question.id}`}
            >
                <p className="font-semibold pr-4 flex-grow">Q{question.id}: {question.stem}</p>
                <div className="flex items-center gap-4 flex-shrink-0">
                    {total > 0 && (
                        <div className={`text-sm font-semibold px-2 py-1 rounded ${accuracyBadgeClass}`}>
                            {accuracy}%
                        </div>
                    )}
                    <span className={`text-2xl transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                        ▼
                    </span>
                </div>
            </div>
            {isOpen && (
                <div id={`question-details-${question.id}`} className="mt-4 border-t border-brand-border pt-4 space-y-3 animate-fade-in">
                    <div className="space-y-2">
                        {question.options.map((opt, i) => {
                            const optionLetter = String.fromCharCode(65 + i);
                            const isCorrect = optionLetter === question.answer;
                            return (
                                <p key={i} className={`p-2 rounded ${isCorrect ? 'bg-green-900/50 text-green-300 font-semibold' : 'bg-brand-background'}`}>
                                    {optionLetter}. {opt}
                                </p>
                            );
                        })}
                    </div>
                    <Citation question={question} wrapperClass="text-sm" />
                     {total > 0 && stats ? (
                         <div className="mt-2 text-sm text-brand-text-secondary p-2 bg-brand-background rounded">
                            <strong>Lifetime Stats:</strong> You've answered this correctly {stats.correct} times and incorrectly {stats.incorrect} times across {total} total attempts.
                        </div>
                    ) : (
                         <div className="mt-2 text-sm text-brand-text-secondary p-2 bg-brand-background rounded">
                            <strong>Lifetime Stats:</strong> Take a quiz to see your stats for this question.
                        </div>
                    )}
                </div>
            )}
        </Card>
    );
};


const QuestionBankView: React.FC = () => {
    const [filters, setFilters] = useState<FilterState>({
        competency: 'All',
        jurisdiction: 'All',
        difficulty: 'All',
        search: ''
    });

    const stats = getStats(); // Get fresh stats on each render

    const handleFilterChange = <K extends keyof FilterState>(filterType: K, value: FilterState[K]) => {
        setFilters(prev => ({ ...prev, [filterType]: value }));
    };

    const filteredQuestions = useMemo(() => {
        return questionData.filter(q => {
            const searchMatch = filters.search === '' || q.stem.toLowerCase().includes(filters.search.toLowerCase()) || String(q.id).toLowerCase().includes(filters.search.toLowerCase());
            const competencyMatch = filters.competency === 'All' || q.area === filters.competency;
            const jurisdictionMatch = filters.jurisdiction === 'All' || q.jurisdiction === filters.jurisdiction;
            const difficultyMatch = filters.difficulty === 'All' || q.difficulty === filters.difficulty;
            return searchMatch && competencyMatch && jurisdictionMatch && difficultyMatch;
        });
    }, [filters]);

    const FilterButtonGroup = <T extends string,>({ title, options, selected, onSelect }: { title: string, options: T[], selected: T, onSelect: (value: T) => void }) => (
        <div>
            <label className="font-semibold text-brand-text">{title}:</label>
            <div className="flex flex-wrap gap-2 mt-2">
                {options.map(option => (
                    <button
                        key={option}
                        onClick={() => onSelect(option)}
                        className={`px-3 py-1 text-sm rounded-full border transition-colors duration-200 ${selected === option ? 'bg-brand-primary text-white border-brand-primary' : 'bg-brand-surface text-brand-text border-brand-border hover:bg-gray-600'}`}
                    >
                        {option === 'All' ? 'All' : option.startsWith('Area') ? option : option}
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <section id="view-review" className="space-y-6">
            <Card>
                <h2 className="text-2xl font-bold mb-2 text-center">Question Bank</h2>
                <p className="text-brand-text-secondary max-w-3xl mx-auto text-center">Use the filters below to create custom study sets. Review questions by competency area, jurisdiction, or difficulty. Click on any question to reveal the correct answer and a detailed explanation with legal citations.</p>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FilterButtonGroup
                        title="Competency Area"
                        options={['All', 'A', 'B', 'C']}
                        selected={filters.competency}
                        onSelect={(v) => handleFilterChange('competency', v as FilterState['competency'])}
                    />
                    <FilterButtonGroup
                        title="Jurisdiction"
                        options={['All', 'Colorado', 'Federal']}
                        selected={filters.jurisdiction}
                        onSelect={(v) => handleFilterChange('jurisdiction', v as FilterState['jurisdiction'])}
                    />
                    <FilterButtonGroup
                        title="Difficulty"
                        options={['All', 'Easy', 'Moderate', 'Hard']}
                        selected={filters.difficulty}
                        onSelect={(v) => handleFilterChange('difficulty', v as FilterState['difficulty'])}
                    />
                    <div>
                        <label htmlFor="search-input" className="font-semibold text-brand-text">Search Questions:</label>
                        <input
                            id="search-input"
                            type="text"
                            placeholder="Search text or Q#..."
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            className="mt-2 w-full p-2 bg-brand-background border border-brand-border text-brand-text rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                        />
                    </div>
                </div>
            </Card>
            <div id="question-bank-container" className="space-y-4">
                {filteredQuestions.length > 0 ? (
                    filteredQuestions.map(q => <AccordionItem key={q.id} question={q} stats={stats[String(q.id)]} />)
                ) : (
                    <Card className="text-center text-brand-text-secondary">
                        No questions match the current filters.
                    </Card>
                )}
            </div>
        </section>
    );
};

export default QuestionBankView;