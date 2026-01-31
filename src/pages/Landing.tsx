import { Link } from 'react-router-dom';
import { Play, BookOpen, Table2, Database, Zap, Code2, ArrowRight } from 'lucide-react';

export default function Landing() {
    const features = [
        {
            icon: Database,
            title: 'In-Browser Database',
            description: 'SQLite runs entirely in your browser via WebAssembly. No server, no setup, no hosting costs.',
        },
        {
            icon: Zap,
            title: 'Real Data',
            description: '500+ rows of realistic e-commerce data: customers, products, orders, payments, and reviews.',
        },
        {
            icon: Code2,
            title: 'Production Queries',
            description: '6 showcase queries demonstrating CTEs, window functions, cohort analysis, and more.',
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
            <section className="pt-32 pb-20 px-4">
                <div className="max-w-4xl mx-auto text-center">

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                        SQL Insight Note
                    </h1>

                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
                        production-grade PostgreSQL queries solving real business problems.
                        Run them against live data in your browser.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            to="/playground"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-700 hover:bg-primary-800 text-white font-medium transition-colors shadow-lg shadow-primary-700/25"
                        >
                            <Play className="w-5 h-5" />
                            Open Playground
                            <ArrowRight className="w-4 h-4" />
                        </Link>

                        <Link
                            to="/queries"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium transition-colors"
                        >
                            <BookOpen className="w-5 h-5" />
                            View Query Library
                        </Link>
                    </div>
                </div>
            </section>

            <section className="py-20 px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-6">
                        {features.map(({ icon: Icon, title, description }) => (
                            <div
                                key={title}
                                className="p-6 rounded-2xl bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
                            >
                                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                                    <Icon className="w-6 h-6 text-primary-700 dark:text-primary-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                                <p className="text-gray-600 dark:text-gray-400">{description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        Explore the Schema
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">
                        6 interconnected tables modeling a realistic e-commerce business
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                        {['customers', 'products', 'orders', 'order_items', 'payments', 'reviews'].map(table => (
                            <Link
                                key={table}
                                to="/schema"
                                className="px-4 py-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-600 transition-colors"
                            >
                                <Table2 className="w-5 h-5 text-primary-600 dark:text-primary-400 mx-auto mb-2" />
                                <span className="text-sm font-mono text-gray-700 dark:text-gray-300">{table}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="py-8 px-4 border-t border-gray-200 dark:border-gray-800">
                <div className="max-w-4xl mx-auto text-center text-sm text-gray-500 dark:text-gray-500">
                    Built for portfolio demonstration &mdash; SQLite via sql.js (WebAssembly)
                </div>
            </footer>
        </div>
    );
}
