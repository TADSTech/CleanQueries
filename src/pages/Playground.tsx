import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Clock, AlertCircle, Loader2, Copy, Check, ChevronDown } from 'lucide-react';
import { initDatabase, executeQuery, isQueryError, QueryResult, getTableRowCounts } from '../db/database';
import { SHOWCASE_QUERIES } from '../data/queries';
import Prism from 'prismjs';
import 'prismjs/components/prism-sql';
import 'prismjs/themes/prism-tomorrow.css';

const DEFAULT_QUERY = `-- Try one of these queries or write your own!
-- Select from: customers, products, orders, order_items, payments, reviews

SELECT 
    c.name,
    c.country,
    COUNT(o.order_id) AS total_orders,
    ROUND(SUM(o.total_amount), 2) AS total_spent
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id
ORDER BY total_spent DESC
LIMIT 10;`;

export default function Playground() {
    const [sql, setSql] = useState(DEFAULT_QUERY);
    const [result, setResult] = useState<QueryResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [dbReady, setDbReady] = useState(false);
    const [tableCounts, setTableCounts] = useState<{ table: string; count: number }[]>([]);
    const [copied, setCopied] = useState(false);
    const [showQuickLoad, setShowQuickLoad] = useState(false);

    const highlightRef = useRef<HTMLPreElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        initDatabase().then(() => {
            setDbReady(true);
            setTableCounts(getTableRowCounts());
        }).catch(err => {
            console.error('Database init failed:', err);
        });
    }, []);

    useEffect(() => {
        if (highlightRef.current) {
            const codeEl = highlightRef.current.querySelector('code');
            if (codeEl) {
                codeEl.textContent = sql;
                Prism.highlightElement(codeEl);
            }
        }
    }, [sql]);

    const syncScroll = () => {
        if (textareaRef.current && highlightRef.current) {
            highlightRef.current.scrollTop = textareaRef.current.scrollTop;
            highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
        }
    };

    const runQuery = useCallback(() => {
        if (!dbReady || !sql.trim()) return;

        setLoading(true);
        setError(null);

        setTimeout(() => {
            const queryResult = executeQuery(sql);

            if (isQueryError(queryResult)) {
                setError(queryResult.message);
                setResult(null);
            } else {
                setResult(queryResult);
                setError(null);
            }
            setLoading(false);
        }, 50);
    }, [sql, dbReady]);

    const loadShowcaseQuery = (querySql: string) => {
        setSql(querySql);
        setResult(null);
        setError(null);
        setShowQuickLoad(false);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(sql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SQL Playground</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Run queries against the in-browser database
                        </p>
                    </div>

                    {dbReady ? (
                        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            Database ready
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading database...
                        </div>
                    )}
                </div>

                <div className="grid lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1 space-y-4">
                        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Tables</h3>
                            <div className="space-y-2">
                                {tableCounts.length > 0 ? tableCounts.map(({ table, count }) => (
                                    <div key={table} className="flex items-center justify-between text-sm">
                                        <code className="text-primary-600 dark:text-primary-400">{table}</code>
                                        <span className="text-gray-500 dark:text-gray-500">{count} rows</span>
                                    </div>
                                )) : (
                                    <div className="text-sm text-gray-400">Loading...</div>
                                )}
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                            <button
                                onClick={() => setShowQuickLoad(!showQuickLoad)}
                                className="w-full flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
                            >
                                Quick Load ({SHOWCASE_QUERIES.length} queries)
                                <ChevronDown className={`w-4 h-4 transition-transform ${showQuickLoad ? 'rotate-180' : ''}`} />
                            </button>
                            {showQuickLoad && (
                                <div className="space-y-1 max-h-64 overflow-y-auto">
                                    {SHOWCASE_QUERIES.map((q, i) => (
                                        <button
                                            key={q.id}
                                            onClick={() => loadShowcaseQuery(q.sql)}
                                            className="w-full text-left px-3 py-2 rounded-lg text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                        >
                                            <span className="text-primary-600 dark:text-primary-400 font-medium">{i + 1}.</span> {q.title}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {!showQuickLoad && (
                                <div className="space-y-1">
                                    {SHOWCASE_QUERIES.slice(0, 4).map(q => (
                                        <button
                                            key={q.id}
                                            onClick={() => loadShowcaseQuery(q.sql)}
                                            className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors truncate"
                                        >
                                            {q.title}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-3 space-y-4">
                        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Query Editor
                                    <span className="text-xs text-gray-500 ml-2">Ctrl+Enter to run</span>
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={copyToClipboard}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                        {copied ? 'Copied!' : 'Copy'}
                                    </button>
                                    <button
                                        onClick={runQuery}
                                        disabled={!dbReady || loading}
                                        className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-primary-700 hover:bg-primary-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Play className="w-4 h-4" />
                                        )}
                                        Run Query
                                    </button>
                                </div>
                            </div>

                            <div className="relative h-72">
                                <pre
                                    ref={highlightRef}
                                    className="absolute inset-0 p-4 m-0 overflow-auto pointer-events-none bg-gray-950"
                                    aria-hidden="true"
                                >
                                    <code className="language-sql !text-sm !leading-6 font-mono whitespace-pre-wrap break-words">
                                        {sql}
                                    </code>
                                </pre>
                                <textarea
                                    ref={textareaRef}
                                    value={sql}
                                    onChange={(e) => setSql(e.target.value)}
                                    onScroll={syncScroll}
                                    onKeyDown={(e) => {
                                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                                            e.preventDefault();
                                            runQuery();
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full p-4 font-mono text-sm leading-6 bg-transparent text-transparent caret-white focus:outline-none resize-none"
                                    placeholder="Write your SQL query here..."
                                    spellCheck={false}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-red-800 dark:text-red-400">Query Error</p>
                                    <p className="text-sm text-red-600 dark:text-red-300 mt-1 font-mono">{error}</p>
                                </div>
                            </div>
                        )}

                        {result && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Results ({result.rowCount} rows)
                                    </span>
                                    <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-500">
                                        <Clock className="w-4 h-4" />
                                        {result.executionTime}ms
                                    </div>
                                </div>

                                <div className="overflow-x-auto max-h-96">
                                    {result.columns.length > 0 ? (
                                        <table className="w-full text-sm">
                                            <thead className="bg-gray-50 dark:bg-gray-800/50 sticky top-0">
                                                <tr>
                                                    {result.columns.map((col, i) => (
                                                        <th key={i} className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                                            {col}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                                {result.values.map((row, i) => (
                                                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/30">
                                                        {row.map((cell, j) => (
                                                            <td key={j} className="px-4 py-2 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                                                {cell === null ? <span className="text-gray-400 italic">null</span> : String(cell)}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="p-8 text-center text-gray-500 dark:text-gray-500">
                                            Query executed successfully with no results
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
