// Demo store client with the same interface as WooClient,
// so every tool works identically with sample data and no real store.

import { demoOrders, demoProducts } from './demo-data.js';

export class DemoClient {
  listProducts({ search, limit = 20, stockStatus } = {}) {
    let products = demoProducts();
    if (search) {
      const term = String(search).toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          p.categories.some((c) => c.name.toLowerCase().includes(term)),
      );
    }
    if (stockStatus) products = products.filter((p) => p.stock_status === stockStatus);
    return Promise.resolve(products.slice(0, Math.min(Math.max(1, limit), 100)));
  }

  getProduct(id) {
    const product = demoProducts().find((p) => p.id === Number(id));
    if (!product) return Promise.reject(new Error(`No product found with id ${id}.`));
    return Promise.resolve(product);
  }

  listOrders({ status, limit = 20 } = {}) {
    let orders = demoOrders();
    if (status) orders = orders.filter((o) => o.status === status);
    return Promise.resolve(orders.slice(0, Math.min(Math.max(1, limit), 100)));
  }

  getOrder(id) {
    const order = demoOrders().find((o) => o.id === Number(id));
    if (!order) return Promise.reject(new Error(`No order found with id ${id}.`));
    return Promise.resolve(order);
  }

  allProductsForStockCheck() {
    return Promise.resolve(demoProducts());
  }

  ordersSince(days) {
    const since = Date.now() - days * 24 * 60 * 60 * 1000;
    return Promise.resolve(
      demoOrders().filter((o) => new Date(o.date_created).getTime() >= since),
    );
  }
}
