import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Play, Copy, Check, Lightbulb } from 'lucide-react';
import { SHOWCASE_QUERIES } from '../data/queries';
import { initDatabase, executeQuery, isQueryError, QueryResult } from '../db/database';
import Prism from 'prismjs';
import 'prismjs/components/prism-sql';
import 'prismjs/themes/prism-tomorrow.css';

export default function QueryLibrary() {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [results, setResults] = useState<Record<string, QueryResult>>({});
    const [dbReady, setDbReady] = useState(false);
    const codeRefs = useRef<Record<string, HTMLElement | null>>({});

    useEffect(() => {
        initDatabase().then(() => setDbReady(true));
    }, []);

    useEffect(() => {
        if (expandedId && codeRefs.current[expandedId]) {
            Prism.highlightElement(codeRefs.current[expandedId]!);
        }
    }, [expandedId]);

    const toggle = (id: string) => {
        setExpandedId(prev => prev === id ? null : id);
    };

    const copyQuery = (id: string, sql: string) => {
        navigator.clipboard.writeText(sql);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const runQueryHere = (id: string, sql: string) => {
        if (!dbReady) return;
        const result = executeQuery(sql);
        if (!isQueryError(result)) {
            setResults(prev => ({ ...prev, [id]: result }));
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Query Library</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {SHOWCASE_QUERIES.length} production-grade queries with business explanations
                    </p>
                </div>

                <div className="space-y-4">
                    {SHOWCASE_QUERIES.map((query, index) => (
                        <div
                            key={query.id}
                            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden"
                        >
                            <button
                                onClick={() => toggle(query.id)}
                                className="w-full flex items-start gap-4 p-5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                            >
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 font-semibold text-sm">
                                    {index + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        {query.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                                        {query.subtitle}
                                    </p>
                                </div>
                                {expandedId === query.id ? (
                                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                ) : (
                                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                )}
                            </button>

                            {expandedId === query.id && (
                                <div className="border-t border-gray-200 dark:border-gray-800">
                                    <div className="p-5 space-y-4">
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Business Question
                                            </h4>
                                            <p className="text-gray-600 dark:text-gray-400">
                                                {query.businessQuestion}
                                            </p>
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                How It Works
                                            </h4>
                                            <div className="space-y-2 text-gray-600 dark:text-gray-400">
                                                {query.explanation.map((para, i) => (
                                                    <p key={i}>{para}</p>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3 p-4 rounded-lg bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
                                            <Lightbulb className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-0.5" />
                                            <p className="text-sm text-primary-800 dark:text-primary-300">
                                                <strong>Insight:</strong> {query.insight}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {query.techniques.map(tech => (
                                                <span
                                                    key={tech}
                                                    className="px-2.5 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-xs font-medium text-gray-600 dark:text-gray-400"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <div className="absolute top-3 right-3 flex gap-2 z-10">
                                            <button
                                                onClick={() => copyQuery(query.id, query.sql)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 text-xs font-medium transition-colors"
                                            >
                                                {copiedId === query.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                                {copiedId === query.id ? 'Copied!' : 'Copy'}
                                            </button>
                                            <button
                                                onClick={() => runQueryHere(query.id, query.sql)}
                                                disabled={!dbReady}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium transition-colors"
                                            >
                                                <Play className="w-3.5 h-3.5" />
                                                Run
                                            </button>
                                        </div>
                                        <pre className="p-5 bg-gray-950 overflow-x-auto text-sm">
                                            <code
                                                ref={el => { codeRefs.current[query.id] = el; }}
                                                className="language-sql font-mono whitespace-pre"
                                            >
                                                {query.sql}
                                            </code>
                                        </pre>
                                    </div>

                                    {results[query.id] && (
                                        <div className="border-t border-gray-200 dark:border-gray-800">
                                            <div className="p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Results ({results[query.id].rowCount} rows)
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {results[query.id].executionTime}ms
                                                    </span>
                                                </div>
                                                <div className="overflow-x-auto max-h-64 rounded-lg border border-gray-200 dark:border-gray-700">
                                                    <table className="w-full text-sm">
                                                        <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
                                                            <tr>
                                                                {results[query.id].columns.map((col, i) => (
                                                                    <th key={i} className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300 text-xs whitespace-nowrap">
                                                                        {col}
                                                                    </th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                                            {results[query.id].values.slice(0, 10).map((row, i) => (
                                                                <tr key={i}>
                                                                    {row.map((cell, j) => (
                                                                        <td key={j} className="px-3 py-2 text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">
                                                                            {cell === null ? <span className="text-gray-400 italic">null</span> : String(cell)}
                                                                        </td>
                                                                    ))}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {results[query.id].rowCount > 10 && (
                                                    <p className="text-xs text-gray-500 mt-2 text-center">
                                                        Showing first 10 of {results[query.id].rowCount} rows
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
