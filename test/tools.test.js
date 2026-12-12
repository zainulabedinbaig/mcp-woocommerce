import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DemoClient } from '../src/demo-client.js';
import { createToolHandlers } from '../src/tools.js';

const tools = createToolHandlers(new DemoClient());

test('list_products returns demo products with a count', async () => {
  const result = await tools.list_products({});
  assert.ok(result.count > 0);
  assert.equal(result.count, result.products.length);
  assert.ok(result.products[0].name);
  assert.ok('stock_quantity' in result.products[0]);
});

test('list_products search matches name, SKU and category', async () => {
  const byName = await tools.list_products({ search: 'candle' });
  assert.equal(byName.count, 1);
  assert.match(byName.products[0].name, /Candle/);

  const bySku = await tools.list_products({ search: 'BOT-STL' });
  assert.equal(bySku.count, 1);

  const byCategory = await tools.list_products({ search: 'kitchen' });
  assert.ok(byCategory.count >= 3);
});

test('list_products filters by stock status and respects limit', async () => {
  const out = await tools.list_products({ stock_status: 'outofstock' });
  assert.ok(out.count >= 1);
  assert.ok(out.products.every((p) => p.stock_status === 'outofstock'));

  const limited = await tools.list_products({ limit: 3 });
  assert.equal(limited.count, 3);
});

test('get_product returns one product and rejects unknown ids', async () => {
  const product = await tools.get_product({ id: 101 });
  assert.equal(product.id, 101);
  assert.match(product.name, /T-Shirt/);

  await assert.rejects(() => tools.get_product({ id: 999999 }), /No product found/);
  await assert.rejects(() => tools.get_product({}), /positive integer/);
});

test('list_orders filters by status, newest first', async () => {
  const all = await tools.list_orders({ limit: 5 });
  assert.equal(all.count, 5);
  const dates = all.orders.map((o) => new Date(o.date_created).getTime());
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a));

  const completed = await tools.list_orders({ status: 'completed' });
  assert.ok(completed.count > 0);
  assert.ok(completed.orders.every((o) => o.status === 'completed'));
});

test('get_order returns line items and customer name', async () => {
  const { orders } = await tools.list_orders({ limit: 1 });
  const order = await tools.get_order({ id: orders[0].id });
  assert.equal(order.id, orders[0].id);
  assert.ok(order.items.length > 0);
  assert.ok(order.customer.length > 0);
  await assert.rejects(() => tools.get_order({ id: 424242 }), /No order found/);
});

test('low_stock_products returns lowest first and skips unmanaged stock', async () => {
  const result = await tools.low_stock_products({ threshold: 10 });
  assert.ok(result.count > 0);
  assert.ok(result.products.every((p) => p.stock_quantity <= 10));
  const quantities = result.products.map((p) => p.stock_quantity);
  assert.deepEqual(quantities, [...quantities].sort((a, b) => a - b));
  assert.ok(!result.products.some((p) => p.name === 'Gift Card'));
});

test('sales_summary over demo data is internally consistent', async () => {
  const summary = await tools.sales_summary({ days: 30 });
  assert.equal(summary.period_days, 30);
  assert.ok(summary.orders_count > 0);
  assert.ok(summary.revenue > 0);
  const expectedAov = Math.round((summary.revenue / summary.orders_count) * 100) / 100;
  assert.equal(summary.average_order_value, expectedAov);
  assert.ok(summary.top_products.length > 0);
  assert.ok(summary.top_products[0].quantity_sold >= summary.top_products.at(-1).quantity_sold);
});
