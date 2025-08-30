
import React, { useMemo } from 'react';
import Card from './Card';
import DonutChart from './DonutChart';
import { questionData } from '../constants';

const DashboardView: React.FC = () => {

    const jurisdictionData = useMemo(() => {
        const coloradoCount = questionData.filter(q => q.jurisdiction === 'Colorado').length;
        const federalCount = questionData.filter(q => q.jurisdiction === 'Federal').length;
        return [
            { name: 'Colorado', value: coloradoCount },
            { name: 'Federal', value: federalCount }
        ];
    }, []);

    const difficultyData = useMemo(() => {
        const easyCount = questionData.filter(q => q.difficulty === 'Easy').length;
        const moderateCount = questionData.filter(q => q.difficulty === 'Moderate').length;
        const hardCount = questionData.filter(q => q.difficulty === 'Hard').length;
        return [
            { name: 'Easy', value: easyCount },
            { name: 'Moderate', value: moderateCount },
            { name: 'Hard', value: hardCount }
        ];
    }, []);

    const competencyData = [
        { name: 'Area A (60%)', value: 72 },
        { name: 'Area B (25%)', value: 30 },
        { name: 'Area C (15%)', value: 18 }
    ];

    return (
        <section id="view-dashboard" className="space-y-8">
            <Card className="text-center">
                <h2 className="text-2xl font-bold mb-2">Welcome to Your Study Hub</h2>
                <p className="text-brand-text-secondary max-w-3xl mx-auto">This application is designed to help you master Colorado pharmacy law. Start with the dashboard to understand the exam's structure, test your knowledge with the interactive quiz, or dive deep into specific topics using the filterable question bank. Good luck!</p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <Card>
                    <h3 className="text-lg font-semibold text-brand-text">Competency Area A</h3>
                    <p className="text-4xl font-bold text-brand-primary">72</p>
                    <p className="text-brand-text-secondary">Practice, Pharmacist, & Patient</p>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold text-brand-text">Competency Area B</h3>
                    <p className="text-4xl font-bold text-brand-secondary">30</p>
                    <p className="text-brand-text-secondary">Institutional & Distribution</p>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold text-brand-text">Competency Area C</h3>
                    <p className="text-4xl font-bold text-brand-accent">18</p>
                    <p className="text-brand-text-secondary">General Regulatory</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                    <h3 className="text-xl font-semibold text-center mb-4">Questions by Competency Area</h3>
                    <DonutChart data={competencyData} colors={['#63B3ED', '#ED64A6', '#F6E05E']} />
                </Card>
                <Card>
                    <h3 className="text-xl font-semibold text-center mb-4">Questions by Jurisdiction</h3>
                    <DonutChart data={jurisdictionData} colors={['#4FD1C5', '#9F7AEA']} />
                </Card>
                <Card>
                    <h3 className="text-xl font-semibold text-center mb-4">Questions by Difficulty</h3>
                    <DonutChart data={difficultyData} colors={['#48BB78', '#F6E05E', '#F56565']} />
                </Card>
            </div>
        </section>
    );
};

export default DashboardView;