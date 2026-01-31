# SQL Insight Note

An interactive SQL playground showcasing 12 production-grade queries for e-commerce analytics. Runs entirely in your browser with SQLite via WebAssembly.

## Features

- **Interactive Playground** -- Write and execute SQL queries against real data
- **In-Browser Database** -- SQLite compiled to WebAssembly, no server required
- **500+ Rows** -- Realistic e-commerce data (customers, products, orders, reviews)
- **12 Showcase Queries** -- CTEs, window functions, cohort analysis, and more
- **Schema Explorer** -- Browse table structures and relationships
- **Syntax Highlighting** -- Prism.js powered SQL editor

## Tech Stack

- React 19 + TypeScript
- Vite
- sql.js (SQLite WebAssembly)
- Tailwind CSS
- Prism.js (syntax highlighting)
- Lucide React icons

## Quick Start

```bash
bun install
bun run dev
```

## Database Schema

| Table | Rows | Description |
|-------|------|-------------|
| customers | 100 | Customer profiles with segmentation |
| products | 80 | Product catalog with cost data |
| orders | 300 | Order headers with status |
| order_items | ~600 | Line items with discounts |
| payments | ~240 | Payment transactions |
| reviews | 200 | Customer product reviews |

## Showcase Queries

| # | Query | Key Techniques |
|---|-------|----------------|
| 1 | **Monthly Revenue Trend** | CTE, LAG window function, MoM growth |
| 2 | **Category Profit Margins** | Multi-table JOINs, NULLIF, calculated fields |
| 3 | **Top Customers by LTV** | Multiple CTEs, CROSS JOIN, RANK |
| 4 | **Cohort Retention** | Cohort analysis, strftime, LEFT JOIN |
| 5 | **Negative Review Analysis** | CASE expressions, conditional aggregation |
| 6 | **Time to Second Purchase** | ROW_NUMBER, PARTITION BY, julianday |
| 7 | **Payment Method Performance** | Multi-column GROUP BY, segment analysis |
| 8 | **Subcategory Ranking** | DENSE_RANK, PARTITION BY, hierarchical |
| 9 | **Customer Segment Deep Dive** | Multiple LEFT JOINs, per-customer metrics |
| 10 | **Order Status Funnel** | CROSS JOIN, percentage distribution |
| 11 | **Geographic Revenue** | Conditional JOINs, HAVING clause |
| 12 | **Cumulative Revenue** | Running total, UNBOUNDED PRECEDING |

## Project Structure

```
src/
├── components/
│   ├── Header.tsx        # Navigation with theme toggle
│   └── SqlHighlighter.tsx # Prism.js wrapper
├── context/
│   └── ThemeContext.tsx  # Dark/light mode
├── data/
│   └── queries.ts        # 12 showcase queries with explanations
├── db/
│   ├── database.ts       # sql.js initialization and query execution
│   ├── schema.ts         # Table definitions
│   └── seed.ts           # Data generation
├── pages/
│   ├── Landing.tsx       # Hero and features
│   ├── Playground.tsx    # SQL editor with syntax highlighting
│   ├── QueryLibrary.tsx  # Query cards with explanations
│   └── SchemaExplorer.tsx # Table browser
├── App.tsx               # Routing
├── main.tsx              # Entry point
└── index.css             # Tailwind + custom styles
```

## License

MIT
