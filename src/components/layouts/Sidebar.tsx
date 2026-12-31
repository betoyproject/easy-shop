import { BarChart3, Boxes, LogOut, ShoppingBag, Users } from "lucide-react";
import { signOut } from "firebase/auth";
import { NavLink, useNavigate } from "react-router";
import { auth } from "../../firebase";

const navItems = [
    { label: "Overview", icon: BarChart3, to: "/dashboard" },
    { label: "Products", icon: Boxes, to: "/dashboard/products" },
    { label: "Orders", icon: ShoppingBag, to: "/dashboard/orders" },
    { label: "Customers", icon: Users, to: "/dashboard/customers" },
];

const itemBase =
    "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400";

const Sidebar = () => {
    const navigate = useNavigate();

    function signOutUser() {
        void signOut(auth).then(() => navigate("/"));
    }

    return (
        <aside className="flex w-full flex-col gap-4 bg-stone-900 p-4 text-stone-300 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:gap-8 md:py-6">
            <button
                type="button"
                className="self-start px-3 text-2xl font-bold tracking-tight text-white"
                onClick={() => navigate("/")}
            >
                <span className="text-blue-400">easy</span> shop<span className="text-blue-400">.</span>
            </button>

            <nav className="flex gap-1 overflow-x-auto md:flex-col">
                {navItems.map(({ label, icon: Icon, to }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === "/dashboard"}
                        className={({ isActive }) =>
                            `${itemBase} ${
                                isActive ? "bg-blue-400 text-stone-950 rounded-none" : "hover:bg-stone-800 hover:text-white rounded-none"
                            }`
                        }
                    >
                        <Icon className="size-5" />
                        {label}
                    </NavLink>
                ))}
            </nav>

            <button
                type="button"
                className={`${itemBase} hover:bg-red-500/10 hover:text-red-400 md:mt-auto cursor-pointer`}
                onClick={signOutUser}
            >
                <LogOut className="size-5" />
                Sign out
            </button>
        </aside>
    );
};

export default Sidebar;