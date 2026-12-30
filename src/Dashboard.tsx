import { useEffect, useState } from "react";
import { BarChart3, Boxes, LogOut, Plus, ShoppingBag, Trash2, Users } from "lucide-react";
import { useNavigate } from "react-router";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import "./Dashboard.css";

type ManagedProduct = { id: number; name: string; category: string; price: number; image: string };
const defaults: ManagedProduct[] = [
  { id: 1, name: "Linen Relaxed Shirt", category: "Women", price: 48, image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&q=80" },
  { id: 2, name: "Everyday Denim Jacket", category: "Men", price: 72, image: "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?auto=format&fit=crop&w=400&q=80" },
  { id: 3, name: "Soft Cotton Essentials", category: "Kids", price: 29, image: "https://images.unsplash.com/photo-1519238355482-3c5c4a5d6a7b?auto=format&fit=crop&w=400&q=80" },
  { id: 4, name: "Classic Pleated Dress", category: "Women", price: 68, image: "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?auto=format&fit=crop&w=400&q=80" },
  { id: 5, name: "Oxford Weekend Shirt", category: "Men", price: 54, image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&q=80" },
  { id: 6, name: "Sunny Day Overalls", category: "Kids", price: 35, image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=400&q=80" },
  { id: 7, name: "Tailored City Blazer", category: "Women", price: 89, image: "https://images.unsplash.com/photo-1594633313593-bab3825d0caf?auto=format&fit=crop&w=400&q=80" },
  { id: 8, name: "Premium Knit Polo", category: "Men", price: 58, image: "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=400&q=80" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const session = auth.currentUser;
  const [products, setProducts] = useState<ManagedProduct[]>(() => { try { return JSON.parse(localStorage.getItem("easyshop.products") || "null") || defaults; } catch { return defaults; } });
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState(""); const [category, setCategory] = useState("Women"); const [price, setPrice] = useState("");
  useEffect(() => { if (!session) navigate("/login"); }, [navigate, session]);
  function save(next: ManagedProduct[]) { setProducts(next); localStorage.setItem("easyshop.products", JSON.stringify(next)); }
  function add(e: React.FormEvent) { e.preventDefault(); save([...products, { id: Date.now(), name, category, price: Number(price), image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=400&q=80" }]); setName(""); setPrice(""); setShowForm(false); }
  function signOutUser() { void signOut(auth).then(() => navigate("/")); }
  return <main className="dashboard"><aside><button className="brand" onClick={() => navigate("/")}><span>easy</span> shop<span className="brand-dot">.</span></button><nav><button className="active"><BarChart3 /> Overview</button><button><Boxes /> Products</button><button><ShoppingBag /> Orders</button><button><Users /> Customers</button></nav><button className="signout" onClick={signOutUser}><LogOut /> Sign out</button></aside><section className="dash-content"><header><div><p>Admin dashboard</p><h1>Good day, {session?.displayName || session?.email?.split("@")[0] || "Admin"}.</h1></div><div className="admin-avatar">EA</div></header><div className="stats"><article><span><ShoppingBag /></span><div><small>Orders today</small><b>24</b><em>+12% this week</em></div></article><article><span><BarChart3 /></span><div><small>Revenue</small><b>$2,840</b><em>+8% this week</em></div></article><article><span><Boxes /></span><div><small>Products</small><b>{products.length}</b><em>3 low in stock</em></div></article><article><span><Users /></span><div><small>Customers</small><b>1,284</b><em>+54 this month</em></div></article></div><section className="dash-panel"><div className="panel-head"><div><p>Catalog</p><h2>Product management</h2></div><button className="primary" onClick={() => setShowForm(!showForm)}><Plus /> Add product</button></div>{showForm && <form className="product-form" onSubmit={add}><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Product name" /><select value={category} onChange={(e) => setCategory(e.target.value)}><option>Women</option><option>Men</option><option>Kids</option></select><input required type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" /><button className="primary">Save product</button></form>}<div className="product-table"><div className="table-row table-head"><span>Product</span><span>Category</span><span>Price</span><span>Status</span><span></span></div>{products.map((p) => <div className="table-row" key={p.id}><span><img src={p.image} alt="" /><b>{p.name}</b></span><span>{p.category}</span><span>${p.price}</span><span><em>Active</em></span><span><button onClick={() => save(products.filter((x) => x.id !== p.id))} aria-label={`Delete ${p.name}`}><Trash2 /></button></span></div>)}</div></section><section className="dash-panel recent"><div className="panel-head"><div><p>Latest activity</p><h2>Recent orders</h2></div></div><div className="order-row"><b>#ES-1024</b><span>Sarah M.</span><span>3 items</span><strong>$148.00</strong><em>Processing</em></div><div className="order-row"><b>#ES-1023</b><span>John R.</span><span>1 item</span><strong>$72.00</strong><em>Shipped</em></div><div className="order-row"><b>#ES-1022</b><span>Kim N.</span><span>2 items</span><strong>$96.00</strong><em>Delivered</em></div></section></section></main>;
}
