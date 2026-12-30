import { useMemo, useState } from "react";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "./firebase";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  User as UserIcon,
  LogOut,
  X,
} from "lucide-react";
import "./App.css";

type Product = {
  id: number;
  name: string;
  category: "Women" | "Men" | "Kids";
  price: number;
  oldPrice?: number;
  rating: number;
  badge?: string;
  image: string;
  color: string;
};

const defaultProducts: Product[] = [
  { id: 1, name: "Linen Relaxed Shirt", category: "Women", price: 48, oldPrice: 62, rating: 4.9, badge: "Best seller", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85", color: "Sand" },
  { id: 2, name: "Everyday Denim Jacket", category: "Men", price: 72, rating: 4.8, badge: "New", image: "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?auto=format&fit=crop&w=900&q=85", color: "Blue" },
  { id: 3, name: "Soft Cotton Essentials", category: "Kids", price: 29, oldPrice: 38, rating: 4.7, image: "https://images.unsplash.com/photo-1519238355482-3c5c4a5d6a7b?auto=format&fit=crop&w=900&q=85", color: "Cream" },
  { id: 4, name: "Classic Pleated Dress", category: "Women", price: 68, rating: 4.9, badge: "Trending", image: "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?auto=format&fit=crop&w=900&q=85", color: "Black" },
  { id: 5, name: "Oxford Weekend Shirt", category: "Men", price: 54, oldPrice: 66, rating: 4.6, image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85", color: "White" },
  { id: 6, name: "Sunny Day Overalls", category: "Kids", price: 35, rating: 4.8, badge: "New", image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=85", color: "Yellow" },
  { id: 7, name: "Tailored City Blazer", category: "Women", price: 89, oldPrice: 110, rating: 4.9, badge: "Limited", image: "https://images.unsplash.com/photo-1594633313593-bab3825d0caf?auto=format&fit=crop&w=900&q=85", color: "Stone" },
  { id: 8, name: "Premium Knit Polo", category: "Men", price: 58, rating: 4.7, image: "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=900&q=85", color: "Olive" },
];

function loadProducts(): Product[] {
  try {
    const saved = JSON.parse(localStorage.getItem("easyshop.products") || "null");
    if (!Array.isArray(saved)) return defaultProducts;
    return saved.map((p: Partial<Product>) => ({
      id: Number(p.id),
      name: String(p.name || "Easy Shop Product"),
      category: (p.category === "Men" || p.category === "Kids" ? p.category : "Women"),
      price: Number(p.price || 0),
      oldPrice: p.oldPrice,
      rating: Number(p.rating || 4.8),
      badge: p.badge || "New",
      image: String(p.image || defaultProducts[0].image),
      color: String(p.color || "New"),
    }));
  } catch {
    return defaultProducts;
  }
}

const categories = [
  { name: "Women", note: "Effortless everyday style", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85" },
  { name: "Men", note: "Modern essentials", image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1000&q=85" },
  { name: "Kids", note: "Playful, soft and comfy", image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=85" },
];

function App() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const products = useMemo(loadProducts, []);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [liked, setLiked] = useState<number[]>([]);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => onAuthStateChanged(auth, setCurrentUser), []);

  const visible = useMemo(() => products.filter((p) =>
    (category === "All" || p.category === category) &&
    p.name.toLowerCase().includes(query.toLowerCase())
  ), [category, query]);

  const cartCount = Object.values(cart).reduce((sum, value) => sum + value, 0);
  const cartTotal = products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0);

  function addToCart(product: Product) {
    setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
    setNotice(`${product.name} added to your bag`);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function changeQty(id: number, delta: number) {
    setCart((current) => {
      const next = (current[id] || 0) + delta;
      const updated = { ...current };
      if (next <= 0) delete updated[id];
      else updated[id] = next;
      return updated;
    });
  }

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  }

  function signOutUser() {
    void signOut(auth).then(() => {
      setProfileOpen(false);
      setNotice("Signed out of Easy Shop");
      window.setTimeout(() => setNotice(""), 2200);
    });
  }

  return (
    <div className="shop">
      {notice && <div className="toast"><Check size={18} />{notice}</div>}
      <div className="topbar">Free delivery on orders over $75 · Easy 30-day returns</div>
      <header className="header">
        <button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu"><Menu /></button>
        <button className="brand" onClick={() => scrollTo("home")}><span>easy</span> shop<span className="brand-dot">.</span></button>
        <nav className={menuOpen ? "nav open" : "nav"}>
          <button onClick={() => scrollTo("home")}>Home</button>
          <button onClick={() => scrollTo("shop")}>New in</button>
          <button onClick={() => scrollTo("categories")}>Collections</button>
          <button onClick={() => scrollTo("story")}>Our story</button>
        </nav>
        <div className="header-actions">
          <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search products" /></label>
          <button className="icon-button" aria-label="Open wishlist" onClick={() => setWishlistOpen(true)}><Heart /><span className="count">{liked.length}</span></button>
          {currentUser ? <div className="profile-menu">
            <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
              <span>{(currentUser.displayName || currentUser.email || "B").charAt(0).toUpperCase()}</span>
              <b>{currentUser.displayName || currentUser.email?.split("@")[0] || "Buyer"}</b>
              <ChevronDown size={15} />
            </button>
            {profileOpen && <div className="profile-dropdown">
              <div><small>Signed in as</small><b>{currentUser.email}</b></div>
              <button onClick={() => { setProfileOpen(false); scrollTo("shop"); }}><UserIcon /> My shopping</button>
              <button onClick={signOutUser}><LogOut /> Sign out</button>
            </div>}
          </div> : <button className="login-link" onClick={() => navigate("/login")}>Sign in</button>}
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label="Open shopping bag"><ShoppingBag /><span>Bag</span><b>{cartCount}</b></button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={16} /> The new everyday collection</p>
            <h1>Wear what<br /><em>feels like you.</em></h1>
            <p className="hero-text">Thoughtfully made clothes for real life—comfortable, versatile and easy to love.</p>
            <div className="hero-buttons">
              <button className="primary" onClick={() => scrollTo("shop")}>Shop new arrivals <ArrowRight size={19} /></button>
              <button className="text-button" onClick={() => scrollTo("categories")}>Explore collections</button>
            </div>
            <div className="hero-proof"><div className="faces"><span>JS</span><span>AM</span><span>RK</span></div><div><b>4.9 <Star size={14} fill="currentColor" /></b><small>Loved by 12,000+ customers</small></div></div>
          </div>
          <div className="hero-image">
            <img src="https://images.unsplash.com/photo-1529139513065-3c9f3ea9e2a9?auto=format&fit=crop&w=1400&q=90" alt="Woman wearing a relaxed neutral outfit" />
            <div className="hero-card"><span>New season</span><b>Soft layers,<br />easy days.</b><button onClick={() => scrollTo("shop")}><ArrowRight /></button></div>
          </div>
        </section>

        <section className="benefits">
          <div><Truck /><span><b>Free delivery</b><small>On orders over $75</small></span></div>
          <div><Check /><span><b>Easy returns</b><small>30-day hassle-free returns</small></span></div>
          <div><Sparkles /><span><b>Better materials</b><small>Chosen for comfort & quality</small></span></div>
        </section>

        <section className="section" id="categories">
          <div className="section-heading"><div><p className="eyebrow">Find your style</p><h2>Shop by collection</h2></div><button className="text-button" onClick={() => { setCategory("All"); scrollTo("shop"); }}>View all <ArrowRight size={17} /></button></div>
          <div className="category-grid">
            {categories.map((c) => <button className="category-card" key={c.name} onClick={() => { setCategory(c.name); scrollTo("shop"); }}><img src={c.image} alt={`${c.name} clothing collection`} /><span><small>{c.note}</small><b>Shop {c.name}</b><ArrowRight /></span></button>)}
          </div>
        </section>

        <section className="section shop-section" id="shop">
          <div className="section-heading">
            <div><p className="eyebrow">Fresh for you</p><h2>New & noteworthy</h2></div>
            <div className="filters">
              {["All", "Women", "Men", "Kids"].map((c) => <button className={category === c ? "active" : ""} key={c} onClick={() => setCategory(c)}>{c}</button>)}
            </div>
          </div>
          {visible.length ? <div className="product-grid">{visible.map((p) => <article className="product-card" key={p.id}>
            <div className="product-image"><img src={p.image} alt={p.name} />{p.badge && <span className="badge">{p.badge}</span>}<button className={liked.includes(p.id) ? "heart liked" : "heart"} onClick={() => setLiked((v) => v.includes(p.id) ? v.filter((x) => x !== p.id) : [...v, p.id])}><Heart fill={liked.includes(p.id) ? "currentColor" : "none"} /></button><button className="quick-add" onClick={() => addToCart(p)}>Add to bag <Plus size={18} /></button></div>
            <button className="product-info" onClick={() => setSelected(p)}><small>{p.category} · {p.color}</small><b>{p.name}</b><span><strong>${p.price}</strong>{p.oldPrice && <del>${p.oldPrice}</del>}<em><Star size={13} fill="currentColor" /> {p.rating}</em></span></button>
          </article>)}</div> : <div className="empty"><Search /><h3>No pieces found</h3><p>Try another search or collection.</p></div>}
        </section>

        <section className="story" id="story">
          <div className="story-image"><img src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85" alt="Clothing rack in a bright studio" /></div>
          <div className="story-copy"><p className="eyebrow">The Easy Shop way</p><h2>Less fuss.<br />More you.</h2><p>We believe getting dressed should feel simple. Our collections are built around comfortable fabrics, thoughtful details and pieces that work together—so you can spend less time deciding and more time living.</p><button className="text-button">Read our story <ArrowRight size={18} /></button><div className="story-stats"><span><b>12k+</b><small>happy customers</small></span><span><b>30-day</b><small>easy returns</small></span><span><b>4.9/5</b><small>average rating</small></span></div></div>
        </section>

        <section className="newsletter"><div><p className="eyebrow">Stay in the loop</p><h2>A little style in your inbox.</h2><p>New drops, useful styling notes and 10% off your first order.</p></div><form onSubmit={(e) => { e.preventDefault(); setNotice("Welcome to Easy Shop! Check your inbox."); window.setTimeout(() => setNotice(""), 2600); }}><input required type="email" placeholder="Enter your email address" /><button>Get 10% off <ArrowRight size={18} /></button></form></section>
      </main>

      <footer className="footer"><div className="footer-brand"><button className="brand" onClick={() => scrollTo("home")}><span>easy</span> shop<span className="brand-dot">.</span></button><p>Easy clothes for everyday people.<br />Simple style, made to feel good.</p></div><div><b>Shop</b><button onClick={() => { setCategory("Women"); scrollTo("shop"); }}>Women</button><button onClick={() => { setCategory("Men"); scrollTo("shop"); }}>Men</button><button onClick={() => { setCategory("Kids"); scrollTo("shop"); }}>Kids</button></div><div><b>Help</b><button>Delivery & returns</button><button>Size guide</button><button>Contact us</button></div><div><b>Follow</b><button>Instagram</button><button>TikTok</button><button>Pinterest</button></div><small>© 2026 Easy Shop. Made for easy days.</small></footer>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="product-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}><X /></button><img src={selected.image} alt={selected.name} /><div><p className="eyebrow">{selected.category} · {selected.color}</p><h2>{selected.name}</h2><p className="modal-rating"><Star fill="currentColor" /> {selected.rating} · 128 reviews</p><p>Soft, easy-wearing fabric with a relaxed fit made for all-day comfort. Designed to look good with almost everything you already own.</p><div className="modal-price">${selected.price} {selected.oldPrice && <del>${selected.oldPrice}</del>}</div><label>Size <ChevronDown size={16} /></label><div className="sizes">{["XS", "S", "M", "L", "XL"].map((s) => <button key={s}>{s}</button>)}</div><button className="primary modal-add" onClick={() => { addToCart(selected); setSelected(null); }}>Add to bag · ${selected.price}</button></div></div></div>}

      {cartOpen && <div className="cart-backdrop" onClick={() => setCartOpen(false)}><aside className="cart" onClick={(e) => e.stopPropagation()}><header><div><p className="eyebrow">Your selection</p><h2>Shopping bag <span>{cartCount}</span></h2></div><button onClick={() => setCartOpen(false)}><X /></button></header>{cartCount ? <><div className="cart-items">{products.filter((p) => cart[p.id]).map((p) => <div className="cart-item" key={p.id}><img src={p.image} alt={p.name} /><div><b>{p.name}</b><small>{p.category} · {p.color}</small><strong>${p.price}</strong><div className="qty"><button onClick={() => changeQty(p.id, -1)}><Minus /></button><span>{cart[p.id]}</span><button onClick={() => changeQty(p.id, 1)}><Plus /></button></div></div></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>${cartTotal.toFixed(2)}</b></div><div><span>Delivery</span><b>{cartTotal >= 75 ? "Free" : "$6.00"}</b></div><div className="total"><span>Total</span><b>${(cartTotal + (cartTotal >= 75 ? 0 : 6)).toFixed(2)}</b></div><button className="primary" onClick={() => setNotice("Checkout is ready to connect to your payment provider.")}>Secure checkout <ArrowRight /></button><small><Truck /> Free delivery over $75</small></div></> : <div className="empty-cart"><ShoppingBag /><h3>Your bag is empty</h3><p>Time to find something easy to love.</p><button className="primary" onClick={() => { setCartOpen(false); scrollTo("shop"); }}>Start shopping</button></div>}</aside></div>}

      {wishlistOpen && <div className="wishlist-backdrop" onClick={() => setWishlistOpen(false)}><aside className="wishlist" onClick={(e) => e.stopPropagation()}><header><div><p className="eyebrow">Saved for later</p><h2>My wishlist <span>{liked.length}</span></h2></div><button onClick={() => setWishlistOpen(false)}><X /></button></header>{liked.length ? <div className="wishlist-items">{products.filter((p) => liked.includes(p.id)).map((p) => <div className="wishlist-item" key={p.id}><img src={p.image} alt={p.name} /><div><small>{p.category} · {p.color}</small><b>{p.name}</b><strong>${p.price}</strong><div><button className="wishlist-add" onClick={() => addToCart(p)}>Add to bag <Plus /></button><button className="wishlist-remove" onClick={() => setLiked((v) => v.filter((id) => id !== p.id))}><X /> Remove</button></div></div></div>)}</div> : <div className="empty-wishlist"><Heart /><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><button className="primary" onClick={() => { setWishlistOpen(false); scrollTo("shop"); }}>Explore products</button></div>}</aside></div>}
    </div>
  );
}

export default App;
