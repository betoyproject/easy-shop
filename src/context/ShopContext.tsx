import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import type { Product } from '../components/ProductCard';

function useShopState() {
    const [products, setProducts] = useState<Product[]>([]);
    const [productError, setProductError] = useState('');
    const [query, setQuery] = useState('');
    const [liked, setLiked] = useState<string[]>([]);
    const [cart, setCart] = useState<Record<string, number>>({});
    const [notice, setNotice] = useState('');
    const timer = useRef<number | undefined>(undefined);

    useEffect(
        () =>
            onSnapshot(
                collection(db, 'products'),
                (snapshot) => {
                    setProducts(
                        snapshot.docs.map((item) => {
                            const data = item.data();
                            const images: string[] = Array.isArray(data.images)
                                ? data.images.filter(
                                      (image: unknown): image is string => typeof image === 'string',
                                  )
                                : [];
                            const category: Product['category'] =
                                data.category === 'Men' || data.category === 'Kids'
                                    ? data.category
                                    : 'Women';
                            return {
                                id: item.id,
                                name: data.name || 'Easy Shop Product',
                                category,
                                price: Number(data.price || 0),
                                oldPrice: data.oldPrice,
                                rating: Number(data.rating || 4.8),
                                badge: data.badge,
                                image: images[0] || '',
                                images,
                                color: data.color || 'New',
                            };
                        }),
                    );
                    setProductError('');
                },
                (error) => {
                    setProductError(error.message);
                    setProducts([]);
                },
            ),
        [],
    );

    function showNotice(message: string) {
        window.clearTimeout(timer.current);
        setNotice(message);
        timer.current = window.setTimeout(() => setNotice(''), 2200);
    }

    function addToCart(product: Product) {
        setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
        showNotice(`${product.name} added to your bag`);
    }

    function changeQty(id: string, delta: number) {
        setCart((current) => {
            const next = (current[id] || 0) + delta;
            const updated = { ...current };
            if (next <= 0) delete updated[id];
            else updated[id] = next;
            return updated;
        });
    }

    function toggleLike(id: string) {
        setLiked((current) =>
            current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
        );
    }

    const cartCount = Object.values(cart).reduce((sum, value) => sum + value, 0);
    const cartTotal = products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0);

    return {
        products,
        productError,
        query,
        setQuery,
        liked,
        toggleLike,
        cart,
        cartCount,
        cartTotal,
        addToCart,
        changeQty,
        notice,
        showNotice,
    };
}

const ShopContext = createContext<ReturnType<typeof useShopState> | null>(null);

export default function ShopProvider({ children }: { children: ReactNode }) {
    return <ShopContext.Provider value={useShopState()}>{children}</ShopContext.Provider>;
}

export function useShop() {
    const shop = useContext(ShopContext);
    if (!shop) throw new Error('useShop must be used inside ShopProvider');
    return shop;
}