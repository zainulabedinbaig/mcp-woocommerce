// Realistic sample store data for demo mode.
// Order dates are generated relative to "now" so sales_summary always
// has something sensible to report, whenever you run it.

const PRODUCTS = [
  { id: 101, name: 'Organic Cotton T-Shirt', sku: 'TEE-ORG-001', price: '24.00', regular_price: '24.00', sale_price: '', stock_status: 'instock', stock_quantity: 142, manage_stock: true, total_sales: 318, categories: [{ name: 'Clothing' }], permalink: 'https://demo-store.example.com/product/organic-cotton-t-shirt/' },
  { id: 102, name: 'Insulated Steel Bottle 750ml', sku: 'BOT-STL-750', price: '19.50', regular_price: '26.00', sale_price: '19.50', stock_status: 'instock', stock_quantity: 8, manage_stock: true, total_sales: 502, categories: [{ name: 'Accessories' }], permalink: 'https://demo-store.example.com/product/insulated-steel-bottle/' },
  { id: 103, name: 'Ceramic Pour-Over Coffee Set', sku: 'COF-CER-SET', price: '58.00', regular_price: '58.00', sale_price: '', stock_status: 'instock', stock_quantity: 37, manage_stock: true, total_sales: 121, categories: [{ name: 'Kitchen' }], permalink: 'https://demo-store.example.com/product/ceramic-pour-over-coffee-set/' },
  { id: 104, name: 'Handmade Soy Candle - Sandalwood', sku: 'CAN-SOY-SAN', price: '16.00', regular_price: '16.00', sale_price: '', stock_status: 'instock', stock_quantity: 3, manage_stock: true, total_sales: 264, categories: [{ name: 'Home' }], permalink: 'https://demo-store.example.com/product/soy-candle-sandalwood/' },
  { id: 105, name: 'Linen Throw Blanket', sku: 'BLA-LIN-130', price: '45.00', regular_price: '45.00', sale_price: '', stock_status: 'outofstock', stock_quantity: 0, manage_stock: true, total_sales: 89, categories: [{ name: 'Home' }], permalink: 'https://demo-store.example.com/product/linen-throw-blanket/' },
  { id: 106, name: 'Wireless Desk Lamp', sku: 'LAM-WRL-002', price: '39.99', regular_price: '49.99', sale_price: '39.99', stock_status: 'instock', stock_quantity: 64, manage_stock: true, total_sales: 187, categories: [{ name: 'Home' }], permalink: 'https://demo-store.example.com/product/wireless-desk-lamp/' },
  { id: 107, name: 'Recycled Notebook A5 (3-pack)', sku: 'NOT-REC-A5', price: '12.00', regular_price: '12.00', sale_price: '', stock_status: 'instock', stock_quantity: 230, manage_stock: true, total_sales: 431, categories: [{ name: 'Stationery' }], permalink: 'https://demo-store.example.com/product/recycled-notebook-a5/' },
  { id: 108, name: 'Cast Iron Skillet 26cm', sku: 'SKI-CI-26', price: '42.00', regular_price: '42.00', sale_price: '', stock_status: 'instock', stock_quantity: 5, manage_stock: true, total_sales: 76, categories: [{ name: 'Kitchen' }], permalink: 'https://demo-store.example.com/product/cast-iron-skillet/' },
  { id: 109, name: 'Merino Wool Scarf', sku: 'SCA-MER-001', price: '34.00', regular_price: '34.00', sale_price: '', stock_status: 'onbackorder', stock_quantity: 0, manage_stock: true, total_sales: 54, categories: [{ name: 'Clothing' }], permalink: 'https://demo-store.example.com/product/merino-wool-scarf/' },
  { id: 110, name: 'Bamboo Cutlery Travel Set', sku: 'CUT-BAM-TRV', price: '9.99', regular_price: '9.99', sale_price: '', stock_status: 'instock', stock_quantity: 410, manage_stock: true, total_sales: 689, categories: [{ name: 'Kitchen' }], permalink: 'https://demo-store.example.com/product/bamboo-cutlery-travel-set/' },
  { id: 111, name: 'Stoneware Dinner Plates (4-pack)', sku: 'PLA-STW-4PK', price: '52.00', regular_price: '52.00', sale_price: '', stock_status: 'instock', stock_quantity: 19, manage_stock: true, total_sales: 63, categories: [{ name: 'Kitchen' }], permalink: 'https://demo-store.example.com/product/stoneware-dinner-plates/' },
  { id: 112, name: 'Gift Card', sku: 'GIFT-CARD', price: '25.00', regular_price: '25.00', sale_price: '', stock_status: 'instock', stock_quantity: null, manage_stock: false, total_sales: 240, categories: [{ name: 'Gift Cards' }], permalink: 'https://demo-store.example.com/product/gift-card/' },
];

// [daysAgo, status, [[productId, quantity], ...]]
const ORDER_PLAN = [
  [0, 'processing', [[101, 2], [110, 1]]],
  [0, 'completed', [[102, 1], [107, 2]]],
  [1, 'completed', [[103, 1]]],
  [1, 'processing', [[104, 3], [110, 2]]],
  [2, 'completed', [[101, 1], [109, 1]]],
  [3, 'completed', [[106, 1], [107, 1]]],
  [3, 'cancelled', [[108, 1]]],
  [4, 'completed', [[102, 2], [110, 3]]],
  [5, 'completed', [[111, 1], [103, 1]]],
  [6, 'processing', [[101, 3]]],
  [7, 'completed', [[104, 2], [107, 4]]],
  [8, 'completed', [[106, 2]]],
  [9, 'completed', [[110, 5], [102, 1]]],
  [10, 'refunded', [[105, 1]]],
  [11, 'completed', [[101, 2], [104, 1]]],
  [12, 'completed', [[108, 1], [111, 1]]],
  [14, 'completed', [[103, 2]]],
  [15, 'completed', [[107, 6], [110, 2]]],
  [17, 'completed', [[102, 3]]],
  [19, 'completed', [[101, 1], [106, 1]]],
  [21, 'completed', [[104, 4]]],
  [23, 'completed', [[111, 2], [110, 1]]],
  [25, 'completed', [[101, 2], [107, 2]]],
  [28, 'completed', [[106, 1], [102, 2]]],
];

const CUSTOMERS = [
  ['Amelia', 'Hart'], ['James', 'Okafor'], ['Priya', 'Sharma'], ['Tom', 'Becker'],
  ['Sofia', 'Rossi'], ['Liam', 'Murphy'], ['Aisha', 'Khan'], ['Noah', 'Williams'],
];

export function demoProducts() {
  return structuredClone(PRODUCTS);
}

export function demoOrders(now = new Date()) {
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  return ORDER_PLAN.map(([daysAgo, status, items], index) => {
    const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const lineItems = items.map(([productId, quantity]) => {
      const product = byId.get(productId);
      const price = Number(product.price);
      return {
        product_id: productId,
        name: product.name,
        quantity,
        price,
        total: (price * quantity).toFixed(2),
      };
    });
    const total = lineItems.reduce((sum, item) => sum + Number(item.total), 0);
    const [first, last] = CUSTOMERS[index % CUSTOMERS.length];
    return {
      id: 5001 + index,
      number: String(5001 + index),
      status,
      currency: 'GBP',
      total: total.toFixed(2),
      date_created: date.toISOString(),
      billing: { first_name: first, last_name: last, email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`, city: 'Manchester', country: 'GB' },
      line_items: lineItems,
    };
  });
}
