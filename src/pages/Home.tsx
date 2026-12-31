import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowRight, Check, ChevronDown, Search, Sparkles, Star, Truck, X } from 'lucide-react';
import HeroSlider from '../components/HeroSlider';
import ProductCard, { type Product } from '../components/ProductCard';
import Header, { Brand } from '../components/layouts/ClientLayout';
import { useShop } from '../context/ShopContext';

const img = (id: string, w = 900, q = 85) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

const categories = [
    { name: 'Women', note: 'Effortless everyday style', image: img('1483985988355-763728e1935b', 1000) },
    { name: 'Men', note: 'Modern essentials', image: img('1617137968427-85924c800a22', 1000) },
    { name: 'Kids', note: 'Playful, soft and comfy', image: img('1503454537195-1dcabb73ffb9', 1000) },
];

const primary =
    'inline-flex items-center justify-center gap-2 rounded-none bg-stone-900 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-700';
const textBtn = 'inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:text-blue-700';
const eyebrow = 'mb-3 flex items-center gap-2 text-sm font-semibold text-blue-400';
const h2 = 'font-serif text-3xl leading-tight md:text-5xl';
const section = 'mx-auto scroll-mt-20 px-6 py-6 md:px-16 md:py-12';
const sectionHead = 'mb-8 flex flex-wrap items-end justify-between gap-4';

function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

function App() {
    const { products, productError, query, liked, toggleLike, addToCart, showNotice } = useShop();
    const { state } = useLocation();
    const [category, setCategory] = useState('All');
    const [selected, setSelected] = useState<Product | null>(null);

    useEffect(() => {
        if (state?.scrollTo) scrollTo(state.scrollTo);
    }, [state]);

    const visible = products.filter(
        (p) =>
            (category === 'All' || p.category === category) &&
            p.name.toLowerCase().includes(query.toLowerCase()),
    );

    function shop(c: string) {
        setCategory(c);
        scrollTo('shop');
    }

    return (
        <div className="min-h-screen bg-white text-stone-900" id="home">
            <Header />

            <HeroSlider onShop={shop} onExplore={() => scrollTo('categories')} />
            <main>
                <section className="grid gap-6 border-b border-stone-200 px-6 py-8 md:grid-cols-3 md:px-16">
                    {[
                        { Icon: Truck, title: 'Free delivery', text: 'On orders over $75' },
                        { Icon: Check, title: 'Easy returns', text: '30-day hassle-free returns' },
                        { Icon: Sparkles, title: 'Better materials', text: 'Chosen for comfort & quality' },
                    ].map(({ Icon, title, text }) => (
                        <div key={title} className="flex items-center gap-4 md:justify-center">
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
                        <button className={textBtn} onClick={() => shop('All')}>
                            View all <ArrowRight size={17} />
                        </button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                        {categories.map((c) => (
                            <button
                                className="group relative h-96 overflow-hidden rounded-none text-left text-white md:h-120"
                                key={c.name}
                                onClick={() => shop(c.name)}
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
                        {productError && (
                            <p role="alert" className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                Could not load products. {productError}
                            </p>
                        )}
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
                                <ProductCard
                                    key={p.id}
                                    product={p}
                                    liked={liked.includes(p.id)}
                                    onToggleWishlist={toggleLike}
                                    onAddToCart={addToCart}
                                    onSelect={setSelected}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3 py-20 text-center text-stone-500 [&>svg]:size-10">
                            <Search />
                            <h3 className="text-xl font-semibold text-stone-900">No pieces found</h3>
                            <p>Try another search or collection.</p>
                        </div>
                    )}
                </section>

                <section className="grid scroll-mt-20 bg-stone-100 lg:grid-cols-2" id="story">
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
                            We believe getting dressed should feel simple. Our collections are built around
                            comfortable fabrics, thoughtful details and pieces that work together—so you can spend
                            less time deciding and more time living.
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
                                    <b className="block font-serif text-3xl">{n}</b>
                                    <small className="text-stone-500">{l}</small>
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="flex flex-col justify-between gap-8 bg-blue-400 px-6 py-16 text-white md:px-16 lg:flex-row lg:items-center">
                    <div>
                        <p className="mb-3 text-sm font-semibold text-orange-100">Stay in the loop</p>
                        <h2 className={h2}>A little style in your inbox.</h2>
                        <p className="mt-3 text-orange-100">
                            New drops, useful styling notes and 10% off your first order.
                        </p>
                    </div>
                    <form
                        className="flex w-full max-w-lg flex-col gap-3 sm:flex-row"
                        onSubmit={(e) => {
                            e.preventDefault();
                            showNotice('Welcome to Easy Shop! Check your inbox.');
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
                    <Brand onClick={() => scrollTo('home')} />
                    <p className="mt-3 text-sm">
                        Easy clothes for everyday people.
                        <br />
                        Simple style, made to feel good.
                    </p>
                </div>
                <div className="flex flex-col items-start gap-2">
                    <b className="text-white">Shop</b>
                    {['Women', 'Men', 'Kids'].map((c) => (
                        <button key={c} className="hover:text-white" onClick={() => shop(c)}>
                            {c}
                        </button>
                    ))}
                </div>
                {[
                    ['Help', 'Delivery & returns', 'Size guide', 'Contact us'],
                    ['Follow', 'Instagram', 'TikTok', 'Pinterest'],
                ].map(([title, ...links]) => (
                    <div key={title} className="flex flex-col items-start gap-2">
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
                    className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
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
                        <img className="h-64 w-full object-cover md:h-full" src={selected.image} alt={selected.name} />
                        <div className="flex flex-col gap-3 p-6 md:p-8">
                            <p className={eyebrow}>
                                {selected.category} · {selected.color}
                            </p>
                            <h2 className="font-serif text-3xl">{selected.name}</h2>
                            <p className="flex items-center gap-1 text-sm [&>svg]:size-4">
                                <Star fill="currentColor" /> {selected.rating} · 128 reviews
                            </p>
                            <p className="text-stone-600">
                                Soft, easy-wearing fabric with a relaxed fit made for all-day comfort. Designed to
                                look good with almost everything you already own.
                            </p>
                            <div className="text-2xl font-bold">
                                ${selected.price}{' '}
                                {selected.oldPrice && (
                                    <del className="text-base font-normal text-stone-400">${selected.oldPrice}</del>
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
        </div>
    );
}

export default App;