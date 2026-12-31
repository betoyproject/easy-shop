import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../firebase';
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
} from 'lucide-react';
import HeroSlider from '../components/HeroSlider';

type Product = {
    id: number;
    name: string;
    category: 'Women' | 'Men' | 'Kids';
    price: number;
    oldPrice?: number;
    rating: number;
    badge?: string;
    image: string;
    color: string;
};

const img = (id: string, w = 900, q = 85) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

const defaultProducts: Product[] = [
    {
        id: 1,
        name: 'Linen Relaxed Shirt',
        category: 'Women',
        price: 48,
        oldPrice: 62,
        rating: 4.9,
        badge: 'Best seller',
        image: img('1594633312681-425c7b97ccd1'),
        color: 'Sand',
    },
    {
        id: 2,
        name: 'Everyday Denim Jacket',
        category: 'Men',
        price: 72,
        rating: 4.8,
        badge: 'New',
        image: img('1523205771623-e0faa4d2813d'),
        color: 'Blue',
    },
    {
        id: 3,
        name: 'Soft Cotton Essentials',
        category: 'Kids',
        price: 29,
        oldPrice: 38,
        rating: 4.7,
        image: img('1519238355482-3c5c4a5d6a7b'),
        color: 'Cream',
    },
    {
        id: 4,
        name: 'Classic Pleated Dress',
        category: 'Women',
        price: 68,
        rating: 4.9,
        badge: 'Trending',
        image: img('1572804013427-4d7ca7268217'),
        color: 'Black',
    },
    {
        id: 5,
        name: 'Oxford Weekend Shirt',
        category: 'Men',
        price: 54,
        oldPrice: 66,
        rating: 4.6,
        image: img('1602810318383-e386cc2a3ccf'),
        color: 'White',
    },
    {
        id: 6,
        name: 'Sunny Day Overalls',
        category: 'Kids',
        price: 35,
        rating: 4.8,
        badge: 'New',
        image: img('1596755389378-c31d21fd1273'),
        color: 'Yellow',
    },
    {
        id: 7,
        name: 'Tailored City Blazer',
        category: 'Women',
        price: 89,
        oldPrice: 110,
        rating: 4.9,
        badge: 'Limited',
        image: img('1594633313593-bab3825d0caf'),
        color: 'Stone',
    },
    {
        id: 8,
        name: 'Premium Knit Polo',
        category: 'Men',
        price: 58,
        rating: 4.7,
        image: img('1626497764746-6dc36546b388'),
        color: 'Olive',
    },
];

function loadProducts(): Product[] {
    try {
        const saved = JSON.parse(
            localStorage.getItem('easyshop.products') || 'null',
        );
        if (!Array.isArray(saved)) return defaultProducts;
        return saved.map((p: Partial<Product>) => ({
            id: Number(p.id),
            name: String(p.name || 'Easy Shop Product'),
            category:
                p.category === 'Men' || p.category === 'Kids'
                    ? p.category
                    : 'Women',
            price: Number(p.price || 0),
            oldPrice: p.oldPrice,
            rating: Number(p.rating || 4.8),
            badge: p.badge || 'New',
            image: String(p.image || defaultProducts[0].image),
            color: String(p.color || 'New'),
        }));
    } catch {
        return defaultProducts;
    }
}

const categories = [
    {
        name: 'Women',
        note: 'Effortless everyday style',
        image: img('1483985988355-763728e1935b', 1000),
    },
    {
        name: 'Men',
        note: 'Modern essentials',
        image: img('1617137968427-85924c800a22', 1000),
    },
    {
        name: 'Kids',
        note: 'Playful, soft and comfy',
        image: img('1503454537195-1dcabb73ffb9', 1000),
    },
];

// Shared class strings
const primary =
    'inline-flex items-center justify-center gap-2 rounded-none bg-stone-900 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-700';
const textBtn =
    'inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:text-blue-700';
