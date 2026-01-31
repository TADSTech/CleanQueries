import { SCHEMA_SQL } from './schema';
import { generateSeedSQL } from './seed';

interface SqlJsDatabase {
    run: (sql: string) => void;
    exec: (sql: string) => { columns: string[]; values: unknown[][] }[];
}

interface SqlJsStatic {
    Database: new () => SqlJsDatabase;
}

declare global {
    interface Window {
        initSqlJs: (config?: { locateFile?: (file: string) => string }) => Promise<SqlJsStatic>;
    }
}

let db: SqlJsDatabase | null = null;
let initPromise: Promise<void> | null = null;

export interface QueryResult {
    columns: string[];
    values: (string | number | null)[][];
    rowCount: number;
    executionTime: number;
}

export interface QueryError {
    message: string;
}

function loadSqlJsScript(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (typeof window.initSqlJs === 'function') {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://sql.js.org/dist/sql-wasm.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load sql.js'));
        document.head.appendChild(script);
    });
}

export async function initDatabase(): Promise<void> {
    if (db) return;
    if (initPromise) return initPromise;

    initPromise = (async () => {
        try {
            await loadSqlJsScript();

            const SQL = await window.initSqlJs({
                locateFile: (file: string) => `https://sql.js.org/dist/${file}`
            });

            db = new SQL.Database();
            db.run(SCHEMA_SQL);

            const seedSQL = generateSeedSQL();
            const statements = seedSQL.split(';').filter(s => s.trim());
            for (const stmt of statements) {
                if (stmt.trim()) {
                    db.run(stmt + ';');
                }
            }

            console.log('[SQL Insight] Database initialized with', statements.length, 'seed statements');
        } catch (error) {
            console.error('[SQL Insight] Failed to initialize database:', error);
            initPromise = null;
            throw error;
        }
    })();

    return initPromise;
}

export function executeQuery(sql: string): QueryResult | QueryError {
    if (!db) {
        return { message: 'Database not initialized. Please refresh the page.' };
    }

    const start = performance.now();

    try {
        const results = db.exec(sql);
        const executionTime = Math.round((performance.now() - start) * 100) / 100;

        if (results.length === 0) {
            return {
                columns: [],
                values: [],
                rowCount: 0,
                executionTime
            };
        }

        const result = results[0];
        return {
            columns: result.columns,
            values: result.values as (string | number | null)[][],
            rowCount: result.values.length,
            executionTime
        };
    } catch (error) {
        return {
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

export function isQueryError(result: QueryResult | QueryError): result is QueryError {
    return 'message' in result;
}

export function getTableRowCounts(): { table: string; count: number }[] {
    if (!db) return [];

    const tables = ['customers', 'products', 'orders', 'order_items', 'payments', 'reviews'];
    return tables.map(table => {
        try {
            const result = db!.exec(`SELECT COUNT(*) FROM ${table}`);
            return {
                table,
                count: result[0]?.values[0]?.[0] as number ?? 0
            };
        } catch {
            return { table, count: 0 };
        }
    });
}

export function isDatabaseReady(): boolean {
    return db !== null;
}
