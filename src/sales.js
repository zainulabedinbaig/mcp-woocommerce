// Pure sales maths, shared by demo mode and the real store client.
// Kept dependency-free and side-effect-free so it is trivial to test.

const EXCLUDED_STATUSES = new Set(['cancelled', 'refunded', 'failed', 'trash']);

function round2(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Summarise orders created within the last `days` days.
 * Cancelled, refunded and failed orders never count as revenue.
 */
export function summariseSales(orders, days = 30, now = new Date()) {
  const windowDays = Math.max(1, Math.floor(days) || 30);
  const since = new Date(now.getTime() - windowDays * 24 * 60 * 60 * 1000);

  const included = orders.filter((order) => {
    if (EXCLUDED_STATUSES.has(order.status)) return false;
    const created = new Date(order.date_created);
    return !Number.isNaN(created.getTime()) && created >= since && created <= now;
  });

  const revenue = included.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const ordersCount = included.length;

  const byProduct = new Map();
  for (const order of included) {
    for (const item of order.line_items || []) {
      const key = item.product_id ?? item.name;
      const entry = byProduct.get(key) || {
        product_id: item.product_id ?? null,
        name: item.name,
        quantity_sold: 0,
        revenue: 0,
      };
      entry.quantity_sold += Number(item.quantity) || 0;
      entry.revenue += Number(item.total) || 0;
      byProduct.set(key, entry);
    }
  }

  const topProducts = [...byProduct.values()]
    .map((entry) => ({ ...entry, revenue: round2(entry.revenue) }))
    .sort((a, b) => b.quantity_sold - a.quantity_sold || b.revenue - a.revenue)
    .slice(0, 5);

  return {
    period_days: windowDays,
    since: since.toISOString(),
    orders_count: ordersCount,
    revenue: round2(revenue),
    average_order_value: ordersCount ? round2(revenue / ordersCount) : 0,
    currency: included[0]?.currency || 'GBP',
    top_products: topProducts,
  };
}

/**
 * Products at or below the stock threshold.
 * Products that do not manage stock (gift cards, digital goods) are skipped,
 * because a null quantity there does not mean "running out".
 */
export function filterLowStock(products, threshold = 10) {
  const limit = Math.max(0, Math.floor(threshold ?? 10));
  return products
    .filter((p) => p.manage_stock && p.stock_quantity !== null && p.stock_quantity !== undefined)
    .filter((p) => Number(p.stock_quantity) <= limit)
    .sort((a, b) => Number(a.stock_quantity) - Number(b.stock_quantity));
}
