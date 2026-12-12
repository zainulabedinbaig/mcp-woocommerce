import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterLowStock, summariseSales } from '../src/sales.js';

const NOW = new Date('2026-12-12T12:00:00Z');
const daysAgo = (n) => new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000).toISOString();

function order(overrides = {}) {
  return {
    id: 1,
    status: 'completed',
    currency: 'GBP',
    total: '50.00',
    date_created: daysAgo(1),
    line_items: [{ product_id: 10, name: 'Widget', quantity: 2, total: '50.00' }],
    ...overrides,
  };
}

test('summariseSales counts revenue and average order value', () => {
  const summary = summariseSales(
    [order({ total: '50.00' }), order({ id: 2, total: '30.00', date_created: daysAgo(2) })],
    30,
    NOW,
  );
  assert.equal(summary.orders_count, 2);
  assert.equal(summary.revenue, 80);
  assert.equal(summary.average_order_value, 40);
});

test('summariseSales excludes cancelled, refunded and failed orders', () => {
  const summary = summariseSales(
    [
      order({ total: '50.00' }),
      order({ id: 2, status: 'cancelled', total: '999.00' }),
      order({ id: 3, status: 'refunded', total: '999.00' }),
      order({ id: 4, status: 'failed', total: '999.00' }),
    ],
    30,
    NOW,
  );
  assert.equal(summary.orders_count, 1);
  assert.equal(summary.revenue, 50);
});

test('summariseSales excludes orders outside the window', () => {
  const summary = summariseSales(
    [order({ date_created: daysAgo(6) }), order({ id: 2, date_created: daysAgo(40) })],
    7,
    NOW,
  );
  assert.equal(summary.orders_count, 1);
  assert.equal(summary.period_days, 7);
});

test('summariseSales ranks top products by quantity, then revenue', () => {
  const summary = summariseSales(
    [
      order({
        line_items: [
          { product_id: 10, name: 'Widget', quantity: 2, total: '50.00' },
          { product_id: 11, name: 'Gadget', quantity: 5, total: '25.00' },
        ],
      }),
      order({
        id: 2,
        line_items: [{ product_id: 10, name: 'Widget', quantity: 4, total: '100.00' }],
      }),
    ],
    30,
    NOW,
  );
  assert.equal(summary.top_products[0].name, 'Widget');
  assert.equal(summary.top_products[0].quantity_sold, 6);
  assert.equal(summary.top_products[0].revenue, 150);
  assert.equal(summary.top_products[1].name, 'Gadget');
});

test('summariseSales handles no orders without dividing by zero', () => {
  const summary = summariseSales([], 30, NOW);
  assert.equal(summary.orders_count, 0);
  assert.equal(summary.revenue, 0);
  assert.equal(summary.average_order_value, 0);
  assert.deepEqual(summary.top_products, []);
});

test('filterLowStock applies threshold, sorts ascending, skips unmanaged', () => {
  const products = [
    { id: 1, name: 'A', manage_stock: true, stock_quantity: 8 },
    { id: 2, name: 'B', manage_stock: true, stock_quantity: 50 },
    { id: 3, name: 'C', manage_stock: true, stock_quantity: 0 },
    { id: 4, name: 'Gift Card', manage_stock: false, stock_quantity: null },
    { id: 5, name: 'D', manage_stock: true, stock_quantity: 10 },
  ];
  const low = filterLowStock(products, 10);
  assert.deepEqual(low.map((p) => p.id), [3, 1, 5]);
});

test('filterLowStock with threshold 0 returns only empty stock', () => {
  const products = [
    { id: 1, manage_stock: true, stock_quantity: 0 },
    { id: 2, manage_stock: true, stock_quantity: 1 },
  ];
  assert.deepEqual(filterLowStock(products, 0).map((p) => p.id), [1]);
});
