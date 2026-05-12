import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './App.css';

const ADMIN_PASSWORD = '12345';
const ORDER_STORAGE_KEY = 'petal-buddy-orders';

const products = [
  {
    id: 'rose',
    name: 'Rose',
    category: 'Flower arrangement bouquet',
    price: 1500,
    variant: 'Wrapped bouquet',
    image:
      'https://images.pexels.com/photos/13475845/pexels-photo-13475845.jpeg?auto=compress&cs=tinysrgb&w=900',
    description:
      'A graceful pink rose bouquet surrounded by small white flowers and greenery, wrapped in white paper with a pink ribbon for a simple romantic finish.',
  },
  {
    id: 'carnation',
    name: 'Carnation',
    category: 'Carnation arrangement bouquet',
    price: 2500,
    variant: 'Mixed color bouquet',
    image:
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
    description:
      'A stylish arrangement of red, pink, and white carnations with fillers and greenery, wrapped with a bold ribbon for heartfelt occasions.',
  },
  {
    id: 'lily',
    name: 'Lily',
    category: 'Lily arrangement bouquet',
    price: 2500,
    variant: 'Fragrant bouquet',
    image:
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80',
    description:
      'Elegant and fragrant lilies that symbolize purity, love, beauty, and devotion, arranged for celebrations, surprises, and meaningful gifts.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower Bouquet',
    category: 'Flower Bouquet',
    price: 750,
    variant: 'Single Sunflower / Mixed with Roses / Wrapped Bouquet',
    stockStatus: 'Available',
    image:
      'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=900&q=80',
    description:
      'Bright and cheerful sunflower bouquet perfect for graduations and celebrations.',
  },
  {
    id: 'tulip',
    name: 'Tulip Arrangement',
    category: 'Floral Arrangement',
    price: 1200,
    variant: 'Pink Tulips / White Tulips / Purple Tulips',
    stockStatus: 'Pre-order Only',
    image:
      'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=900&q=80',
    description:
      'Elegant tulip flowers arranged in a vase for gifts and home decoration.',
  },
  {
    id: 'gerbera-daisy',
    name: 'Gerbera Daisy Arrangement',
    category: 'Floral Arrangement',
    price: 1000,
    variant: 'Violet, Purple, White, Mixed Colors',
    stockStatus: 'Pre-order Only',
    image:
      'https://images.pexels.com/photos/1011600/pexels-photo-1011600.jpeg?auto=compress&cs=tinysrgb&w=900',
    description:
      'Bright violet gerbera daisy flowers beautifully arranged in a vase, perfect for gifts, celebrations, and home decoration.',
  },
  {
    id: 'hydrangea',
    name: 'Hydrangea Arrangement',
    category: 'Floral Arrangement',
    price: 1500,
    variant: 'Blue, Pink, White, Purple, Mixed Colors',
    stockStatus: 'Pre-order Only',
    image:
      'https://images.pexels.com/photos/32707016/pexels-photo-32707016.jpeg?auto=compress&cs=tinysrgb&w=900',
    description:
      'Beautiful hydrangea flowers elegantly arranged in a vase, perfect for gifts, events, and home decoration. Known for their full, soft blooms that add a classy and refreshing touch.',
  },
  {
    id: 'dahlia',
    name: 'Dahlia Bouquet',
    category: 'Floral Bouquet',
    price: 1300,
    variant: 'Red, Pink, White, Yellow, Purple, Mixed Colors',
    stockStatus: 'Pre-order Only',
    image:
      'https://images.pexels.com/photos/8976493/pexels-photo-8976493.jpeg?auto=compress&cs=tinysrgb&w=900',
    description:
      'Beautiful dahlia flowers carefully wrapped into an elegant bouquet, perfect for gifts, birthdays, anniversaries, and special occasions. Known for their vibrant colors and layered petals that create a charming look.',
  },
  {
    id: 'ranunculus',
    name: 'Ranunculus Bouquet',
    category: 'Floral Bouquet',
    price: 1400,
    variant: 'Pink, White, Red, Yellow, Orange, Mixed Colors',
    stockStatus: 'Pre-order Only',
    image:
      'https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=900&q=80',
    description:
      'Elegant ranunculus flowers beautifully wrapped into a bouquet, perfect for gifts, romantic occasions, birthdays, and home decoration. Known for their delicate, layered petals and soft, charming appearance.',
  },
];

const statuses = ['Pending', 'Confirmed', 'Preparing', 'Delivered', 'Cancelled'];
const statusColors = ['#f0ad4e', '#df7898', '#7d8f69', '#5e8d73', '#8c6f79'];

