import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Check, ChevronDown, Heart, LogOut, Menu, Search, ShoppingBag, User as UserIcon } from 'lucide-react';
import { auth } from '../../firebase';
import { useShop } from '../../context/ShopContext';
import { CartDrawer, WishlistDrawer } from '../ShopDrawers';

const iconBtn = 'relative grid size-10 place-items-center rounded-full hover:bg-stone-100 cursor-pointer';
const menuItem = 'flex w-full items-center gap-2 rounded-lg p-3 hover:bg-stone-100 [&>svg]:size-4';

const links = [
    ['Home', 'home'],
    ['New in', 'shop'],
    ['Collections', 'categories'],
    ['Our story', 'story'],
];

export function Brand({ onClick }: { onClick: () => void }) {
    return (
        <button className="font-serif text-2xl font-bold tracking-tight whitespace-nowrap" onClick={onClick}>
            <span className="text-blue-400">easy</span> shop
            <span className="text-black">.</span>
        </button>
    );
}

export default function Header() {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { notice, showNotice, query, setQuery, liked, cartCount } = useShop();
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [profileOpen, setProfileOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [drawer, setDrawer] = useState<'cart' | 'wishlist' | null>(null);

    useEffect(() => onAuthStateChanged(auth, setCurrentUser), []);

    const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Buyer';

    function goTo(id: string) {
        setMenuOpen(false);
        setProfileOpen(false);
        setDrawer(null);
        if (pathname === '/') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        else navigate('/', { state: { scrollTo: id } });
    }

    function signOutUser() {
        void signOut(auth).then(() => {
            setProfileOpen(false);
            showNotice('Signed out of Easy Shop');
        });
    }

    return (
        <>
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
                <button className={`${iconBtn} lg:hidden`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">
                    <Menu />
                </button>

                <Brand onClick={() => goTo('home')} />

                <nav
                    className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col items-start gap-4 border-b border-stone-200 bg-white p-5 text-sm font-medium lg:static lg:flex lg:flex-row lg:gap-8 lg:border-0 lg:p-0`}
                >
                    {links.map(([label, id]) => (
                        <button key={id} className="hover:text-orange-700" onClick={() => goTo(id)}>
                            {label}
                        </button>
                    ))}
                </nav>

                <div className="flex items-center gap-1 md:gap-3">
                    <label className="hidden items-center gap-2 bg-stone-100 px-4 py-2 md:flex">
                        <Search size={18} />
                        <input
                            className="w-32 bg-transparent text-sm outline-none"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && goTo('shop')}
                            placeholder="Search"
                            aria-label="Search products"
                        />
                    </label>

                    <button className={iconBtn} aria-label="Open wishlist" onClick={() => setDrawer('wishlist')}>
                        <Heart />
                        <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-orange-700 text-[10px] text-white">
                            {liked.length}
                        </span>
                    </button>

                    {currentUser ? (
                        <div className="relative">
                            <button className="flex items-center gap-2 text-sm" onClick={() => setProfileOpen(!profileOpen)}>
                                <span className="grid size-8 place-items-center rounded-full bg-orange-100 font-bold text-orange-800">
                                    {displayName.charAt(0).toUpperCase()}
                                </span>
                                <b className="hidden xl:block">{displayName}</b>
                                <ChevronDown size={15} />
                            </button>

                            {profileOpen && (
                                <div className="absolute top-11 right-0 w-56 border border-stone-200 bg-white p-2 text-sm shadow-xl">
                                    <div className="border-b border-stone-100 p-3">
                                        <small className="block text-stone-500">Signed in as</small>
                                        <b className="break-all">{currentUser.email}</b>
                                    </div>
                                    <button className={menuItem} onClick={() => goTo('shop')}>
                                        <UserIcon /> My shopping
                                    </button>
                                    <button className={menuItem} onClick={signOutUser}>
                                        <LogOut /> Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button className="text-sm font-semibold whitespace-nowrap" onClick={() => navigate('/login')}>
                            Sign in
                        </button>
                    )}

                    <button
                        className="flex cursor-pointer items-center gap-2 bg-stone-900 px-3 py-2 text-sm text-white"
                        onClick={() => setDrawer('cart')}
                        aria-label="Open shopping bag"
                    >
                        <ShoppingBag size={18} />
                        <span className="hidden sm:inline">Bag</span>
                        <b>{cartCount}</b>
                    </button>
                </div>
            </header>

            {drawer === 'cart' && <CartDrawer onClose={() => setDrawer(null)} onShop={() => goTo('shop')} />}
            {drawer === 'wishlist' && <WishlistDrawer onClose={() => setDrawer(null)} onShop={() => goTo('shop')} />}
        </>
    );
}