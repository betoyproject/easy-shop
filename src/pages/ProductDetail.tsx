import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { Heart, ShoppingBag, Star, Truck } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Keyboard } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import { doc, getDoc } from 'firebase/firestore';

import Header from '@/components/layouts/ClientLayout';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { db } from '../firebase';
import { useShop } from '../context/ShopContext';

type ProductColor = {
    id: string;
    label: string;
    images: string[];
};

type FirebaseProduct = {
    id: string;
    brand: string;
    name: string;
    sku: string;
    price: number;
    oldPrice?: number;
    rating: number;
    reviews: number;
    category: 'Women' | 'Men' | 'Kids';
    color: string;
    badge?: string;
    description?: string;
    colors: ProductColor[];
    sizes: string[];
    images: string[];
};

const VISIBLE_THUMBS = 4;

const ProductDetail = () => {
    const { id } = useParams();
    const { addToCart: addProductToCart } = useShop();
    const [product, setProduct] = useState<FirebaseProduct>();
    const [color, setColor] = useState<ProductColor>();
    const [size, setSize] = useState('');
    const [swiper, setSwiper] = useState<SwiperType | null>(null);
    const [active, setActive] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const [favorite, setFavorite] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) {
            setError('Product not found.');
            setLoading(false);
            return;
        }

        let activeRequest = true;
        setLoading(true);
        setError('');
        setProduct(undefined);
        setColor(undefined);
        setSize('');

        getDoc(doc(db, 'products', id))
            .then((snapshot) => {
                if (!activeRequest) return;
                if (!snapshot.exists()) {
                    setError('Product not found.');
                    setLoading(false);
                    return;
                }

                const data = snapshot.data();
                const images = Array.isArray(data.images)
                    ? data.images.filter((image: unknown): image is string => typeof image === 'string')
                    : [];
                const category =
                    data.category === 'Men' || data.category === 'Kids' ? data.category : 'Women';
                const defaultColor = typeof data.color === 'string' ? data.color : 'New';
                const rawColors = Array.isArray(data.colors) ? data.colors : [];
                const colors: ProductColor[] = rawColors.flatMap((item: unknown) => {
                    if (typeof item === 'string') {
                        return [{ id: item, label: item, images: item === defaultColor ? images : [] }];
                    }
                    if (!item || typeof item !== 'object') return [];
                    const value = item as Record<string, unknown>;
                    const label = typeof value.label === 'string' ? value.label : '';
                    if (!label) return [];
                    const colorImages = Array.isArray(value.images)
                        ? value.images.filter((image: unknown): image is string => typeof image === 'string')
                        : [];
                    return [{
                        id: typeof value.id === 'string' ? value.id : label,
                        label,
                        images: colorImages.length || label !== defaultColor ? colorImages : images,
                    }];
                });
                if (!colors.length) {
                    colors.push({ id: defaultColor, label: defaultColor, images });
                }
                const sizes = Array.isArray(data.sizes)
                    ? data.sizes.filter((size: unknown): size is string => typeof size === 'string')
                    : [];
                const nextProduct: FirebaseProduct = {
                    id: snapshot.id,
                    brand: typeof data.brand === 'string' ? data.brand : category,
                    name: typeof data.name === 'string' ? data.name : 'Easy Shop Product',
                    sku: typeof data.sku === 'string' ? data.sku : snapshot.id,
                    price: Number(data.price || 0),
                    oldPrice: data.oldPrice ? Number(data.oldPrice) : undefined,
                    rating: Number(data.rating || 4.8),
                    reviews: Number(data.reviews || 0),
                    category,
                    color: defaultColor,
                    badge: typeof data.badge === 'string' ? data.badge : undefined,
                    description: typeof data.description === 'string' ? data.description : undefined,
                    colors,
                    sizes,
                    images,
                };
                setProduct(nextProduct);
                setColor(colors[0]);
                setSize(sizes[0] || '');
                setLoading(false);
            })
            .catch((requestError: unknown) => {
                if (!activeRequest) return;
                setError(requestError instanceof Error ? requestError.message : 'Could not load the product.');
                setLoading(false);
            });

        return () => {
            activeRequest = false;
        };
    }, [id]);

    const selectedColor = color ?? product?.colors[0];
    const galleryImages = selectedColor?.images.length ? selectedColor.images : product?.images ?? [];
    const showAll = expanded || active >= VISIBLE_THUMBS;
    const thumbs = showAll ? galleryImages : galleryImages.slice(0, VISIBLE_THUMBS);
    const hidden = galleryImages.length - thumbs.length;

    const selectColor = (next: ProductColor) => {
        setColor(next);
        setActive(0);
        setExpanded(false);
        swiper?.slideTo(0, 0);
    };

    const addToCart = () => {
        if (!product) return;
        addProductToCart({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            oldPrice: product.oldPrice,
            rating: product.rating,
            badge: product.badge,
            image: product.images[0] || '',
            images: product.images,
            color: selectedColor?.label || product.color,
        });
    };

    if (loading) {
        return <div className="grid min-h-screen place-items-center text-stone-500">Loading product...</div>;
    }

    if (error) {
        return (
            <div className="grid min-h-screen place-items-center px-6 text-center">
                <p role="alert" className="text-red-600">{error}</p>
            </div>
        );
    }

    if (!product) return null;

    return (
        <div className="min-h-screen bg-white text-stone-900">
            <Header />
            <main className="mx-auto py-6 px-8 md:px-16">
                <Breadcrumb className="mb-5">
                    <BreadcrumbList className="text-xs">
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/shop">{product.category}</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>{product.brand}</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>

                <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
                    <section className="min-w-0">
                        {galleryImages.length ? (
                            <>
                                <Swiper
                                    modules={[A11y, Keyboard]}
                                    keyboard={{ enabled: true }}
                                    onSwiper={setSwiper}
                                    onSlideChange={(s) => setActive(s.activeIndex)}
                                    className="rounded-sm bg-[#f1f0eb]"
                                >
                                    {galleryImages.map((src, i) => (
                                        <SwiperSlide key={src} className="flex! items-center justify-center">
                                            <img
                                                src={src}
                                                alt={`${product.name} in ${selectedColor?.label || product.color}, view ${i + 1}`}
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                                <div className="mt-4 grid grid-cols-5 gap-2">
                                    {thumbs.map((src, i) => (
                                        <button
                                            key={src}
                                            type="button"
                                            onClick={() => swiper?.slideTo(i)}
                                            aria-label={`Show view ${i + 1}`}
                                            aria-current={active === i}
                                            className={cn(
                                                'border bg-[#f1f0eb]',
                                                active === i ? 'border-stone-900' : 'border-transparent',
                                            )}
                                        >
                                            <img src={src} alt="" className="h-full w-full object-contain" />
                                        </button>
                                    ))}
                                    {hidden > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setExpanded(true)}
                                            className="rounded-lg border border-stone-200 text-xs"
                                        >
                                            +{hidden} more
                                        </button>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="grid aspect-[1.14/1] place-items-center rounded-xl bg-[#f1f0eb] text-sm text-stone-400">
                                No image available
                            </div>
                        )}
                    </section>

                    <section>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm">
                                <span className="grid size-6 place-items-center rounded-full bg-black text-[10px] font-bold text-white">
                                    {product.brand.charAt(0).toUpperCase()}
                                </span>
                                {product.brand}
                            </div>
                            <span className="text-xs text-stone-400">{product.sku}</span>
                        </div>
                        <h1 className="mt-4 text-2xl font-bold tracking-tight">{product.name}</h1>
                        <div className="mt-3 flex items-center gap-1">
                            {Array.from({ length: 5 }, (_, i) => (
                                <Star
                                    key={i}
                                    className={cn(
                                        'size-3.5',
                                        i < Math.round(product.rating)
                                            ? 'fill-amber-300 text-amber-300'
                                            : 'fill-stone-200 text-stone-200',
                                    )}
                                />
                            ))}
                            {product.reviews > 0 && (
                                <span className="ml-2 text-xs text-stone-400">{product.reviews} reviews</span>
                            )}
                        </div>
                        <p className="mt-8 text-3xl font-bold">${product.price.toFixed(2)}</p>
                        {product.oldPrice && (
                            <del className="text-sm text-stone-400">${product.oldPrice.toFixed(2)}</del>
                        )}
                        {product.description && <p className="mt-6 text-sm text-stone-600">{product.description}</p>}

                        <p className="mt-8 text-sm">
                            Color <span className="ml-2 text-stone-400">{selectedColor?.label || product.color}</span>
                        </p>
                        {product.colors.length > 1 && (
                            <div className="mt-3 flex gap-2">
                                {product.colors.map((c) => (
                                    <button
                                        key={c.id}
                                        type="button"
                                        onClick={() => selectColor(c)}
                                        aria-label={c.label}
                                        aria-pressed={selectedColor?.id === c.id}
                                        className={cn(
                                            'h-10 w-7 overflow-hidden rounded border bg-[#f1f0eb]',
                                            selectedColor?.id === c.id ? 'border-stone-900' : 'border-transparent',
                                        )}
                                    >
                                        {c.images[0] ? (
                                            <img src={c.images[0]} alt="" className="h-full w-full object-contain" />
                                        ) : (
                                            <span className="block h-full w-full bg-stone-300" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {product.sizes.length > 0 && (
                            <>
                                <p className="mt-8 text-sm">Size</p>
                                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                                    {product.sizes.map((s) => (
                                        <Button
                                            key={s}
                                            type="button"
                                            variant="outline"
                                            onClick={() => setSize(s)}
                                            aria-pressed={size === s}
                                            className={cn(
                                                'h-9 text-xs shadow-none',
                                                size === s && 'border-black bg-black text-white hover:bg-black hover:text-white',
                                            )}
                                        >
                                            {s}
                                        </Button>
                                    ))}
                                </div>
                            </>
                        )}

                        <div className="mt-8 flex gap-2">
                            <Button onClick={addToCart} className="h-11 flex-1 rounded-lg bg-black text-white hover:bg-stone-800">
                                <ShoppingBag className="mr-2 size-4" />
                                Add to cart
                            </Button>
                            <Button
                                variant="secondary"
                                size="icon"
                                onClick={() => setFavorite((f) => !f)}
                                aria-label="Add to favorites"
                                aria-pressed={favorite}
                                className="size-11 rounded-lg bg-[#f1f0eb]"
                            >
                                <Heart className={cn('size-4', favorite && 'fill-red-500 text-red-500')} />
                            </Button>
                        </div>
                        <p className="mt-4 flex items-center gap-2 text-xs">
                            <Truck className="size-4" />
                            Free delivery on orders over $30.0
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default ProductDetail;