const blankOrder = {
  customerName: '',
  contact: '',
  email: '',
  fulfillment: 'Delivery',
  address: '',
  productId: 'rose',
  quantity: 1,
  notes: '',
  payment: 'GCash',
  deliveryDate: '',
};

function peso(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH')}`;
}

function App() {
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [orderForm, setOrderForm] = useState(blankOrder);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const selectedProduct = products.find((product) => product.id === orderForm.productId);
  const orderTotal = selectedProduct.price * Number(orderForm.quantity || 1);

  const analytics = useMemo(() => buildAnalytics(orders), [orders]);

  function go(nextPage) {
    setPage(nextPage);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateForm(field, value) {
    setOrderForm((current) => ({ ...current, [field]: value }));
  }

  function submitOrder(event) {
    event.preventDefault();
    const product = products.find((item) => item.id === orderForm.productId);
    const newOrder = {
      id: `PB-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      ...orderForm,
      quantity: Number(orderForm.quantity),
      productName: product.name,
      total: product.price * Number(orderForm.quantity),
    };

    setOrders((current) => [newOrder, ...current]);
    setSubmittedOrder(newOrder);
    setOrderForm(blankOrder);
  }

  function updateStatus(orderId, status) {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status } : order)),
    );
  }

  function deleteOrder(orderId) {
    setOrders((current) => current.filter((order) => order.id !== orderId));
  }

  function exportCsv() {
    const rows = [
      ['Order Number', 'Date', 'Customer', 'Contact', 'Item', 'Quantity', 'Total', 'Payment', 'Address', 'Status'],
      ...orders.map((order) => [
        order.id,
        new Date(order.createdAt).toLocaleString(),
        order.customerName,
        order.contact,
        order.productName,
        order.quantity,
        order.total,
        order.payment,
        order.fulfillment === 'Pick-up' ? 'Pick-up' : order.address,
        order.status,
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'petal-buddy-orders.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function unlockAdmin(event) {
    event.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAdminUnlocked(true);
      setLoginError('');
      setPassword('');
      return;
    }
    setLoginError('Please enter the correct admin password.');
  }

  return (
    <div className="site-shell">
      <Header page={page} go={go} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main>
        {page === 'home' && <HomePage go={go} />}
        {page === 'products' && <ProductsPage go={go} />}
        {page === 'order' && (
          <OrderPage
            form={orderForm}
            selectedProduct={selectedProduct}
            total={orderTotal}
            submittedOrder={submittedOrder}
            updateForm={updateForm}
            submitOrder={submitOrder}
            startNewOrder={() => setSubmittedOrder(null)}
          />
        )}
        {page === 'admin' && (
          <AdminPage
            adminUnlocked={adminUnlocked}
            analytics={analytics}
            deleteOrder={deleteOrder}
            exportCsv={exportCsv}
            loginError={loginError}
            orders={orders}
            password={password}
            setPassword={setPassword}
            unlockAdmin={unlockAdmin}
            updateStatus={updateStatus}
          />
        )}
      </main>

      <a className="messenger-float" href="https://www.facebook.com/share/1DmBJoSQd6/" target="_blank" rel="noreferrer">
        Message
      </a>
    </div>
  );
}

function Header({ page, go, menuOpen, setMenuOpen }) {
  const links = [
    ['home', 'Home'],
    ['products', 'Products'],
    ['order', 'Order'],
    ['admin', 'Admin'],
  ];

  return (
    <header className="topbar">
      <button className="brand" onClick={() => go('home')} aria-label="Petal Buddy home">
        <span className="bee-mark" aria-hidden="true">
          <span />
        </span>
        <span>
          <strong>Petal Buddy</strong>
          <small>Floral Studio</small>
        </span>
      </button>

      <button className="menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label="Open navigation">
        <span />
        <span />
        <span />
      </button>

      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        {links.map(([key, label]) => (
          <button key={key} className={page === key ? 'active' : ''} onClick={() => go(key)}>
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}

function HomePage({ go }) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Bagumbayan, Brgy. 8 San Jose, Antique</p>
          <h1>Your buddy for every bloom</h1>
          <p>
            Creating fresh and meaningful floral arrangements for every special moment. Flowers that speak from the
            heart, prepared with warmth by Petal Buddy Floral Studio.
          </p>
          <div className="hero-actions">
            <button className="primary" onClick={() => go('order')}>
              Order Now
            </button>
            <button className="secondary" onClick={() => go('products')}>
              Shop Our Products
            </button>
          </div>
        </div>
        <div className="hero-image" aria-label="Pink flower bouquet">
          <img
            src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=1200&q=80"
            alt="Fresh pink and white floral arrangement"
          />
        </div>
      </section>

      <section className="promo-band">
        <span>Free delivery around San Jose for orders above ₱50</span>
        <span>Open Monday to Sunday, 8AM to 6PM</span>
        <span>GCash, Maya, and Cash on Delivery accepted</span>
      </section>

      <section className="section split-section">
        <div>
          <p className="eyebrow">About the studio</p>
          <h2>Homey arrangements for everyday love and big celebrations.</h2>
          <p>
            Petal Buddy Floral Studio designs bouquets that carry emotion with fresh color, thoughtful wrapping, and
            arrangements customized for birthdays, anniversaries, appreciation gifts, and just-because surprises.
          </p>
        </div>
        <div className="why-list">
          {[
            'Express emotion through flowers',
            'Create unique floral designs',
            'Customize bouquets for every occasion',
            'Bring beauty and happiness',
            'Use fresh and colorful flowers',
          ].map((item) => (
            <div key={item} className="why-item">
              <span>+</span>
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="section gallery">
        {products.map((product) => (
          <article key={product.id}>
            <img src={product.image} alt={`${product.name} bouquet`} />
            <h3>{product.name}</h3>
            <p>{product.category}</p>
          </article>
        ))}
      </section>
    </>
  );
}

function ProductsPage({ go }) {
  return (
    <section className="section">
      <div className="section-heading">
        <p className="eyebrow">Products and services</p>
        <h1>Fresh bouquets ready for meaningful moments.</h1>
      </div>
      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <img src={product.image} alt={`${product.name} bouquet`} />
            <div className="product-content">
              <p>{product.category}</p>
              <h2>{product.name}</h2>
              <span className="price">{peso(product.price)}</span>
              <p>{product.description}</p>
              <small>{product.variant}</small>
              {product.stockStatus && (
                <small className={product.stockStatus === 'Available' ? 'stock-status' : 'stock-status preorder'}>
                  {product.stockStatus}
                </small>
              )}
              <button className="primary" onClick={() => go('order')}>
                Order {product.name}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function OrderPage({ form, selectedProduct, total, submittedOrder, updateForm, submitOrder, startNewOrder }) {
  if (submittedOrder) {
    return (
      <section className="section confirmation">
        <p className="eyebrow">Order received</p>
        <h1>Thank you, {submittedOrder.customerName}!</h1>
        <p>
          Your order has been received. We will contact you within 24 hours to confirm. For urgent orders, message us on
          Facebook or call 09695737577.
        </p>
        <div className="summary-box">
          <span>Order Number</span>
          <strong>{submittedOrder.id}</strong>
          <span>Item</span>
          <strong>
            {submittedOrder.productName} x {submittedOrder.quantity}
          </strong>
          <span>Total</span>
          <strong>{peso(submittedOrder.total)}</strong>
          <span>Payment</span>
          <strong>{submittedOrder.payment}</strong>
        </div>
        <button className="primary" onClick={startNewOrder}>
          Create Another Order
        </button>
      </section>
    );
  }

  return (
    <section className="section order-layout">
      <div>
        <p className="eyebrow">Checkout</p>
        <h1>Tell us where the flowers should go.</h1>
        <p>Complete the order form and Petal Buddy will confirm your bouquet details by phone or message.</p>
      </div>

      <form className="order-form" onSubmit={submitOrder}>
        <label>
          Customer Full Name
          <input required value={form.customerName} onChange={(event) => updateForm('customerName', event.target.value)} />
        </label>
        <label>
          Contact Number
          <input required value={form.contact} onChange={(event) => updateForm('contact', event.target.value)} />
        </label>
        <label>
          Email Address
          <input type="email" value={form.email} onChange={(event) => updateForm('email', event.target.value)} />
        </label>
        <label>
          Delivery or Pick-up
          <select value={form.fulfillment} onChange={(event) => updateForm('fulfillment', event.target.value)}>
            <option>Delivery</option>
            <option>Pick-up</option>
          </select>
        </label>
        <label className="full">
          Delivery Address
          <textarea
            required={form.fulfillment === 'Delivery'}
            disabled={form.fulfillment === 'Pick-up'}
            value={form.address}
            onChange={(event) => updateForm('address', event.target.value)}
          />
        </label>
        <label>
          Product Selection
          <select value={form.productId} onChange={(event) => updateForm('productId', event.target.value)}>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} - {peso(product.price)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity
          <input
            min="1"
            type="number"
            value={form.quantity}
            onChange={(event) => updateForm('quantity', event.target.value)}
          />
        </label>
        <label>
          Payment Method
          <select value={form.payment} onChange={(event) => updateForm('payment', event.target.value)}>
            <option>GCash</option>
            <option>Maya</option>
            <option>Cash on Delivery</option>
          </select>
        </label>
        <label>
          Preferred Delivery Date
          <input type="date" value={form.deliveryDate} onChange={(event) => updateForm('deliveryDate', event.target.value)} />
        </label>
        <label className="full">
          Special Instructions
          <textarea value={form.notes} onChange={(event) => updateForm('notes', event.target.value)} />
        </label>

        <div className="checkout-total full">
          <span>
            {selectedProduct.name} x {form.quantity || 1}
          </span>
          <strong>{peso(total)}</strong>
        </div>
        <button className="primary full" type="submit">
          Submit Order
        </button>
      </form>
    </section>
  );
}

function AdminPage({
  adminUnlocked,
  analytics,
  deleteOrder,
  exportCsv,
  loginError,
  orders,
  password,
  setPassword,
  unlockAdmin,
  updateStatus,
}) {
  if (!adminUnlocked) {
    return (
      <section className="section admin-login">
        <form onSubmit={unlockAdmin}>
          <p className="eyebrow">Admin access</p>
          <h1>Petal Buddy Admin Panel</h1>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {loginError && <p className="form-error">{loginError}</p>}
          <button className="primary" type="submit">
            Unlock Dashboard
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="section admin-page">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">Admin dashboard</p>
          <h1>Orders, revenue, and bouquet trends.</h1>
        </div>
        <button className="secondary" onClick={exportCsv} disabled={!orders.length}>
          Export CSV
        </button>
      </div>

      <div className="metric-grid">
        <Metric label="Total Revenue" value={peso(analytics.totalRevenue)} />
        <Metric label="Revenue This Month" value={peso(analytics.monthRevenue)} />
        <Metric label="Total Orders" value={orders.length} />
        <Metric label="Average Order Value" value={peso(analytics.averageOrder)} />
      </div>

      <div className="chart-grid">
        <ChartPanel title="Best-Selling Products">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={analytics.bestProducts}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="quantity" fill="#df7898" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Orders by Status">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={analytics.statusData} dataKey="value" nameKey="name" innerRadius={54} outerRadius={88}>
                {analytics.statusData.map((entry, index) => (
                  <Cell key={entry.name} fill={statusColors[index % statusColors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Daily Order Volume">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={analytics.dailyOrders}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#7d8f69" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Top Customers">
          <ol className="ranked-list">
            {analytics.topCustomers.map((customer) => (
              <li key={customer.name}>
                <span>{customer.name}</span>
                <strong>{customer.count} order{customer.count > 1 ? 's' : ''}</strong>
              </li>
            ))}
          </ol>
        </ChartPanel>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Address</th>
              <th>Status</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{new Date(order.createdAt).toLocaleString()}</td>
                <td>
                  <strong>{order.customerName}</strong>
                  <small>{order.contact}</small>
                </td>
                <td>
                  {order.productName} x {order.quantity}
                </td>
                <td>{peso(order.total)}</td>
                <td>{order.payment}</td>
                <td>{order.fulfillment === 'Pick-up' ? 'Pick-up' : order.address}</td>
                <td>
                  <select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}>
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <button className="danger" onClick={() => deleteOrder(order.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!orders.length && (
              <tr>
                <td colSpan="9" className="empty-table">
                  No orders yet. Submitted checkout orders will appear here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <article className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function ChartPanel({ title, children }) {
  return (
    <article className="chart-panel">
      <h2>{title}</h2>
      {children}
    </article>
  );
}

function buildAnalytics(orders) {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${now.getMonth()}`;
  const productCounts = {};
  const statusCounts = {};
  const dailyCounts = {};
  const customerCounts = {};
  let totalRevenue = 0;
  let monthRevenue = 0;

  orders.forEach((order) => {
    const orderDate = new Date(order.createdAt);
    const orderMonth = `${orderDate.getFullYear()}-${orderDate.getMonth()}`;
    const day = orderDate.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
    totalRevenue += Number(order.total);
    monthRevenue += orderMonth === currentMonth ? Number(order.total) : 0;
    productCounts[order.productName] = (productCounts[order.productName] || 0) + Number(order.quantity);
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    dailyCounts[day] = (dailyCounts[day] || 0) + 1;
    customerCounts[order.customerName] = (customerCounts[order.customerName] || 0) + 1;
  });

  return {
    totalRevenue,
    monthRevenue,
    averageOrder: orders.length ? totalRevenue / orders.length : 0,
    bestProducts: products.map((product) => ({ name: product.name, quantity: productCounts[product.name] || 0 })),
    statusData: statuses.map((status) => ({ name: status, value: statusCounts[status] || 0 })),
    dailyOrders: Object.entries(dailyCounts).map(([date, count]) => ({ date, orders: count })),
    topCustomers:
      Object.entries(customerCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5) || [],
  };
}

export default App;
