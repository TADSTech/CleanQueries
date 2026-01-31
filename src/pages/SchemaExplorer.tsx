import { useState, useEffect } from 'react';
import { Table2, Key, Hash } from 'lucide-react';
import { TABLE_INFO } from '../db/schema';
import { initDatabase, getTableRowCounts } from '../db/database';

export default function SchemaExplorer() {
    const [selectedTable, setSelectedTable] = useState(TABLE_INFO[0].name);
    const [tableCounts, setTableCounts] = useState<Record<string, number>>({});

    useEffect(() => {
        initDatabase().then(() => {
            const counts = getTableRowCounts();
            const countMap: Record<string, number> = {};
            counts.forEach(c => { countMap[c.table] = c.count; });
            setTableCounts(countMap);
        });
    }, []);

    const currentTable = TABLE_INFO.find(t => t.name === selectedTable);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
            <div className="max-w-5xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Schema Explorer</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Browse the e-commerce database structure
                    </p>
                </div>

                <div className="grid md:grid-cols-4 gap-6">
                    <div className="md:col-span-1">
                        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Tables</h3>
                            <div className="space-y-1">
                                {TABLE_INFO.map(table => (
                                    <button
                                        key={table.name}
                                        onClick={() => setSelectedTable(table.name)}
                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors
                      ${selectedTable === table.name
                                                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Table2 className="w-4 h-4" />
                                            <span className="font-mono">{table.name}</span>
                                        </div>
                                        <span className="text-xs text-gray-500">{tableCounts[table.name] ?? 0}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-3">
                        {currentTable && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="p-5 border-b border-gray-200 dark:border-gray-800">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                                            <Table2 className="w-5 h-5 text-primary-700 dark:text-primary-400" />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white font-mono">
                                                {currentTable.name}
                                            </h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-500">
                                                {currentTable.description}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-5">
                                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Columns</h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                                    <th className="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-500">Name</th>
                                                    <th className="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-500">Type</th>
                                                    <th className="text-left py-2 font-medium text-gray-500 dark:text-gray-500">Key</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                                {currentTable.columns.map(col => (
                                                    <tr key={col.name}>
                                                        <td className="py-3 pr-4">
                                                            <code className="text-gray-900 dark:text-white">{col.name}</code>
                                                        </td>
                                                        <td className="py-3 pr-4">
                                                            <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono text-gray-600 dark:text-gray-400">
                                                                {col.type}
                                                            </span>
                                                        </td>
                                                        <td className="py-3">
                                                            {col.pk && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-yellow-100 dark:bg-yellow-900/30 text-xs font-medium text-yellow-700 dark:text-yellow-400">
                                                                    <Key className="w-3 h-3" />
                                                                    PK
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="p-5 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-200 dark:border-gray-800">
                                    <div className="flex items-center gap-6 text-sm">
                                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                                            <Hash className="w-4 h-4" />
                                            <span>{tableCounts[currentTable.name] ?? 0} rows</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                                            <Table2 className="w-4 h-4" />
                                            <span>{currentTable.columns.length} columns</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
