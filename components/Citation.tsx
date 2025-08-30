import React from 'react';
import { Question } from '../types';
import AiDeepDive from './AiDeepDive';

const getCitationUrl = (citation: string): string => {
    citation = citation.trim();
    const lcCitation = citation.toLowerCase();

    // Colorado Board Rules & Legislation - Use Google search for robustness
    if (lcCitation.startsWith('rule') || lcCitation.startsWith('hb ') || lcCitation.startsWith('sb ')) {
        return `https://www.google.com/search?q=${encodeURIComponent('Colorado ' + citation)}`;
    }

    // Colorado Revised Statutes (C.R.S.) - Link to the official search
    if (citation.match(/C\.R\.S\./i)) {
        return `https://leg.colorado.gov/search/site?search=${encodeURIComponent(citation)}`;
    }

    // Code of Federal Regulations (CFR)
    const cfrMatch = citation.match(/(\d+)\s*CFR\s*§?\s*([\d\.]+)/i);
    if (cfrMatch && cfrMatch[1] && cfrMatch[2]) {
        return `https://www.ecfr.gov/current/title-${cfrMatch[1]}/section/${cfrMatch[2]}`;
    }

    // United States Code (U.S.C.)
    const uscMatch = citation.match(/(\d+)\s*U\.S\.C\.\s*§?\s*(\d+)/i);
    if (uscMatch && uscMatch[1] && uscMatch[2]) {
        return `https://www.law.cornell.edu/uscode/text/${uscMatch[1]}/${uscMatch[2]}`;
    }

    // Fallback for specifics like 'DEA Policy', 'PDMA', 'HIPAA'
    if (['dea policy', 'pdma', 'hipaa'].includes(lcCitation)) {
        return `https://www.google.com/search?q=${encodeURIComponent(citation + ' pharmacy law')}`;
    }
    
    // For things with no good link, return an empty string
    if (['co pharmacy law', 'n/a', 'general principle'].includes(lcCitation)) {
        return '';
    }

    // Default to a Google search for any other unhandled format
    return `https://www.google.com/search?q=${encodeURIComponent(citation)}`;
};


interface CitationProps {
    question: Question;
    wrapperClass?: string;
}

const Citation: React.FC<CitationProps> = ({ question, wrapperClass = "mt-2" }) => {
    const url = getCitationUrl(question.citation);

    return (
        <div className={wrapperClass}>
            <div className="p-3 bg-yellow-900/30 border-l-4 border-yellow-500 rounded text-sm">
                <p><strong>Correct Answer: {question.answer}</strong>. {question.explanation}</p>
                <p className="text-xs text-brand-text-secondary mt-1">
                    <em>Citation: </em>
                    {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-brand-secondary hover:text-brand-secondary-dark font-medium">
                            {question.citation}
                        </a>
                    ) : (
                        <span className="font-medium">{question.citation}</span>
                    )}
                </p>
            </div>
            <AiDeepDive question={question} />
        </div>
    );
};

export default Citation;