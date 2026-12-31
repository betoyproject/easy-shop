import type { ReactNode } from 'react';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const primary =
    'inline-flex items-center justify-center gap-2 bg-stone-900 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-700';
const emptyBox =
    'flex flex-col items-center gap-3 py-20 text-center text-stone-500 [&>svg]:size-10';

type Props = { onClose: () => void; onShop: () => void };

function Drawer({
    eyebrow,
    title,
    count,
    onClose,
    children,
}: {
    eyebrow: string;
    title: string;
    count: number;
    onClose: () => void;
    children: ReactNode;
}) {
    return (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose}>
            <aside
                className="ml-auto flex h-full w-full max-w-md flex-col bg-white p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-start justify-between border-b border-stone-200 pb-4">
                    <div>
                        <p className="mb-3 text-sm font-semibold text-blue-400">{eyebrow}</p>
                        <h2 className="font-serif text-2xl">
                            {title} <span className="text-stone-400">{count}</span>
                        </h2>
                    </div>
                    <button aria-label="Close" onClick={onClose}>
                        <X />
                    </button>
                </header>
                {children}
            </aside>
        </div>
    );
}

export function CartDrawer({ onClose, onShop }: Props) {
    const { products, cart, cartCount, cartTotal, changeQty, showNotice } = useShop();
    const delivery = cartTotal >= 75 ? 0 : 6;

    return (
        <Drawer eyebrow="Your selection" title="Shopping bag" count={cartCount} onClose={onClose}>
            {cartCount ? (
                <>
                    <div className="flex-1 space-y-5 overflow-y-auto py-5">
                        {products
                            .filter((p) => cart[p.id])
                            .map((p) => (
                                <div className="flex gap-4" key={p.id}>
                                    <img className="h-28 w-24 rounded-lg object-cover" src={p.image} alt={p.name} />
                                    <div className="flex flex-col">
                                        <b>{p.name}</b>
                                        <small className="text-stone-500">
                                            {p.category} · {p.color}
                                        </small>
                                        <strong>${p.price}</strong>
                                        <div className="mt-2 flex w-fit items-center gap-3 rounded-full border border-stone-300 px-3 py-1 [&_svg]:size-4">
                                            <button aria-label="Decrease quantity" onClick={() => changeQty(p.id, -1)}>
                                                <Minus />
                                            </button>
                                            <span>{cart[p.id]}</span>
                                            <button aria-label="Increase quantity" onClick={() => changeQty(p.id, 1)}>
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
                            <b>{delivery ? '$6.00' : 'Free'}</b>
                        </div>
                        <div className="flex justify-between text-lg">
                            <span>Total</span>
                            <b>${(cartTotal + delivery).toFixed(2)}</b>
                        </div>
                        <button
                            className={`${primary} w-full`}
                            onClick={() => showNotice('Checkout is ready to connect to your payment provider.')}
                        >
                            Secure checkout <ArrowRight />
                        </button>
                        <small className="flex items-center justify-center gap-2 text-stone-500">
                            <Truck size={16} /> Free delivery over $75
                        </small>
                    </div>
                </>
            ) : (
                <div className={emptyBox}>
                    <ShoppingBag />
                    <h3 className="text-xl font-semibold text-stone-900">Your bag is empty</h3>
                    <p>Time to find something easy to love.</p>
                    <button className={primary} onClick={onShop}>
                        Start shopping
                    </button>
                </div>
            )}
        </Drawer>
    );
}

export function WishlistDrawer({ onClose, onShop }: Props) {
    const { products, liked, toggleLike, addToCart } = useShop();

    return (
        <Drawer eyebrow="Saved for later" title="My wishlist" count={liked.length} onClose={onClose}>
            {liked.length ? (
                <div className="flex-1 space-y-5 overflow-y-auto py-5">
                    {products
                        .filter((p) => liked.includes(p.id))
                        .map((p) => (
                            <div className="flex gap-4" key={p.id}>
                                <img className="h-32 w-24 rounded-lg object-cover" src={p.image} alt={p.name} />
                                <div className="flex flex-col">
                                    <small className="text-stone-500">
                                        {p.category} · {p.color}
                                    </small>
                                    <b>{p.name}</b>
                                    <strong>${p.price}</strong>
                                    <div className="mt-2 flex flex-wrap gap-2 text-sm [&_svg]:size-4">
                                        <button
                                            className="flex items-center gap-1 rounded-full bg-stone-900 px-4 py-2 text-white"
                                            onClick={() => addToCart(p)}
                                        >
                                            Add to bag <Plus />
                                        </button>
                                        <button
                                            className="flex items-center gap-1 px-2 text-stone-500 hover:text-blue-600"
                                            onClick={() => toggleLike(p.id)}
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
                    <h3 className="text-xl font-semibold text-stone-900">Your wishlist is empty</h3>
                    <p>Tap the heart on any product to save it here.</p>
                    <button className={primary} onClick={onShop}>
                        Explore products
                    </button>
                </div>
            )}
        </Drawer>
    );
}