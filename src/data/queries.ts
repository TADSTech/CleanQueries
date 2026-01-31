export interface ShowcaseQuery {
    id: string;
    title: string;
    subtitle: string;
    businessQuestion: string;
    explanation: string[];
    insight: string;
    sql: string;
    techniques: string[];
}

export const SHOWCASE_QUERIES: ShowcaseQuery[] = [
    {
        id: 'monthly-revenue',
        title: 'Monthly Revenue Trend with MoM Growth',
        subtitle: 'Track revenue patterns and identify growth acceleration or decline',
        businessQuestion: 'What is our monthly revenue trend over time, and how fast are we growing month-over-month?',
        explanation: [
            'Understanding revenue trajectory is fundamental to business health. This query calculates monthly revenue totals and computes month-over-month growth rates, enabling leadership to identify trends before they become critical.',
            'The query uses a CTE to first aggregate payments by month, then applies a LAG window function to compare each month against its predecessor. The growth rate calculation handles edge cases where previous month revenue might be zero or null.',
        ],
        insight: 'Watch for three consecutive months of declining growth rate -- this pattern often precedes significant revenue drops and warrants immediate attention from product and marketing teams.',
        sql: `WITH monthly_revenue AS (
    SELECT
        strftime('%Y-%m', payment_date) AS revenue_month,
        SUM(amount) AS total_revenue,
        COUNT(DISTINCT order_id) AS order_count
    FROM payments
    GROUP BY strftime('%Y-%m', payment_date)
)
SELECT
    revenue_month,
    ROUND(total_revenue, 2) AS total_revenue,
    order_count,
    LAG(total_revenue) OVER (ORDER BY revenue_month) AS prev_month_revenue,
    ROUND(
        (total_revenue - LAG(total_revenue) OVER (ORDER BY revenue_month))
        * 100.0 / LAG(total_revenue) OVER (ORDER BY revenue_month),
        2
    ) AS mom_growth_pct
FROM monthly_revenue
ORDER BY revenue_month DESC;`,
        techniques: ['CTE', 'Window Function', 'LAG', 'strftime'],
    },
    {
        id: 'category-margins',
        title: 'Product Category Profit Margins',
        subtitle: 'Identify which categories drive profitability versus just revenue',
        businessQuestion: 'Which product categories have the highest profit margins, and how many orders contribute to each?',
        explanation: [
            'Revenue can be misleading -- a category generating millions in sales might actually be losing money after accounting for product costs. This query calculates true profit margins by category.',
            'By joining order items with product cost data, we compute both total revenue and total cost at the line-item level, then aggregate by category. The profit margin percentage provides a normalized metric for comparison.',
        ],
        insight: 'Categories with high revenue but margins below 20% often indicate pricing issues or supplier cost problems -- prioritize renegotiating vendor contracts for these segments.',
        sql: `SELECT
    p.category,
    COUNT(DISTINCT oi.order_id) AS total_orders,
    SUM(oi.quantity) AS units_sold,
    ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount)), 2) AS net_revenue,
    ROUND(SUM(oi.quantity * p.cost), 2) AS total_cost,
    ROUND(SUM(oi.quantity * (oi.unit_price * (1 - oi.discount) - p.cost)), 2) AS gross_profit,
    ROUND(
        SUM(oi.quantity * (oi.unit_price * (1 - oi.discount) - p.cost))
        * 100.0 / NULLIF(SUM(oi.quantity * oi.unit_price * (1 - oi.discount)), 0),
        2
    ) AS profit_margin_pct
FROM order_items oi
INNER JOIN products p ON oi.product_id = p.product_id
INNER JOIN orders o ON oi.order_id = o.order_id
WHERE o.status = 'completed'
GROUP BY p.category
ORDER BY gross_profit DESC;`,
        techniques: ['Multi-table JOIN', 'Aggregation', 'NULLIF', 'Calculated Fields'],
    },
    {
        id: 'top-customers',
        title: 'Top 10 Customers by Lifetime Value',
        subtitle: 'Identify VIP customers and benchmark their behavior against the norm',
        businessQuestion: 'Who are our top 10 customers by lifetime value, and how does their average order value compare to the company average?',
        explanation: [
            'The Pareto principle often applies -- a small percentage of customers drive disproportionate revenue. This query identifies top customers while comparing their average order value to company-wide benchmarks.',
            'The query uses a CTE to compute company-wide benchmarks, then joins with per-customer aggregations. The RANK window function calculates LTV rankings.',
        ],
        insight: 'Top customers with AOV more than 3x the company average are ideal candidates for exclusive loyalty programs and personalized outreach.',
        sql: `WITH company_benchmark AS (
    SELECT
        AVG(total_amount) AS avg_order_value,
        COUNT(*) AS total_orders
    FROM orders
    WHERE status = 'completed'
),
customer_metrics AS (
    SELECT
        c.customer_id,
        c.name,
        c.segment,
        COUNT(o.order_id) AS order_count,
        SUM(o.total_amount) AS lifetime_value,
        AVG(o.total_amount) AS customer_aov,
        MIN(o.order_date) AS first_order,
        MAX(o.order_date) AS last_order
    FROM customers c
    INNER JOIN orders o ON c.customer_id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.customer_id, c.name, c.segment
)
SELECT
    cm.customer_id,
    cm.name,
    cm.segment,
    cm.order_count,
    ROUND(cm.lifetime_value, 2) AS lifetime_value,
    ROUND(cm.customer_aov, 2) AS customer_aov,
    ROUND(cb.avg_order_value, 2) AS company_avg_aov,
    ROUND(cm.customer_aov / cb.avg_order_value, 2) AS aov_multiplier,
    RANK() OVER (ORDER BY cm.lifetime_value DESC) AS ltv_rank
FROM customer_metrics cm
CROSS JOIN company_benchmark cb
ORDER BY cm.lifetime_value DESC
LIMIT 10;`,
        techniques: ['Multiple CTEs', 'CROSS JOIN', 'RANK', 'Benchmarking'],
    },
    {
        id: 'cohort-retention',
        title: 'Customer Retention by Join Cohort',
        subtitle: 'Measure how well we retain customers over time by signup month',
        businessQuestion: 'What is our customer retention rate by cohort, showing what percentage of customers from each join month continue to make purchases?',
        explanation: [
            'Retention is the foundation of sustainable growth. This cohort analysis tracks what percentage of customers who joined in each month return to purchase in subsequent months.',
            'The query establishes each customer cohort based on join month, counts distinct purchasers, and calculates retention percentages across months since joining.',
        ],
        insight: 'If recent cohorts show lower month-2 retention than older cohorts, it may indicate degradation in customer quality from new acquisition channels.',
        sql: `WITH customer_cohort AS (
    SELECT
        customer_id,
        strftime('%Y-%m', join_date) AS cohort_month
    FROM customers
),
customer_activity AS (
    SELECT DISTINCT
        o.customer_id,
        strftime('%Y-%m', o.order_date) AS activity_month
    FROM orders o
    WHERE o.status = 'completed'
),
cohort_size AS (
    SELECT
        cohort_month,
        COUNT(DISTINCT customer_id) AS cohort_customers
    FROM customer_cohort
    GROUP BY cohort_month
)
SELECT
    cc.cohort_month,
    cs.cohort_customers,
    COUNT(DISTINCT ca.customer_id) AS active_customers,
    ROUND(COUNT(DISTINCT ca.customer_id) * 100.0 / cs.cohort_customers, 1) AS activity_pct
FROM customer_cohort cc
LEFT JOIN customer_activity ca ON cc.customer_id = ca.customer_id
INNER JOIN cohort_size cs ON cc.cohort_month = cs.cohort_month
GROUP BY cc.cohort_month, cs.cohort_customers
ORDER BY cc.cohort_month DESC
LIMIT 12;`,
        techniques: ['Cohort Analysis', 'Multiple CTEs', 'strftime', 'LEFT JOIN'],
    },
    {
        id: 'product-reviews',
        title: 'Products with High Negative Review Rate',
        subtitle: 'Flag problematic products that may need discontinuation or quality review',
        businessQuestion: 'Which products have the highest rate of negative reviews (1-2 stars) and should be considered for quality review or discontinuation?',
        explanation: [
            'Customer reviews are leading indicators of product quality issues. This query identifies products with disproportionately high negative review rates, filtered to those with sufficient review volume.',
            'The query uses conditional aggregation with CASE expressions to count negative reviews separately, then calculates the percentage and adds action recommendations.',
        ],
        insight: 'Products with greater than 30% negative review rates and declining sales velocity should be candidates for discontinuation.',
        sql: `WITH product_reviews AS (
    SELECT
        p.product_id,
        p.name AS product_name,
        p.category,
        COUNT(r.review_id) AS total_reviews,
        AVG(r.rating) AS avg_rating,
        SUM(CASE WHEN r.rating <= 2 THEN 1 ELSE 0 END) AS negative_reviews,
        SUM(CASE WHEN r.rating >= 4 THEN 1 ELSE 0 END) AS positive_reviews
    FROM products p
    LEFT JOIN reviews r ON p.product_id = r.product_id
    GROUP BY p.product_id, p.name, p.category
    HAVING COUNT(r.review_id) >= 3
)
SELECT
    product_id,
    product_name,
    category,
    total_reviews,
    ROUND(avg_rating, 2) AS avg_rating,
    negative_reviews,
    ROUND(negative_reviews * 100.0 / total_reviews, 1) AS negative_rate_pct,
    CASE
        WHEN negative_reviews * 1.0 / total_reviews > 0.3 THEN 'Consider Discontinuation'
        WHEN negative_reviews * 1.0 / total_reviews > 0.2 THEN 'Quality Review Needed'
        ELSE 'Monitor'
    END AS recommended_action
FROM product_reviews
ORDER BY negative_rate_pct DESC
LIMIT 15;`,
        techniques: ['CASE Expression', 'Conditional Aggregation', 'LEFT JOIN', 'HAVING'],
    },
    {
        id: 'repeat-purchase',
        title: 'Time to Second Purchase by Country',
        subtitle: 'Measure customer re-engagement velocity across geographic segments',
        businessQuestion: 'What is the average time from first to second purchase, segmented by customer country?',
        explanation: [
            'The time between first and second purchase is critical for predicting lifetime value. Customers who return quickly are more likely to become loyal repeat buyers.',
            'We use ROW_NUMBER to identify each customers first and second orders, then calculate the date difference. Countries with longer gaps may need targeted retention campaigns.',
        ],
        insight: 'Countries where average second-purchase time exceeds 60 days benefit from targeted re-engagement email campaigns at the 30-day mark.',
        sql: `WITH customer_orders AS (
    SELECT
        c.customer_id,
        c.country,
        o.order_id,
        o.order_date,
        ROW_NUMBER() OVER (
            PARTITION BY c.customer_id
            ORDER BY o.order_date
        ) AS order_sequence
    FROM customers c
    INNER JOIN orders o ON c.customer_id = o.customer_id
    WHERE o.status = 'completed'
),
first_second AS (
    SELECT
        customer_id,
        country,
        MAX(CASE WHEN order_sequence = 1 THEN order_date END) AS first_order,
        MAX(CASE WHEN order_sequence = 2 THEN order_date END) AS second_order
    FROM customer_orders
    WHERE order_sequence <= 2
    GROUP BY customer_id, country
    HAVING MAX(CASE WHEN order_sequence = 2 THEN 1 END) = 1
)
SELECT
    country,
    COUNT(*) AS repeat_customers,
    ROUND(AVG(julianday(second_order) - julianday(first_order)), 1) AS avg_days_to_2nd,
    MIN(CAST(julianday(second_order) - julianday(first_order) AS INTEGER)) AS min_days,
    MAX(CAST(julianday(second_order) - julianday(first_order) AS INTEGER)) AS max_days
FROM first_second
GROUP BY country
HAVING COUNT(*) >= 3
ORDER BY avg_days_to_2nd;`,
        techniques: ['ROW_NUMBER', 'PARTITION BY', 'julianday', 'Pivot with CASE'],
    },
    {
        id: 'payment-method-analysis',
        title: 'Payment Method Performance Analysis',
        subtitle: 'Analyze which payment methods drive higher order values',
        businessQuestion: 'Which payment methods correlate with higher average order values, and what is the distribution across customer segments?',
        explanation: [
            'Payment method preferences often correlate with customer behavior and order size. Understanding these patterns helps optimize checkout flows and promotional strategies.',
            'This query aggregates payment data by method and customer segment, calculating average transaction values and order counts to identify high-value payment channels.',
        ],
        insight: 'Consider offering incentives for payment methods that correlate with higher AOV -- even small discounts can shift behavior toward more profitable channels.',
        sql: `SELECT
    p.method AS payment_method,
    c.segment AS customer_segment,
    COUNT(DISTINCT p.order_id) AS order_count,
    ROUND(SUM(p.amount), 2) AS total_revenue,
    ROUND(AVG(p.amount), 2) AS avg_order_value,
    ROUND(MIN(p.amount), 2) AS min_order,
    ROUND(MAX(p.amount), 2) AS max_order
FROM payments p
INNER JOIN orders o ON p.order_id = o.order_id
INNER JOIN customers c ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
GROUP BY p.method, c.segment
ORDER BY avg_order_value DESC;`,
        techniques: ['Multi-table JOIN', 'GROUP BY Multiple Columns', 'Aggregation'],
    },
    {
        id: 'product-subcategory-performance',
        title: 'Subcategory Performance Ranking',
        subtitle: 'Rank product subcategories by revenue within each category',
        businessQuestion: 'How do product subcategories rank by revenue within their parent category?',
        explanation: [
            'Understanding subcategory performance within categories helps identify opportunities for expansion or consolidation. This hierarchical view shows where to focus merchandising efforts.',
            'The query uses DENSE_RANK with PARTITION BY to rank subcategories within each category, providing relative performance context.',
        ],
        insight: 'Subcategories ranking consistently low within their category may benefit from promotional support or assortment optimization.',
        sql: `WITH subcategory_sales AS (
    SELECT
        p.category,
        p.subcategory,
        COUNT(DISTINCT oi.order_id) AS order_count,
        SUM(oi.quantity) AS units_sold,
        ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount)), 2) AS revenue
    FROM products p
    INNER JOIN order_items oi ON p.product_id = oi.product_id
    INNER JOIN orders o ON oi.order_id = o.order_id
    WHERE o.status = 'completed'
    GROUP BY p.category, p.subcategory
)
SELECT
    category,
    subcategory,
    order_count,
    units_sold,
    revenue,
    DENSE_RANK() OVER (
        PARTITION BY category
        ORDER BY revenue DESC
    ) AS category_rank
FROM subcategory_sales
ORDER BY category, category_rank;`,
        techniques: ['DENSE_RANK', 'PARTITION BY', 'CTE', 'Hierarchical Ranking'],
    },
    {
        id: 'customer-segment-analysis',
        title: 'Customer Segment Deep Dive',
        subtitle: 'Compare key metrics across customer segments',
        businessQuestion: 'How do different customer segments compare in terms of order frequency, average spend, and review engagement?',
        explanation: [
            'Customer segmentation analysis reveals behavioral differences that should inform marketing and product strategies. This query provides a comprehensive view of segment performance.',
            'By joining customers with orders and reviews, we calculate engagement metrics per segment, enabling data-driven decisions about resource allocation.',
        ],
        insight: 'Segments with high order frequency but low average spend may respond well to upsell campaigns or bundle offers.',
        sql: `SELECT
    c.segment,
    COUNT(DISTINCT c.customer_id) AS total_customers,
    COUNT(DISTINCT o.order_id) AS total_orders,
    ROUND(COUNT(DISTINCT o.order_id) * 1.0 / COUNT(DISTINCT c.customer_id), 2) AS orders_per_customer,
    ROUND(SUM(o.total_amount), 2) AS total_revenue,
    ROUND(AVG(o.total_amount), 2) AS avg_order_value,
    COUNT(DISTINCT r.review_id) AS total_reviews,
    ROUND(AVG(r.rating), 2) AS avg_review_rating
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'completed'
LEFT JOIN reviews r ON c.customer_id = r.customer_id
GROUP BY c.segment
ORDER BY total_revenue DESC;`,
        techniques: ['Multiple LEFT JOINs', 'Per-Customer Metrics', 'Conditional JOIN'],
    },
    {
        id: 'order-status-funnel',
        title: 'Order Status Funnel Analysis',
        subtitle: 'Track order conversion rates through status stages',
        businessQuestion: 'What is the distribution of orders across different statuses, and what percentage of orders complete successfully?',
        explanation: [
            'The order status funnel reveals friction points in the purchase process. High pending or cancelled rates indicate checkout or fulfillment issues.',
            'This query calculates the percentage distribution of orders by status, with completion metrics to track operational health.',
        ],
        insight: 'A cancelled rate above 5% warrants investigation into checkout UX, payment failures, or inventory availability issues.',
        sql: `WITH status_counts AS (
    SELECT
        status,
        COUNT(*) AS order_count,
        ROUND(SUM(total_amount), 2) AS potential_revenue
    FROM orders
    GROUP BY status
),
total_orders AS (
    SELECT SUM(order_count) AS total FROM status_counts
)
SELECT
    sc.status,
    sc.order_count,
    ROUND(sc.order_count * 100.0 / t.total, 1) AS percentage,
    sc.potential_revenue,
    CASE 
        WHEN sc.status = 'completed' THEN 'Revenue Captured'
        WHEN sc.status = 'cancelled' THEN 'Revenue Lost'
        ELSE 'Revenue Pending'
    END AS revenue_status
FROM status_counts sc
CROSS JOIN total_orders t
ORDER BY sc.order_count DESC;`,
        techniques: ['CTE', 'CROSS JOIN', 'Percentage Calculation', 'CASE'],
    },
    {
        id: 'geographic-revenue',
        title: 'Revenue Distribution by Geography',
        subtitle: 'Analyze sales performance across countries',
        businessQuestion: 'How is revenue distributed across different countries, and which regions show the highest customer lifetime value?',
        explanation: [
            'Geographic analysis helps prioritize market expansion and localization efforts. Understanding revenue concentration and customer value by region informs strategic decisions.',
            'This query aggregates customer and order data by country, calculating both total revenue and per-customer metrics.',
        ],
        insight: 'Countries with high AOV but low customer count represent expansion opportunities where acquisition investment may yield strong returns.',
        sql: `SELECT
    c.country,
    COUNT(DISTINCT c.customer_id) AS customer_count,
    COUNT(DISTINCT o.order_id) AS order_count,
    ROUND(SUM(o.total_amount), 2) AS total_revenue,
    ROUND(AVG(o.total_amount), 2) AS avg_order_value,
    ROUND(SUM(o.total_amount) / COUNT(DISTINCT c.customer_id), 2) AS revenue_per_customer,
    ROUND(COUNT(DISTINCT o.order_id) * 1.0 / COUNT(DISTINCT c.customer_id), 2) AS orders_per_customer
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'completed'
GROUP BY c.country
HAVING COUNT(DISTINCT o.order_id) > 0
ORDER BY total_revenue DESC;`,
        techniques: ['LEFT JOIN with Condition', 'Per-Customer Metrics', 'HAVING'],
    },
    {
        id: 'running-total-revenue',
        title: 'Cumulative Revenue Over Time',
        subtitle: 'Track running total of revenue with daily granularity',
        businessQuestion: 'What is our cumulative revenue over time, and how does daily revenue contribute to the running total?',
        explanation: [
            'Cumulative revenue analysis shows the growth trajectory and helps identify inflection points in business performance.',
            'The query uses a window function with unbounded preceding to calculate the running sum, providing both daily and cumulative views.',
        ],
        insight: 'Steep increases in the cumulative line often correlate with successful campaigns or seasonal events worth replicating.',
        sql: `WITH daily_revenue AS (
    SELECT
        DATE(payment_date) AS revenue_date,
        COUNT(DISTINCT order_id) AS daily_orders,
        ROUND(SUM(amount), 2) AS daily_revenue
    FROM payments
    GROUP BY DATE(payment_date)
)
SELECT
    revenue_date,
    daily_orders,
    daily_revenue,
    SUM(daily_revenue) OVER (
        ORDER BY revenue_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_revenue,
    SUM(daily_orders) OVER (
        ORDER BY revenue_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_orders
FROM daily_revenue
ORDER BY revenue_date;`,
        techniques: ['Running Total', 'UNBOUNDED PRECEDING', 'Window Frame', 'DATE Function'],
    },
];