const eyebrow = 'mb-3 flex items-center gap-2 text-sm font-semibold text-blue-400';
const h2 = 'font-serif text-3xl leading-tight md:text-5xl';
const section = 'mx-auto scroll-mt-20 px-6 py-6 md:px-16 md:py-12';
const sectionHead = 'mb-8 flex flex-wrap items-end justify-between gap-4';
const iconBtn =
    'relative grid size-10 place-items-center rounded-full hover:bg-stone-100 cursor-pointer';
const overlay = 'fixed inset-0 z-50 bg-black/40';
const drawer = 'ml-auto flex h-full w-full max-w-md flex-col bg-white p-6';
const emptyBox =
    'flex flex-col items-center gap-3 py-20 text-center text-stone-500 [&>svg]:size-10';

function App() {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [profileOpen, setProfileOpen] = useState(false);
    const products = useMemo(loadProducts, []);
    const [category, setCategory] = useState('All');
    const [query, setQuery] = useState('');
    const [cartOpen, setCartOpen] = useState(false);
    const [wishlistOpen, setWishlistOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [selected, setSelected] = useState<Product | null>(null);
    const [liked, setLiked] = useState<number[]>([]);
    const [cart, setCart] = useState<Record<number, number>>({});
    const [notice, setNotice] = useState('');

    useEffect(() => onAuthStateChanged(auth, setCurrentUser), []);

    const visible = useMemo(
        () =>
            products.filter(
                (p) =>
                    (category === 'All' || p.category === category) &&
                    p.name.toLowerCase().includes(query.toLowerCase()),
            ),
        [products, category, query],
    );

    const cartCount = Object.values(cart).reduce(
        (sum, value) => sum + value,
        0,
    );
    const cartTotal = products.reduce(
        (sum, p) => sum + (cart[p.id] || 0) * p.price,
        0,
    );

    function addToCart(product: Product) {
        setCart((current) => ({
            ...current,
            [product.id]: (current[product.id] || 0) + 1,
        }));
        setNotice(`${product.name} added to your bag`);
        window.setTimeout(() => setNotice(''), 2200);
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
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        setMenuOpen(false);
    }

    function signOutUser() {
        void signOut(auth).then(() => {
            setProfileOpen(false);
            setNotice('Signed out of Easy Shop');
            window.setTimeout(() => setNotice(''), 2200);
        });
    }

    const brand = (
        <button
            className="font-serif text-2xl font-bold tracking-tight whitespace-nowrap"
            onClick={() => scrollTo('home')}
        >
            <span className="text-blue-400">easy</span> shop
            <span className="text-black">.</span>
        </button>
    );

    return (
        <div className="min-h-screen bg-white text-stone-900">
            {notice && (
                <div
                    role="status"
                    className="fixed bottom-6 left-1/2 z-60 flex -translate-x-1/2 items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm text-white shadow-lg"
                >
                    <Check size={18} />
                    {notice}
                </div>
            )}
            <div className="bg-stone-900 px-4 py-2 text-center text-xs text-white">
                Free delivery on orders over $75 · Easy 30-day returns
            </div>

            <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-stone-200 bg-white/95 px-6 py-3 backdrop-blur md:px-16">
                <button
                    className={`${iconBtn} lg:hidden`}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Open menu"
                >
                    <Menu />
                </button>
                {brand}
                <nav
                    className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col items-start gap-4 border-b border-stone-200 bg-white p-5 text-sm font-medium lg:static lg:flex lg:flex-row lg:gap-8 lg:border-0 lg:p-0`}
                >
                    {[
                        ['Home', 'home'],
                        ['New in', 'shop'],
                        ['Collections', 'categories'],
                        ['Our story', 'story'],
                    ].map(([label, id]) => (
                        <button
                            key={id}
                            className="hover:text-orange-700"
                            onClick={() => scrollTo(id)}
                        >
                            {label}
                        </button>
                    ))}
                </nav>
                <div className="flex items-center gap-1 md:gap-3">
                    <label className="hidden items-center gap-2 rounded-none bg-stone-100 px-4 py-2 md:flex">
                        <Search size={18} />
                        <input
                            className="w-32 bg-transparent text-sm outline-none rounded-none"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search"
                            aria-label="Search products"
                        />
                    </label>
                    <button
                        className={iconBtn}
                        aria-label="Open wishlist"
                        onClick={() => setWishlistOpen(true)}
                    >
                        <Heart />
                        <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-orange-700 text-[10px] text-white">
                            {liked.length}
                        </span>
                    </button>
                    {currentUser ? (
                        <div className="relative">
                            <button
                                className="flex items-center gap-2 text-sm"
                                onClick={() => setProfileOpen(!profileOpen)}
                            >
                                <span className="grid size-8 place-items-center rounded-full bg-orange-100 font-bold text-orange-800">
                                    {(
                                        currentUser.displayName ||
                                        currentUser.email ||
                                        'B'
                                    )
                                        .charAt(0)
                                        .toUpperCase()}
                                </span>
                                <b className="hidden xl:block">
                                    {currentUser.displayName ||
                                        currentUser.email?.split('@')[0] ||
                                        'Buyer'}
                                </b>
                                <ChevronDown size={15} />
                            </button>
                            {profileOpen && (
                                <div className="absolute top-11 right-0 w-56 rounded-none border border-stone-200 bg-white p-2 text-sm shadow-xl">
                                    <div className="border-b border-stone-100 p-3">
                                        <small className="block text-stone-500">
                                            Signed in as
                                        </small>
                                        <b className="break-all">
                                            {currentUser.email}
                                        </b>
                                    </div>
                                    <button
                                        className="flex w-full items-center gap-2 rounded-lg p-3 hover:bg-stone-100 [&>svg]:size-4"
                                        onClick={() => {
                                            setProfileOpen(false);
                                            scrollTo('shop');
                                        }}
                                    >
                                        <UserIcon /> My shopping
                                    </button>
                                    <button
                                        className="flex w-full items-center gap-2 rounded-lg p-3 hover:bg-stone-100 [&>svg]:size-4"
                                        onClick={signOutUser}
                                    >
                                        <LogOut /> Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            className="text-sm font-semibold whitespace-nowrap"
                            onClick={() => navigate('/login')}
                        >
                            Sign in
                        </button>
                    )}
                    <button
                        className="flex items-center gap-2 rounded-none bg-stone-900 px-3 py-2 text-sm text-white cursor-pointer"
                        onClick={() => setCartOpen(true)}
                        aria-label="Open shopping bag"
                    >
                        <ShoppingBag size={18} />
                        <span className="hidden sm:inline">Bag</span>
                        <b>{cartCount}</b>
                    </button>
                </div>
            </header>
            <HeroSlider
                onShop={(c) => {
                    setCategory(c);
                    scrollTo('shop');
                }}
                onExplore={() => scrollTo('categories')}
            />
            <main>
                <section className="grid gap-6 border-b border-stone-200 px-6 py-8 md:grid-cols-3 md:px-16">
                    {[
                        {
                            Icon: Truck,
                            title: 'Free delivery',
                            text: 'On orders over $75',
                        },
                        {
                            Icon: Check,
                            title: 'Easy returns',
                            text: '30-day hassle-free returns',
                        },
                        {
                            Icon: Sparkles,
                            title: 'Better materials',
                            text: 'Chosen for comfort & quality',
                        },
                    ].map(({ Icon, title, text }) => (
                        <div
                            key={title}
                            className="flex items-center gap-4 md:justify-center"
                        >
                            <Icon className="text-blue-400" />
                            <span>
                                <b className="block">{title}</b>
                                <small className="text-stone-500">{text}</small>
                            </span>
                        </div>
                    ))}
                </section>

                <section className={section} id="categories">
                    <div className={sectionHead}>
                        <div>
                            <p className={eyebrow}>Find your style</p>
                            <h2 className={h2}>Shop by collection</h2>
                        </div>
                        <button
                            className={textBtn}
                            onClick={() => {
                                setCategory('All');
                                scrollTo('shop');
                            }}
                        >
                            View all <ArrowRight size={17} />
                        </button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                        {categories.map((c) => (
                            <button
                                className="group relative h-96 overflow-hidden rounded-none text-left text-white md:h-120"
                                key={c.name}
                                onClick={() => {
                                    setCategory(c.name);
                                    scrollTo('shop');
                                }}
                            >
                                <img
                                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                                    src={c.image}
                                    alt={`${c.name} clothing collection`}
                                />
                                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-black/70 to-transparent p-6">
                                    <small>{c.note}</small>
                                    <b className="text-2xl">Shop {c.name}</b>
                                    <ArrowRight />
                                </span>
                            </button>
                        ))}
                    </div>
                </section>

                <section className={section} id="shop">
                    <div className={sectionHead}>
                        <div>
                            <p className={eyebrow}>Fresh for you</p>
                            <h2 className={h2}>New &amp; noteworthy</h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {['All', 'Women', 'Men', 'Kids'].map((c) => (
                                <button
                                    className={`rounded-none cursor-pointer border px-5 py-2 text-sm ${category === c ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 hover:border-stone-900'}`}
                                    key={c}
                                    onClick={() => setCategory(c)}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                    {visible.length ? (
                        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
                            {visible.map((p) => (
                                <article className="group" key={p.id}>
                                    <div className="relative aspect-3/4 overflow-hidden rounded-xl bg-stone-100">
                                        <img
                                            className="size-full object-cover"
                                            src={p.image}
                                            alt={p.name}
                                        />
                                        {p.badge && (
                                            <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">
                                                {p.badge}
                                            </span>
                                        )}
                                        <button
                                            aria-label="Toggle wishlist"
                                            className={`absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white ${liked.includes(p.id) ? 'text-blue-600' : ''}`}
                                            onClick={() =>
                                                setLiked((v) =>
                                                    v.includes(p.id)
                                                        ? v.filter(
                                                            (x) => x !== p.id,
                                                        )
                                                        : [...v, p.id],
                                                )
                                            }
                                        >
                                            <Heart
                                                size={18}
                                                fill={
                                                    liked.includes(p.id)
                                                        ? 'currentColor'
                                                        : 'none'
                                                }
                                            />
                                        </button>
                                        <button
                                            className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-white py-2.5 text-sm font-semibold transition md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                                            onClick={() => addToCart(p)}
                                        >
                                            Add to bag <Plus size={18} />
                                        </button>
                                    </div>
                                    <button
                                        className="mt-3 flex w-full flex-col items-start text-left"
                                        onClick={() => setSelected(p)}
                                    >
                                        <small className="text-stone-500">
                                            {p.category} · {p.color}
                                        </small>
                                        <b>{p.name}</b>
                                        <span className="mt-1 flex w-full items-center gap-2">
                                            <strong>${p.price}</strong>
                                            {p.oldPrice && (
                                                <del className="text-sm text-stone-400">
                                                    ${p.oldPrice}
                                                </del>
                                            )}
                                            <em className="ml-auto flex items-center gap-1 text-sm not-italic">
                                                <Star
                                                    size={13}
                                                    fill="currentColor"
                                                />{' '}
                                                {p.rating}
                                            </em>
                                        </span>
                                    </button>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className={emptyBox}>
                            <Search />
                            <h3 className="text-xl font-semibold text-stone-900">
                                No pieces found
                            </h3>
                            <p>Try another search or collection.</p>
                        </div>
                    )}
                </section>

                <section
                    className="grid scroll-mt-20 bg-stone-100 lg:grid-cols-2"
                    id="story"
                >
                    <img
                        className="size-full max-h-160 object-cover"
                        src={img('1445205170230-053b83016050', 1200)}
                        alt="Clothing rack in a bright studio"
                    />
                    <div className="flex flex-col items-start justify-center px-6 py-16 md:px-16">
                        <p className={eyebrow}>The Easy Shop way</p>
                        <h2 className={h2}>
                            Less fuss.
                            <br />
                            More you.
                        </h2>
                        <p className="my-6 max-w-lg text-stone-600">
                            We believe getting dressed should feel simple. Our
                            collections are built around comfortable fabrics,
                            thoughtful details and pieces that work together—so
                            you can spend less time deciding and more time
                            living.
                        </p>
                        <button className={textBtn}>
                            Read our story <ArrowRight size={18} />
                        </button>
                        <div className="mt-10 flex flex-wrap gap-10">
                            {[
                                ['12k+', 'happy customers'],
                                ['30-day', 'easy returns'],
                                ['4.9/5', 'average rating'],
                            ].map(([n, l]) => (
                                <span key={l}>
                                    <b className="block font-serif text-3xl">
                                        {n}
                                    </b>
                                    <small className="text-stone-500">
                                        {l}
                                    </small>
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="flex flex-col justify-between gap-8 bg-blue-400 px-6 py-16 text-white md:px-16 lg:flex-row lg:items-center">
                    <div>
                        <p className="mb-3 text-sm font-semibold text-orange-100">
                            Stay in the loop
                        </p>
                        <h2 className={h2}>A little style in your inbox.</h2>
                        <p className="mt-3 text-orange-100">
                            New drops, useful styling notes and 10% off your
                            first order.
                        </p>
                    </div>
                    <form
                        className="flex w-full max-w-lg flex-col gap-3 sm:flex-row"
                        onSubmit={(e) => {
                            e.preventDefault();
                            setNotice(
                                'Welcome to Easy Shop! Check your inbox.',
                            );
                            window.setTimeout(() => setNotice(''), 2600);
                        }}
                    >
                        <input
                            className="min-w-0 flex-1 rounded-none bg-white px-5 py-3.5 text-stone-900"
                            required
                            type="email"
                            placeholder="Enter your email address"
                        />
                        <button className={primary}>
                            Get 10% off <ArrowRight size={18} />
                        </button>
                    </form>
                </section>
            </main>

            <footer className="grid gap-10 bg-stone-900 px-6 py-14 text-stone-300 sm:grid-cols-2 md:px-16 lg:grid-cols-[2fr_1fr_1fr_1fr]">
                <div className="[&>button]:text-white">
                    {brand}
                    <p className="mt-3 text-sm">
                        Easy clothes for everyday people.
                        <br />
                        Simple style, made to feel good.
                    </p>
                </div>
                <div className="flex flex-col items-start gap-2">
                    <b className="text-white">Shop</b>
                    {['Women', 'Men', 'Kids'].map((c) => (
                        <button
                            key={c}
                            className="hover:text-white"
                            onClick={() => {
                                setCategory(c);
                                scrollTo('shop');
                            }}
                        >
                            {c}
                        </button>
                    ))}
                </div>
                {[
                    ['Help', 'Delivery & returns', 'Size guide', 'Contact us'],
                    ['Follow', 'Instagram', 'TikTok', 'Pinterest'],
                ].map(([title, ...links]) => (
                    <div
                        key={title}
                        className="flex flex-col items-start gap-2"
                    >
                        <b className="text-white">{title}</b>
                        {links.map((l) => (
                            <button key={l} className="hover:text-white">
                                {l}
                            </button>
                        ))}
                    </div>
                ))}
                <small className="border-t border-stone-700 pt-6 sm:col-span-full">
                    © 2026 Easy Shop. Made for easy days.
                </small>
            </footer>

            {selected && (
                <div
                    className={`${overlay} grid place-items-center p-4`}
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white md:grid-cols-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white shadow"
                            aria-label="Close"
                            onClick={() => setSelected(null)}
                        >
                            <X size={18} />
                        </button>
                        <img
                            className="h-64 w-full object-cover md:h-full"
                            src={selected.image}
                            alt={selected.name}
                        />
                        <div className="flex flex-col gap-3 p-6 md:p-8">
                            <p className={eyebrow}>
                                {selected.category} · {selected.color}
                            </p>
                            <h2 className="font-serif text-3xl">
                                {selected.name}
                            </h2>
                            <p className="flex items-center gap-1 text-sm [&>svg]:size-4">
                                <Star fill="currentColor" /> {selected.rating} ·
                                128 reviews
                            </p>
                            <p className="text-stone-600">
                                Soft, easy-wearing fabric with a relaxed fit
                                made for all-day comfort. Designed to look good
                                with almost everything you already own.
                            </p>
                            <div className="text-2xl font-bold">
                                ${selected.price}{' '}
                                {selected.oldPrice && (
                                    <del className="text-base font-normal text-stone-400">
                                        ${selected.oldPrice}
                                    </del>
                                )}
                            </div>
                            <label className="flex items-center gap-1 text-sm font-semibold">
                                Size <ChevronDown size={16} />
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                                    <button
                                        className="size-10 rounded-lg border border-stone-300 text-sm hover:border-stone-900 focus:bg-stone-900 focus:text-white"
                                        key={s}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                            <button
                                className={`${primary} mt-3`}
                                onClick={() => {
                                    addToCart(selected);
                                    setSelected(null);
                                }}
                            >
                                Add to bag · ${selected.price}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {cartOpen && (
                <div className={overlay} onClick={() => setCartOpen(false)}>
                    <aside
                        className={drawer}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <header className="flex items-start justify-between border-b border-stone-200 pb-4">
                            <div>
                                <p className={eyebrow}>Your selection</p>
                                <h2 className="font-serif text-2xl">
                                    Shopping bag{' '}
                                    <span className="text-stone-400">
                                        {cartCount}
                                    </span>
                                </h2>
                            </div>
                            <button
                                aria-label="Close bag"
                                onClick={() => setCartOpen(false)}
                            >
                                <X />
                            </button>
                        </header>
                        {cartCount ? (
                            <>
                                <div className="flex-1 space-y-5 overflow-y-auto py-5">
                                    {products
                                        .filter((p) => cart[p.id])
                                        .map((p) => (
                                            <div
                                                className="flex gap-4"
                                                key={p.id}
                                            >
                                                <img
                                                    className="h-28 w-24 rounded-lg object-cover"
                                                    src={p.image}
                                                    alt={p.name}
                                                />
                                                <div className="flex flex-col">
                                                    <b>{p.name}</b>
                                                    <small className="text-stone-500">
                                                        {p.category} · {p.color}
                                                    </small>
                                                    <strong>${p.price}</strong>
                                                    <div className="mt-2 flex w-fit items-center gap-3 rounded-full border border-stone-300 px-3 py-1 [&_svg]:size-4">
                                                        <button
                                                            aria-label="Decrease quantity"
                                                            onClick={() =>
                                                                changeQty(
                                                                    p.id,
                                                                    -1,
                                                                )
                                                            }
                                                        >
                                                            <Minus />
                                                        </button>
                                                        <span>
                                                            {cart[p.id]}
                                                        </span>
                                                        <button
                                                            aria-label="Increase quantity"
                                                            onClick={() =>
                                                                changeQty(
                                                                    p.id,
                                                                    1,
                                                                )
                                                            }
                                                        >
                                                            <Plus />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                                <div className="space-y-3 border-t border-stone-200 pt-4">
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <b>${cartTotal.toFixed(2)}</b>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Delivery</span>
                                        <b>
                                            {cartTotal >= 75 ? 'Free' : '$6.00'}
                                        </b>
                                    </div>
                                    <div className="flex justify-between text-lg">
                                        <span>Total</span>
                                        <b>
                                            $
                                            {(
                                                cartTotal +
                                                (cartTotal >= 75 ? 0 : 6)
                                            ).toFixed(2)}
                                        </b>
                                    </div>
                                    <button
                                        className={`${primary} w-full`}
                                        onClick={() =>
                                            setNotice(
                                                'Checkout is ready to connect to your payment provider.',
                                            )
                                        }
                                    >
                                        Secure checkout <ArrowRight />
                                    </button>
                                    <small className="flex items-center justify-center gap-2 text-stone-500">
                                        <Truck size={16} /> Free delivery over
                                        $75
                                    </small>
                                </div>
                            </>
                        ) : (
                            <div className={emptyBox}>
                                <ShoppingBag />
                                <h3 className="text-xl font-semibold text-stone-900">
                                    Your bag is empty
                                </h3>
                                <p>Time to find something easy to love.</p>
                                <button
                                    className={primary}
                                    onClick={() => {
                                        setCartOpen(false);
                                        scrollTo('shop');
                                    }}
                                >
                                    Start shopping
                                </button>
                            </div>
                        )}
                    </aside>
                </div>
            )}

            {wishlistOpen && (
                <div className={overlay} onClick={() => setWishlistOpen(false)}>
                    <aside
                        className={drawer}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <header className="flex items-start justify-between border-b border-stone-200 pb-4">
                            <div>
                                <p className={eyebrow}>Saved for later</p>
                                <h2 className="font-serif text-2xl">
                                    My wishlist{' '}
                                    <span className="text-stone-400">
                                        {liked.length}
                                    </span>
                                </h2>
                            </div>
                            <button
                                aria-label="Close wishlist"
                                onClick={() => setWishlistOpen(false)}
                            >
                                <X />
                            </button>
                        </header>
                        {liked.length ? (
                            <div className="flex-1 space-y-5 overflow-y-auto py-5">
                                {products
                                    .filter((p) => liked.includes(p.id))
                                    .map((p) => (
                                        <div className="flex gap-4" key={p.id}>
                                            <img
                                                className="h-32 w-24 rounded-lg object-cover"
                                                src={p.image}
                                                alt={p.name}
                                            />
                                            <div className="flex flex-col">
                                                <small className="text-stone-500">
                                                    {p.category} · {p.color}
                                                </small>
                                                <b>{p.name}</b>
                                                <strong>${p.price}</strong>
                                                <div className="mt-2 flex flex-wrap gap-2 text-sm [&_svg]:size-4">
                                                    <button
                                                        className="flex items-center gap-1 rounded-full bg-stone-900 px-4 py-2 text-white"
                                                        onClick={() =>
                                                            addToCart(p)
                                                        }
                                                    >
                                                        Add to bag <Plus />
                                                    </button>
                                                    <button
                                                        className="flex items-center gap-1 px-2 text-stone-500 hover:text-blue-600"
                                                        onClick={() =>
                                                            setLiked((v) =>
                                                                v.filter(
                                                                    (id) =>
                                                                        id !==
                                                                        p.id,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        <X /> Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        ) : (
                            <div className={emptyBox}>
                                <Heart />
                                <h3 className="text-xl font-semibold text-stone-900">
                                    Your wishlist is empty
                                </h3>
                                <p>
                                    Tap the heart on any product to save it
                                    here.
                                </p>
                                <button
                                    className={primary}
                                    onClick={() => {
                                        setWishlistOpen(false);
                                        scrollTo('shop');
                                    }}
                                >
                                    Explore products
                                </button>
                            </div>
                        )}
                    </aside>
                </div>
            )}
        </div>
    );
}

export default App;
