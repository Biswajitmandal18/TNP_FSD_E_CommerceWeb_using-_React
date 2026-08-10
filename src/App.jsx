import { useEffect, useMemo, useState } from 'react';

const API = 'https://dummyjson.com/products';
const couponCodes = {
  FLIP50: 0.5,
  SAVE10: 0.1,
  WELCOME20: 0.2,
};

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [coupon, setCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [productRes, categoriesRes] = await Promise.all([
          fetch(API),
          fetch(`${API}/categories`),
        ]);
        if (!productRes.ok || !categoriesRes.ok) {
          throw new Error('Unable to fetch product data');
        }
        const productData = await productRes.json();
        const categoriesData = await categoriesRes.json();
        setProducts(productData.products);
        setCategories(['all', ...categoriesData.map((category) => category.slug || category)]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let visible = products;
    if (selectedCategory !== 'all') {
      visible = visible.filter((product) => product.category === selectedCategory);
    }
    if (query) {
      visible = visible.filter((product) => {
        const tags = Array.isArray(product.tags) ? product.tags.join(' ').toLowerCase() : '';
        return (
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          tags.includes(query)
        );
      });
    }
    return visible;
  }, [products, searchQuery, selectedCategory]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return cartTotal * appliedCoupon;
  }, [cartTotal, appliedCoupon]);

  const finalTotal = useMemo(() => {
    return Math.max(0, cartTotal - discountAmount);
  }, [cartTotal, discountAmount]);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (productId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === productId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const applyCoupon = () => {
    const normalized = coupon.trim().toUpperCase();
    if (!normalized) {
      setCouponMessage('Enter a coupon code to apply.');
      return;
    }
    if (couponCodes[normalized]) {
      setAppliedCoupon(couponCodes[normalized]);
      setCouponMessage(`Coupon ${normalized} applied!`);
    } else {
      setAppliedCoupon(null);
      setCouponMessage('Invalid coupon. Try FLIP50, SAVE10, or WELCOME20.');
    }
  };

  const checkout = () => {
    if (!cart.length) {
      alert('Add products to cart before checkout.');
      return;
    }
    alert(
      `Order placed successfully! Total: ₹${finalTotal.toFixed(2)}${
        appliedCoupon ? ` (coupon applied)` : ''
      }`
    );
    setCart([]);
    setCoupon('');
    setAppliedCoupon(null);
    setCouponMessage('');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Biswajit Shop</div>
        <div className="search-bar">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for products, brands and more"
          />
          <button onClick={() => {}}>Search</button>
        </div>
        <div className="cart-summary">
          <span>{cart.length} item(s)</span>
          <span>₹{finalTotal.toFixed(2)}</span>
        </div>
      </header>

      <div className="content-grid">
        <aside className="sidebar">
          <div className="panel">
            <h2>Categories</h2>
            <ul>
              {categories.map((category) => (
                <li
                  key={category}
                  className={category === selectedCategory ? 'active' : ''}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category === 'all' ? 'All Categories' : category}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel">
            <h2>Coupon Code</h2>
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Enter coupon code"
            />
            <button onClick={applyCoupon}>Apply Coupon</button>
            {couponMessage && <p className="coupon-message">{couponMessage}</p>}
            <ul className="coupon-list">
              <li>FLIP50 - 50% off</li>
              <li>SAVE10 - 10% off</li>
              <li>WELCOME20 - 20% off</li>
            </ul>
          </div>
        </aside>

        <main className="main-content">
          <section className="hero-card">
            <div>
              <h1>Shop the best deals like Flipkart</h1>
              <p>Popular products, real-time discounts, and easy checkout.</p>
            </div>
            <div className="hero-cta">
              <button onClick={() => setSelectedCategory('all')}>View All Products</button>
            </div>
          </section>

          <section className="product-grid">
            {loading && <p>Loading products...</p>}
            {error && <p className="error">{error}</p>}
            {!loading && !error && filteredProducts.length === 0 && (
              <p>No products found. Try another search or category.</p>
            )}
            {!loading && !error && filteredProducts.map((product) => (
              <article key={product.id} className="product-card">
                <img src={product.thumbnail} alt={product.title} />
                <div className="product-info">
                  <h3>{product.title}</h3>
                  <p>{product.brand}</p>
                  <div className="price-row">
                    <span className="price">₹{product.price}</span>
                    {product.discountPercentage > 0 && (
                      <span className="discount">{product.discountPercentage}% off</span>
                    )}
                  </div>
                  <p className="rating">⭐ {product.rating.toFixed(1)}</p>
                  <button onClick={() => addToCart(product)}>Add to Cart</button>
                </div>
              </article>
            ))}
          </section>
        </main>

        <aside className="cart-panel">
          <div className="panel cart-box">
            <h2>Cart</h2>
            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <div>
                <ul className="cart-items">
                  {cart.map((item) => (
                    <li key={item.id} className="cart-item">
                      <div>
                        <strong>{item.title}</strong>
                        <p>₹{item.price} x {item.quantity}</p>
                      </div>
                      <div className="cart-controls">
                        <button onClick={() => changeQuantity(item.id, -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="cart-total">
                  <p>Subtotal: ₹{cartTotal.toFixed(2)}</p>
                  {appliedCoupon && <p>Discount: -₹{discountAmount.toFixed(2)}</p>}
                  <p className="final-total">Total: ₹{finalTotal.toFixed(2)}</p>
                </div>
                <button className="checkout-btn" onClick={checkout}>Place Order</button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
