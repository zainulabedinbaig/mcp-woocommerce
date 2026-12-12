// Read-only WooCommerce REST API client (wp-json/wc/v3).
// Only GET requests exist in this file, by design: this server can never
// change a product, an order, or anything else in a store.

export class WooClient {
  constructor({ storeUrl, consumerKey, consumerSecret, fetchImpl = fetch }) {
    if (!storeUrl || !consumerKey || !consumerSecret) {
      throw new Error(
        'Missing WooCommerce credentials. Set WOO_STORE_URL, WOO_CONSUMER_KEY and ' +
          'WOO_CONSUMER_SECRET, or run with --demo to try the sample store.',
      );
    }
    this.baseUrl = `${storeUrl.replace(/\/+$/, '')}/wp-json/wc/v3`;
    this.authHeader =
      'Basic ' + Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    this.fetchImpl = fetchImpl;
  }

  async get(path, params = {}) {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
    const response = await this.fetchImpl(url, {
      method: 'GET',
      headers: { Authorization: this.authHeader, Accept: 'application/json' },
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `WooCommerce API returned ${response.status} for ${path}. ` +
          `Check the store URL and that the API key has Read permission. ${body.slice(0, 200)}`.trim(),
      );
    }
    return response.json();
  }

  listProducts({ search, limit = 20, stockStatus } = {}) {
    return this.get('/products', {
      per_page: Math.min(Math.max(1, limit), 100),
      search,
      stock_status: stockStatus,
      orderby: 'date',
      order: 'desc',
    });
  }

  getProduct(id) {
    return this.get(`/products/${encodeURIComponent(id)}`);
  }

  listOrders({ status, limit = 20 } = {}) {
    return this.get('/orders', {
      per_page: Math.min(Math.max(1, limit), 100),
      status,
      orderby: 'date',
      order: 'desc',
    });
  }

  getOrder(id) {
    return this.get(`/orders/${encodeURIComponent(id)}`);
  }

  async allProductsForStockCheck() {
    // One page of 100 covers most small stores; stock checks are a
    // "what needs reordering" glance, not a full catalogue export.
    return this.get('/products', { per_page: 100, orderby: 'popularity', order: 'desc' });
  }

  async ordersSince(days) {
    const after = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    return this.get('/orders', { per_page: 100, after, orderby: 'date', order: 'desc' });
  }
}
