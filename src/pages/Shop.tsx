import { useMemo, useState } from 'react';
import { ChevronDown, Grid2X2, List, Search, SlidersHorizontal, X } from 'lucide-react';
import Header from '@/components/layouts/ClientLayout';
import ProductCard, { type Product } from '@/components/ProductCard';
import { useShop } from '@/context/ShopContext';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'name';

const categories: Product['category'][] = ['Women', 'Men', 'Kids'];
const colors = ['Black', 'Blue', 'Gray', 'Green', 'Ocean Blue', 'Orange', 'Red', 'White', 'Yellow'];

const Shop = () => {
    const {
        products,
        productError,
        query,
        setQuery,
        liked,
        toggleLike,
        addToCart,
    } = useShop();
    const [selectedCategories, setSelectedCategories] = useState<Product['category'][]>([]);
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(500);
    const [sort, setSort] = useState<SortOption>('featured');
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [filtersOpen, setFiltersOpen] = useState(false);

    const availableColors = useMemo(
        () => Array.from(new Set([...colors, ...products.map((product) => product.color)])),
        [products],
    );

    const visible = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const filtered = products.filter((product) =>
            (!normalizedQuery || product.name.toLowerCase().includes(normalizedQuery)) &&
            (!selectedCategories.length || selectedCategories.includes(product.category)) &&
            (!selectedColors.length || selectedColors.includes(product.color)) &&
            product.price >= minPrice &&
            product.price <= maxPrice,
        );

        return [...filtered].sort((a, b) => {
            if (sort === 'price-low') return a.price - b.price;
            if (sort === 'price-high') return b.price - a.price;
            if (sort === 'name') return a.name.localeCompare(b.name);
            return 0;
        });
    }, [products, query, selectedCategories, selectedColors, minPrice, maxPrice, sort]);

    function toggleCategory(category: Product['category']) {
        setSelectedCategories((current) =>
            current.includes(category)
                ? current.filter((item) => item !== category)
                : [...current, category],
        );
    }

    function toggleColor(color: string) {
        setSelectedColors((current) =>
            current.includes(color)
                ? current.filter((item) => item !== color)
                : [...current, color],
        );
    }

    function clearFilters() {
        setSelectedCategories([]);
        setSelectedColors([]);
        setMinPrice(0);
        setMaxPrice(500);
        setQuery('');
    }

    const filterPanel = (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold">Filters</h2>
                <button type="button" onClick={clearFilters} className="text-xs text-stone-500 hover:text-stone-900">
                    Clear all
                </button>
            </div>

            <fieldset>
                <legend className="mb-3 flex w-full items-center justify-between font-semibold">
                    Category <ChevronDown size={16} />
                </legend>
                <div className="space-y-3">
                    {categories.map((category) => {
                        const count = products.filter((product) => product.category === category).length;
                        return (
                            <label key={category} className="flex cursor-pointer items-center gap-3 text-sm">
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes(category)}
                                    onChange={() => toggleCategory(category)}
                                    className="size-4 accent-stone-900"
                                />
                                <span>{category}</span>
                                <span className="ml-auto text-stone-400">{count}</span>
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <fieldset className="border-t border-stone-200 pt-5">
                <legend className="mb-4 flex w-full items-center justify-between font-semibold">
                    Price <ChevronDown size={16} />
                </legend>
                <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-stone-500">
                        Min
                        <input
                            type="number"
                            min={0}
                            value={minPrice}
                            onChange={(event) => setMinPrice(Math.max(0, Number(event.target.value) || 0))}
                            className="mt-1 w-full rounded border border-stone-300 px-2 py-2 text-sm text-stone-900"
                        />
                    </label>
                    <label className="text-xs text-stone-500">
                        Max
                        <input
                            type="number"
                            min={0}
                            value={maxPrice}
                            onChange={(event) => setMaxPrice(Math.max(0, Number(event.target.value) || 0))}
                            className="mt-1 w-full rounded border border-stone-300 px-2 py-2 text-sm text-stone-900"
                        />
                    </label>
                </div>
                <div className="mt-3 flex justify-between text-xs text-stone-500">
                    <span>${minPrice}</span>
                    <span>${maxPrice}</span>
                </div>
            </fieldset>

            <fieldset className="border-t border-stone-200 pt-5">
                <legend className="mb-4 flex w-full items-center justify-between font-semibold">
                    Color <ChevronDown size={16} />
                </legend>
                <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                    {availableColors.map((color) => (
                        <label key={color} className="flex cursor-pointer items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={selectedColors.includes(color)}
                                onChange={() => toggleColor(color)}
                                className="size-4 accent-stone-900"
                            />
                            <span
                                className="size-4 rounded-full border border-stone-300"
                                style={{ backgroundColor: color.toLowerCase().replace(' ', '') }}
                            />
                            <span className="truncate">{color}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
        </div>
    );

    return (
        <div className="min-h-screen bg-white text-stone-900">
            <Header />
            <main className="mx-auto px-5 py-6 md:px-10 lg:px-16">
                <div className="mb-5 flex items-center gap-2 text-xs text-stone-500">
                    <span>Home</span><span>/</span><b className="text-stone-900">Shop</b>
                </div>

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-5">
                    <div>
                        <h1 className="text-2xl font-bold">Shop</h1>
                        <p className="mt-1 text-sm text-stone-500">
                            Showing {visible.length} of {products.length} results
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setFiltersOpen(true)}
                            className="flex items-center gap-2 rounded border border-stone-300 px-3 py-2 text-sm md:hidden"
                        >
                            <SlidersHorizontal size={16} /> Filters
                        </button>
                        <label className="relative hidden sm:block">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search products"
                                className="h-10 rounded border border-stone-300 pl-9 pr-3 text-sm outline-none focus:border-stone-900"
                            />
                        </label>
                        <select
                            value={sort}
                            onChange={(event) => setSort(event.target.value as SortOption)}
                            className="h-10 rounded border border-stone-300 bg-white px-3 text-sm outline-none"
                        >
                            <option value="featured">Featured</option>
                            <option value="price-low">Price low to high</option>
                            <option value="price-high">Price high to low</option>
                            <option value="name">Name A to Z</option>
                        </select>
                        <div className="hidden items-center gap-1 rounded border border-stone-300 p-1 sm:flex">
                            <button
                                type="button"
                                onClick={() => setView('grid')}
                                aria-label="Grid view"
                                className={`grid size-8 place-items-center rounded ${view === 'grid' ? 'bg-stone-900 text-white' : ''}`}
                            >
                                <Grid2X2 size={17} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setView('list')}
                                aria-label="List view"
                                className={`grid size-8 place-items-center rounded ${view === 'list' ? 'bg-stone-900 text-white' : ''}`}
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {productError && (
                    <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        Could not load products. {productError}
                    </p>
                )}

                <div className="grid gap-8 md:grid-cols-[230px_1fr]">
                    <aside className="hidden md:block">{filterPanel}</aside>
                    <section>
                        {visible.length ? (
                            <div className={
                                view === 'grid'
                                    ? 'grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 xl:grid-cols-4'
                                    : 'grid grid-cols-1 gap-y-8 sm:grid-cols-2 gap-2'
                            }>
                                {visible.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        liked={liked.includes(product.id)}
                                        onToggleWishlist={toggleLike}
                                        onAddToCart={addToCart}
                                        onSelect={() => undefined}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center text-stone-500">
                                <Search className="mx-auto mb-3 size-8" />
                                <h2 className="text-lg font-semibold text-stone-900">No products found</h2>
                                <p className="mt-1 text-sm">Try changing your search or filters.</p>
                            </div>
                        )}
                    </section>
                </div>
            </main>

            {filtersOpen && (
                <div className="fixed inset-0 z-70 bg-black/40 md:hidden" onClick={() => setFiltersOpen(false)}>
                    <div
                        className="absolute inset-y-0 left-0 w-[min(85%,360px)] overflow-y-auto bg-white p-5"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setFiltersOpen(false)}
                            aria-label="Close filters"
                            className="mb-5 grid size-9 place-items-center rounded-full bg-stone-100"
                        >
                            <X size={18} />
                        </button>
                        {filterPanel}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Shop;
