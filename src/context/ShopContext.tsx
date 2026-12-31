import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { Product } from '../components/ProductCard';

function useShopState() {
    const [products, setProducts] = useState<Product[]>([]);
    const [productError, setProductError] = useState('');
    const [query, setQuery] = useState('');
    const [liked, setLiked] = useState<string[]>([]);
    const [cart, setCart] = useState<Record<string, number>>({});
    const [notice, setNotice] = useState('');
    const timer = useRef<number | undefined>(undefined);
    const uid = useRef<string | undefined>(undefined);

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

    useEffect(
        () =>
            onAuthStateChanged(auth, async (user) => {
                uid.current = user?.uid;
                if (!user) {
                    setLiked([]);
                    setCart({});
                    return;
                }
                try {
                    const snapshot = await getDoc(doc(db, 'easyShopUsers', user.uid));
                    const data = snapshot.data();
                    setLiked(
                        Array.isArray(data?.wishlist)
                            ? data.wishlist.filter((id: unknown): id is string => typeof id === 'string')
                            : [],
                    );
                    const bag = data?.bag;
                    setCart(
                        bag && typeof bag === 'object'
                            ? Object.entries(bag as Record<string, unknown>).reduce<Record<string, number>>(
                                  (result, [id, quantity]) => {
                                      if (
                                          typeof quantity === 'number' &&
                                          Number.isFinite(quantity) &&
                                          quantity > 0
                                      ) result[id] = quantity;
                                      return result;
                                  },
                                  {},
                              )
                            : {},
                    );
                } catch {
                    showNotice('Could not load your wishlist and bag.');
                }
            }),
        [],
    );

    function showNotice(message: string) {
        window.clearTimeout(timer.current);
        setNotice(message);
        timer.current = window.setTimeout(() => setNotice(''), 2200);
    }

    function requireUser(message: string) {
        if (!uid.current) {
            showNotice(message);
            return false;
        }
        return true;
    }

    async function persistWishlist(next: string[]) {
        if (!uid.current) return;
        try {
            await setDoc(
                doc(db, 'easyShopUsers', uid.current),
                { wishlist: next },
                { merge: true },
            );
        } catch {
            showNotice('Could not save your wishlist. Please try again.');
        }
    }

    async function persistBag(next: Record<string, number>) {
        if (!uid.current) return;
        try {
            await setDoc(
                doc(db, 'easyShopUsers', uid.current),
                { bag: next },
                { merge: true },
            );
        } catch {
            showNotice('Could not save your bag. Please try again.');
        }
    }

    function addToCart(product: Product) {
        if (!requireUser('Sign in to add products to your bag.')) return;
        setCart((current) => {
            const next = { ...current, [product.id]: (current[product.id] || 0) + 1 };
            void persistBag(next);
            return next;
        });
        showNotice(`${product.name} added to your bag`);
    }

    function changeQty(id: string, delta: number) {
        if (!requireUser('Sign in to update your bag.')) return;
        setCart((current) => {
            const next = (current[id] || 0) + delta;
            const updated = { ...current };
            if (next <= 0) delete updated[id];
            else updated[id] = next;
            void persistBag(updated);
            return updated;
        });
    }

    function toggleLike(id: string) {
        if (!requireUser('Sign in to save products to your wishlist.')) return;
        setLiked((current) => {
            const next = current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id];
            void persistWishlist(next);
            return next;
        });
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