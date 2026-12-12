// Tool definitions and handlers. Every tool is read-only.

import { filterLowStock, summariseSales } from './sales.js';

function summariseProduct(p) {
  return {
    id: p.id,
    name: p.name,
    sku: p.sku,
    price: p.price,
    regular_price: p.regular_price,
    sale_price: p.sale_price || null,
    stock_status: p.stock_status,
    stock_quantity: p.stock_quantity,
    total_sales: p.total_sales,
    categories: (p.categories || []).map((c) => c.name),
    permalink: p.permalink,
  };
}

function summariseOrder(o) {
  return {
    id: o.id,
    number: o.number,
    status: o.status,
    currency: o.currency,
    total: o.total,
    date_created: o.date_created,
    customer: o.billing
      ? `${o.billing.first_name || ''} ${o.billing.last_name || ''}`.trim()
      : null,
    items: (o.line_items || []).map((item) => ({
      product_id: item.product_id,
      name: item.name,
      quantity: item.quantity,
      total: item.total,
    })),
  };
}

function requireId(args, toolName) {
  const id = Number(args?.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`${toolName} needs a positive integer "id".`);
  }
  return id;
}

export const TOOL_DEFINITIONS = [
  {
    name: 'list_products',
    description:
      'List products in the WooCommerce store. Optionally search by name, SKU or category, ' +
      'and filter by stock status. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', description: 'Search term for product name, SKU or category.' },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 20, description: 'Maximum products to return.' },
        stock_status: {
          type: 'string',
          enum: ['instock', 'outofstock', 'onbackorder'],
          description: 'Only return products with this stock status.',
        },
      },
    },
  },
  {
    name: 'get_product',
    description: 'Get full details for one product by its ID. Read-only.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'integer', description: 'Product ID.' } },
      required: ['id'],
    },
  },
  {
    name: 'list_orders',
    description:
      'List recent orders, newest first. Optionally filter by status ' +
      '(pending, processing, on-hold, completed, cancelled, refunded, failed). Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'Order status to filter by.' },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 20, description: 'Maximum orders to return.' },
      },
    },
  },
  {
    name: 'get_order',
    description: 'Get full details for one order by its ID, including line items. Read-only.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'integer', description: 'Order ID.' } },
      required: ['id'],
    },
  },
  {
    name: 'low_stock_products',
    description:
      'List products at or below a stock threshold, lowest first, so the owner knows ' +
      'what to reorder. Products that do not manage stock are ignored. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        threshold: { type: 'integer', minimum: 0, default: 10, description: 'Stock level at or below which a product counts as low.' },
      },
    },
  },
  {
    name: 'sales_summary',
    description:
      'Sales summary for the last N days: order count, revenue, average order value and ' +
      'top products by quantity sold. Cancelled, refunded and failed orders are excluded. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        days: { type: 'integer', minimum: 1, maximum: 365, default: 30, description: 'Number of days to look back.' },
      },
    },
  },
];

export function createToolHandlers(client) {
  return {
    async list_products(args = {}) {
      const products = await client.listProducts({
        search: args.search,
        limit: args.limit ?? 20,
        stockStatus: args.stock_status,
      });
      return { count: products.length, products: products.map(summariseProduct) };
    },

    async get_product(args = {}) {
      const product = await client.getProduct(requireId(args, 'get_product'));
      return summariseProduct(product);
    },

    async list_orders(args = {}) {
      const orders = await client.listOrders({ status: args.status, limit: args.limit ?? 20 });
      return { count: orders.length, orders: orders.map(summariseOrder) };
    },

    async get_order(args = {}) {
      const order = await client.getOrder(requireId(args, 'get_order'));
      return summariseOrder(order);
    },

    async low_stock_products(args = {}) {
      const threshold = args.threshold ?? 10;
      const products = await client.allProductsForStockCheck();
      const low = filterLowStock(products, threshold);
      return { threshold, count: low.length, products: low.map(summariseProduct) };
    },

    async sales_summary(args = {}) {
      const days = Math.min(Math.max(1, args.days ?? 30), 365);
      const orders = await client.ordersSince(days);
      return summariseSales(orders, days);
    },
  };
}
