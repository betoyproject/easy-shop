import { Heart, Plus, Star } from "lucide-react";
import { Link } from "react-router";

export type Product = {
    id: string;
    name: string;
    category: "Women" | "Men" | "Kids";
    price: number;
    oldPrice?: number;
    rating: number;
    badge?: string;
    image: string;
    images?: string[];
    color: string;
};

type ProductCardProps = {
    product: Product;
    liked: boolean;
    onToggleWishlist: (id: string) => void;
    onAddToCart: (product: Product) => void;
    onSelect: (product: Product) => void;
};

const ProductCard = ({
    product,
    liked,
    onToggleWishlist,
    onAddToCart,
    onSelect,
}: ProductCardProps) => {
    const productUrl = `/product/${product.id}`;

    return (
        <article className="group">
            <div className="relative aspect-3/4 overflow-hidden rounded-xl bg-stone-100">
                <Link
                    to={productUrl}
                    className="absolute inset-0"
                    tabIndex={-1}
                    aria-hidden="true"
                >
                    <img
                        className="absolute inset-0 size-full object-cover transition-opacity duration-300 group-hover:opacity-0"
                        src={product.image}
                        alt={product.name}
                    />
                    {product.images?.[1] && (
                        <img
                            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            src={product.images[1]}
                            alt={`${product.name} alternate view`}
                        />
                    )}
                </Link>
                {product.badge && (
                    <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">
                        {product.badge}
                    </span>
                )}
                <button
                    type="button"
                    aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                    aria-pressed={liked}
                    className={`absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white ${liked ? "text-blue-600" : ""}`}
                    onClick={() => onToggleWishlist(product.id)}
                >
                    <Heart size={18} fill={liked ? "currentColor" : "none"} />
                </button>
                <button
                    type="button"
                    className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-white py-2.5 text-sm font-semibold transition md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                    onClick={() => onAddToCart(product)}
                >
                    Add to bag <Plus size={18} />
                </button>
            </div>
            <Link
                to={productUrl}
                className="mt-3 flex w-full flex-col items-start text-left"
                onClick={() => onSelect(product)}
            >
                <small className="text-stone-500">
                    {product.category} · {product.color}
                </small>
                <b>{product.name}</b>
                <span className="mt-1 flex w-full items-center gap-2">
                    <strong>${product.price}</strong>
                    {product.oldPrice && (
                        <del className="text-sm text-stone-400">
                            ${product.oldPrice}
                        </del>
                    )}
                    <em className="ml-auto flex items-center gap-1 text-sm not-italic">
                        <Star size={13} fill="currentColor" /> {product.rating}
                    </em>
                </span>
            </Link>
        </article>
    );
};

export default ProductCard;