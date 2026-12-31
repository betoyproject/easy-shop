import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from 'react';
import {
    addDoc,
    collection,
    deleteDoc,
    deleteField,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from 'firebase/firestore';
import { ImagePlus, Pencil, Plus, Trash, X } from 'lucide-react';
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from '../../../components/ui/drawer';
import { auth, db } from '../../../firebase';

type Category = 'Women' | 'Men' | 'Kids';

type ProductVariant = {
    id: string;
    name: string;
    sku: string;
    options: {
        color: string;
        size: string;
    };
    price: number;
    stock: number;
};

type Product = {
    id: string;
    name: string;
    category: Category;
    price: number;
    oldPrice?: number;
    rating: number;
    badge?: string;
    images: string[];
    color: string;
    slug?: string;
    description?: string;
    sku?: string;
    categoryId?: string;
    categoryName?: string;
    brand?: string;
    compareAtPrice?: number;
    costPrice?: number;
    currency?: string;
    stock?: number;
    lowStockThreshold?: number;
    hasVariants?: boolean;
    variants?: ProductVariant[];
    tags?: string[];
    status?: 'active' | 'draft' | 'inactive';
    isFeatured?: boolean;
    weight?: number;
    weightUnit?: string;
};

type ProductValues = Omit<Product, 'id' | 'rating' | 'color' | 'badge'> & {
    color?: string;
    badge?: string;
};
type ImageEntry = { src: string; file?: File };

const fields = [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'price', label: 'Price ($)', type: 'number', required: true },
    {
        key: 'oldPrice',
        label: 'Old price ($)',
        type: 'number',
        required: false,
    },
] as const;

const input =
    'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal focus:outline-2 focus:outline-emerald-500';
const primary =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60';
const secondary =
    'rounded-lg px-4 py-2 text-sm font-semibold hover:bg-stone-100 disabled:opacity-60';
const productsRef = collection(db, 'products');

function saveErrorMessage(error: unknown) {
    const message = error instanceof Error ? error.message : '';
    if (
        message.includes('unsupported field value: undefined') ||
        message.includes('invalid-argument')
    ) {
        return 'Could not save the product because one of the optional fields is invalid. Please check the form and try again.';
    }

    if (message.includes('Sign in again')) {
        return 'Your session expired. Sign in again before saving.';
    }
    if (
        message.includes('Image upload failed') ||
        message.includes('image server is unavailable')
    ) {
        return 'The product was saved, but the new image could not be uploaded. Please try again.';
    }
    if (message.includes('Image delete failed')) {
        return 'The product was saved, but a removed image could not be deleted from Cloudinary.';
    }
    return 'Could not save the product. Please try again.';
}

function cleanCreateValues(values: ProductValues) {
    return Object.fromEntries(
        Object.entries(values).filter(([, value]) => value !== undefined),
    );
}

async function uploadImage(file: File) {
    const user = auth.currentUser;
    if (!user) throw Error('Sign in again before uploading.');
    const response = await fetch('/api/product-image', {
        method: 'POST',
        headers: {
            Authorization: 'Bearer ' + (await user.getIdToken()),
            'Content-Type': file.type,
        },
        body: file,
    });
    const data = (await response.json()) as {
        secure_url?: string;
        error?: string;
    };
    if (!response.ok || !data.secure_url)
        throw Error(data.error || 'Image upload failed.');
    return data.secure_url;
}

function cloudinaryPublicId(url: string) {
    const match = url.match(/\/image\/upload\/v\d+\/(.+)\.[^/.]+$/);
    return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

async function deleteImage(url: string) {
    const user = auth.currentUser;
    if (!user) throw Error('Sign in again before deleting.');
    const publicId = cloudinaryPublicId(url);
    if (!publicId?.startsWith('easy-shop/products/')) return;
    const response = await fetch('/api/product-image', {
        method: 'DELETE',
        headers: {
            Authorization: 'Bearer ' + (await user.getIdToken()),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ public_id: publicId }),
    });
    if (!response.ok) throw Error('Image delete failed.');
}

function ProductForm({
    product,
    onSave,
    onCancel,
}: {
    product?: Product;
    onSave: (
        values: ProductValues,
        files: File[],
        removedUrls: string[],
    ) => Promise<void>;
    onCancel: () => void;
}) {
    const [form, setForm] = useState({
        name: product?.name ?? '',
        category: product?.category ?? ('Women' as Category),
        price: product ? String(product.price) : '',
        oldPrice: product?.oldPrice ? String(product.oldPrice) : '',
        slug: product?.slug ?? '',
        description: product?.description ?? '',
        sku: product?.sku ?? '',
        categoryId: product?.categoryId ?? '',
        categoryName: product?.categoryName ?? product?.category ?? '',
        brand: product?.brand ?? '',
        compareAtPrice: product?.compareAtPrice
            ? String(product.compareAtPrice)
            : '',
        costPrice: product?.costPrice ? String(product.costPrice) : '',
        currency: product?.currency ?? 'USD',
        lowStockThreshold:
            product?.lowStockThreshold !== undefined
                ? String(product.lowStockThreshold)
                : '5',
        tags: product?.tags?.join(', ') ?? '',
        status: (product?.status ?? 'active') as
            | 'active'
            | 'draft'
            | 'inactive',
        isFeatured: product?.isFeatured ?? false,
        weight: product?.weight ? String(product.weight) : '',
        weightUnit: product?.weightUnit ?? 'kg',
    });
    const [variants, setVariants] = useState<ProductVariant[]>(
        product?.variants ?? [],
    );
    const [entries, setEntries] = useState<ImageEntry[]>(
        () => product?.images.map((src) => ({ src })) ?? [],
    );
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    function addImages(e: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files ?? []);
        const invalid = files.find(
            (file) =>
                !['image/jpeg', 'image/png', 'image/webp'].includes(
                    file.type,
                ) || file.size > 5 * 1024 * 1024,
        );
        if (invalid) {
            setError('Choose JPG, PNG or WebP images up to 5 MB each.');
            e.target.value = '';
            return;
        }
        setEntries((current) => [
            ...current,
            ...files.map((file) => ({ src: URL.createObjectURL(file), file })),
        ]);
        setError('');
        e.target.value = '';
    }

    function removeImage(index: number) {
        const entry = entries[index];
        if (entry.file) URL.revokeObjectURL(entry.src);
        setEntries((current) => current.filter((_, i) => i !== index));
    }

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (entries.length === 0) return setError('Upload at least one image.');
        const price = Number(form.price);
        const oldPrice = form.oldPrice ? Number(form.oldPrice) : undefined;
        const compareAtPrice = form.compareAtPrice
            ? Number(form.compareAtPrice)
            : undefined;
        const costPrice = form.costPrice ? Number(form.costPrice) : undefined;
        const weight = form.weight ? Number(form.weight) : undefined;
        const lowStockThreshold = Number(form.lowStockThreshold);
        if (
            !Number.isFinite(price) ||
            price <= 0 ||
            (oldPrice !== undefined &&
                (!Number.isFinite(oldPrice) || oldPrice <= 0)) ||
            (compareAtPrice !== undefined &&
                (!Number.isFinite(compareAtPrice) || compareAtPrice <= 0)) ||
            (costPrice !== undefined &&
                (!Number.isFinite(costPrice) || costPrice <= 0)) ||
            (weight !== undefined &&
                (!Number.isFinite(weight) || weight <= 0)) ||
            !Number.isFinite(lowStockThreshold) ||
            lowStockThreshold < 0
        ) {
            return setError('Enter valid prices.');
        }
        setBusy(true);
        setError('');
        try {
            await onSave(
                {
                    name: form.name.trim(),
                    category: form.category,
                    price,
                    oldPrice,
                    slug: form.slug.trim() || undefined,
                    description: form.description.trim() || undefined,
                    sku: form.sku.trim() || undefined,
                    categoryId: form.categoryId.trim() || undefined,
                    categoryName: form.categoryName.trim() || undefined,
                    brand: form.brand.trim() || undefined,
                    compareAtPrice,
                    costPrice,
                    currency: form.currency.trim().toUpperCase() || 'USD',
                    lowStockThreshold,
                    images: entries
                        .filter((entry) => !entry.file)
                        .map((entry) => entry.src),
                    hasVariants: variants.length > 0,
                    variants,
                    tags: form.tags
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean),
                    status: form.status as 'active' | 'draft' | 'inactive',
                    isFeatured: form.isFeatured,
                    weight,
                    weightUnit: form.weightUnit,
                },
                entries
                    .filter((entry) => entry.file)
                    .map((entry) => entry.file as File),
                product?.images.filter(
                    (src) => !entries.some((entry) => entry.src === src),
                ) ?? [],
            );
        } catch (err) {
            setError(saveErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    function addVariant() {
        setVariants((current) => [
            ...current,
            {
                id: crypto.randomUUID(),
                name: '',
                sku: '',
                options: { color: '', size: '' },
                price: Number(form.price) || 0,
                stock: 0,
            },
        ]);
    }

    function updateVariant(index: number, patch: Partial<ProductVariant>) {
        setVariants((current) =>
            current.map((variant, i) =>
                i === index ? { ...variant, ...patch } : variant,
            ),
        );
    }

    function updateVariantOption(
        index: number,
        key: 'color' | 'size',
        value: string,
    ) {
        setVariants((current) =>
            current.map((variant, i) =>
                i === index
                    ? {
                          ...variant,
                          options: { ...variant.options, [key]: value },
                      }
                    : variant,
            ),
        );
    }

    return (
        <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(({ key, label, type, required }) => (
                    <label
                        key={key}
                        className={`text-sm font-medium ${key === 'name' ? 'sm:col-span-2' : ''}`}
                    >
                        {label}
                        <input
                            className={input}
                            type={type}
                            required={required}
                            min={type === 'number' ? '0.01' : undefined}
                            step={type === 'number' ? '0.01' : undefined}
                            value={form[key]}
                            onChange={(e) =>
                                setForm({ ...form, [key]: e.target.value })
                            }
                        />
                    </label>
                ))}
                <label className="text-sm font-medium">
                    Category
                    <select
                        className={input}
                        value={form.category}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                category: e.target.value as Category,
                            })
                        }
                    >
                        <option>Women</option>
                        <option>Men</option>
                        <option>Kids</option>
                    </select>
                </label>
            </div>

            <div className="space-y-3">
                <h3 className="text-sm font-semibold">Product details</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                        Slug
                        <input
                            className={input}
                            value={form.slug}
                            onChange={(e) =>
                                setForm({ ...form, slug: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        SKU
                        <input
                            className={input}
                            value={form.sku}
                            onChange={(e) =>
                                setForm({ ...form, sku: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Category ID
                        <input
                            className={input}
                            value={form.categoryId}
                            onChange={(e) =>
                                setForm({ ...form, categoryId: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Category name
                        <input
                            className={input}
                            value={form.categoryName}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    categoryName: e.target.value,
                                })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Brand
                        <input
                            className={input}
                            value={form.brand}
                            onChange={(e) =>
                                setForm({ ...form, brand: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Currency
                        <input
                            className={input}
                            value={form.currency}
                            onChange={(e) =>
                                setForm({ ...form, currency: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Compare-at price ($)
                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            className={input}
                            value={form.compareAtPrice}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    compareAtPrice: e.target.value,
                                })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Cost price ($)
                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            className={input}
                            value={form.costPrice}
                            onChange={(e) =>
                                setForm({ ...form, costPrice: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Low stock threshold
                        <input
                            required
                            type="number"
                            min="0"
                            step="1"
                            className={input}
                            value={form.lowStockThreshold}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    lowStockThreshold: e.target.value,
                                })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Weight
                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            className={input}
                            value={form.weight}
                            onChange={(e) =>
                                setForm({ ...form, weight: e.target.value })
                            }
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Weight unit
                        <select
                            className={input}
                            value={form.weightUnit}
                            onChange={(e) =>
                                setForm({ ...form, weightUnit: e.target.value })
                            }
                        >
                            <option>kg</option>
                            <option>g</option>
                            <option>lb</option>
                        </select>
                    </label>
                    <label className="text-sm font-medium">
                        Status
                        <select
                            className={input}
                            value={form.status}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    status: e.target.value as
                                        | 'active'
                                        | 'draft'
                                        | 'inactive',
                                })
                            }
                        >
                            <option value="active">Active</option>
                            <option value="draft">Draft</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <label className="text-sm font-medium">
                        Tags
                        <input
                            className={input}
                            value={form.tags}
                            placeholder="sneakers, running, shoes"
                            onChange={(e) =>
                                setForm({ ...form, tags: e.target.value })
                            }
                        />
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium">
                        <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    isFeatured: e.target.checked,
                                })
                            }
                        />{' '}
                        Featured product
                    </label>
                    <label className="text-sm font-medium sm:col-span-2">
                        Description
                        <textarea
                            rows={4}
                            className={input}
                            value={form.description}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    description: e.target.value,
                                })
                            }
                        />
                    </label>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Product variants</h3>
                    <button
                        type="button"
                        className={secondary}
                        onClick={addVariant}
                    >
                        <Plus className="size-4" /> Add variant
                    </button>
                </div>
                {variants.map((variant, index) => (
                    <div
                        key={variant.id}
                        className="space-y-3 rounded-lg border border-stone-200 p-3"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                                Variant {index + 1}
                            </span>
                            <button
                                type="button"
                                aria-label={`Remove variant ${index + 1}`}
                                className="rounded p-1 hover:bg-stone-100"
                                onClick={() =>
                                    setVariants((current) =>
                                        current.filter((_, i) => i !== index),
                                    )
                                }
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="text-sm font-medium">
                                Name
                                <input
                                    required
                                    className={input}
                                    value={variant.name}
                                    onChange={(e) =>
                                        updateVariant(index, {
                                            name: e.target.value,
                                        })
                                    }
                                />
                            </label>
                            <label className="text-sm font-medium">
                                SKU
                                <input
                                    required
                                    className={input}
                                    value={variant.sku}
                                    onChange={(e) =>
                                        updateVariant(index, {
                                            sku: e.target.value,
                                        })
                                    }
                                />
                            </label>
                            <label className="text-sm font-medium">
                                Color
                                <input
                                    className={input}
                                    value={variant.options.color}
                                    onChange={(e) =>
                                        updateVariantOption(
                                            index,
                                            'color',
                                            e.target.value,
                                        )
                                    }
                                />
                            </label>
                            <label className="text-sm font-medium">
                                Size
                                <input
                                    className={input}
                                    value={variant.options.size}
                                    onChange={(e) =>
                                        updateVariantOption(
                                            index,
                                            'size',
                                            e.target.value,
                                        )
                                    }
                                />
                            </label>
                            <label className="text-sm font-medium">
                                Price ($)
                                <input
                                    required
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    className={input}
                                    value={variant.price || ''}
                                    onChange={(e) =>
                                        updateVariant(index, {
                                            price: Number(e.target.value),
                                        })
                                    }
                                />
                            </label>
                            <label className="text-sm font-medium">
                                Stock
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="1"
                                    className={input}
                                    value={variant.stock}
                                    onChange={(e) =>
                                        updateVariant(index, {
                                            stock: Number(e.target.value),
                                        })
                                    }
                                />
                            </label>
                        </div>
                    </div>
                ))}
                {variants.length === 0 && (
                    <p className="text-sm text-stone-500">
                        No variants. This product has one standard option.
                    </p>
                )}
            </div>

            <div>
                <p className="mb-2 text-sm font-medium">Images</p>
                <div className="grid grid-cols-3 gap-3">
                    {entries.map((entry, index) => (
                        <div key={entry.src} className="relative aspect-square">
                            <img
                                src={entry.src}
                                alt={`Product image ${index + 1}`}
                                className="size-full rounded-lg object-cover"
                            />
                            {index === 0 && (
                                <span className="absolute bottom-1 left-1 rounded bg-white px-1.5 text-xs font-medium">
                                    Cover
                                </span>
                            )}
                            <button
                                type="button"
                                aria-label={`Remove image ${index + 1}`}
                                className="absolute top-1 right-1 rounded-full bg-white p-1 shadow"
                                onClick={() => removeImage(index)}
                            >
                                <X className="size-3.5" />
                            </button>
                        </div>
                    ))}
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-stone-300 text-xs text-stone-500 hover:bg-stone-50 focus-within:outline-2 focus-within:outline-emerald-500">
                        <ImagePlus className="size-5" /> Upload
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            className="sr-only"
                            onChange={addImages}
                            disabled={busy}
                        />
                    </label>
                </div>
                {error && (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                        {error}
                    </p>
                )}
            </div>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    className={secondary}
                    onClick={onCancel}
                    disabled={busy}
                >
                    Cancel
                </button>
                <button type="submit" className={primary} disabled={busy}>
                    {busy
                        ? 'Saving...'
                        : product
                          ? 'Save changes'
                          : 'Add product'}
                </button>
            </div>
        </form>
    );
}

const Products = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [editing, setEditing] = useState<Product>();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [createOpen, setCreateOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState('');
    const dialogRef = useRef<HTMLDialogElement>(null);
    const deleteDialogRef = useRef<HTMLDialogElement>(null);
    const [pendingDelete, setPendingDelete] = useState<Product>();

    useEffect(
        () =>
            onSnapshot(
                query(productsRef, orderBy('createdAt', 'desc')),
                (snapshot) => {
                    setProducts(
                        snapshot.docs.map(
                            (item) =>
                                ({ id: item.id, ...item.data() }) as Product,
                        ),
                    );
                    setLoading(false);
                    setPageError('');
                },
                (error) => {
                    setPageError(error.message);
                    setLoading(false);
                },
            ),
        [],
    );

    function openCreate() {
        setCreateOpen(true);
        dialogRef.current?.showModal();
    }

    function openDelete(product: Product) {
        setPendingDelete(product);
        deleteDialogRef.current?.showModal();
    }

    async function confirmDelete() {
        const product = pendingDelete;
        deleteDialogRef.current?.close();
        setPendingDelete(undefined);
        if (product) await remove(product);
    }

    async function saveImages(files: File[]) {
        return Promise.all(files.map(uploadImage));
    }

    async function create(values: ProductValues, files: File[]) {
        const created = await addDoc(productsRef, {
            ...cleanCreateValues(values),
            color: values.variants?.[0]?.options.color ?? '',
            rating: 4.8,
            createdAt: serverTimestamp(),
        });
        if (files.length) {
            const uploaded = await saveImages(files);
            await updateDoc(created, {
                images: [...values.images, ...uploaded],
            });
        }
        dialogRef.current?.close();
    }

    async function update(
        values: ProductValues,
        files: File[],
        removedUrls: string[],
    ) {
        if (!editing) return;
        const productRef = doc(db, 'products', editing.id);
        const {
            oldPrice,
            slug,
            description,
            sku,
            categoryId,
            categoryName,
            brand,
            compareAtPrice,
            costPrice,
            currency,
            lowStockThreshold,
            hasVariants,
            variants,
            tags,
            status,
            isFeatured,
            weight,
            weightUnit,
            ...required
        } = values;
        await updateDoc(productRef, {
            ...required,
            oldPrice: oldPrice ?? deleteField(),
            slug: slug ?? deleteField(),
            description: description ?? deleteField(),
            sku: sku ?? deleteField(),
            categoryId: categoryId ?? deleteField(),
            categoryName: categoryName ?? deleteField(),
            brand: brand ?? deleteField(),
            compareAtPrice: compareAtPrice ?? deleteField(),
            costPrice: costPrice ?? deleteField(),
            currency: currency ?? deleteField(),
            lowStockThreshold: lowStockThreshold ?? deleteField(),
            hasVariants: hasVariants ?? deleteField(),
            variants: variants ?? deleteField(),
            tags: tags ?? deleteField(),
            status: status ?? deleteField(),
            isFeatured: isFeatured ?? deleteField(),
            weight: weight ?? deleteField(),
            weightUnit: weightUnit ?? deleteField(),
            updatedAt: serverTimestamp(),
        });
        await Promise.all(removedUrls.map(deleteImage));
        await updateDoc(productRef, {
            images: values.images,
        });
        if (files.length) {
            const uploaded = await saveImages(files);
            await updateDoc(productRef, {
                images: [...values.images, ...uploaded],
            });
        }
        setDrawerOpen(false);
    }

    async function remove(product: Product) {
        try {
            await deleteDoc(doc(db, 'products', product.id));
            await Promise.all(product.images.map(deleteImage));
        } catch (error) {
            setPageError(
                error instanceof Error &&
                    error.message.includes('Image delete failed')
                    ? 'The product was deleted, but one or more images could not be deleted from Cloudinary.'
                    : error instanceof Error
                      ? error.message
                      : 'Could not delete the product.',
            );
        }
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Products</h1>
                <button type="button" className={primary} onClick={openCreate}>
                    <Plus className="size-4" /> Add product
                </button>
            </div>
            {pageError && (
                <p
                    role="alert"
                    className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                    {pageError}
                </p>
            )}
            {loading ? (
                <p className="mt-8 text-stone-500">Loading products...</p>
            ) : (
                <div className="mt-6 overflow-x-auto border border-stone-200 bg-white">
                    <table className="w-full min-w-160 text-left text-sm">
                        <thead className="bg-stone-100 text-stone-600">
                            <tr>
                                {[
                                    'Product',
                                    'Category',
                                    'Color',
                                    'Price',
                                    'Badge',
                                ].map((h) => (
                                    <th
                                        key={h}
                                        className="px-4 py-3 font-semibold"
                                    >
                                        {h}
                                    </th>
                                ))}
                                <th className="px-4 py-3">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {products.map((p) => (
                                <tr key={p.id} className="hover:bg-stone-50">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={p.images[0]}
                                                alt=""
                                                className="size-12 rounded-lg bg-stone-100 object-cover"
                                            />
                                            <span className="font-medium">
                                                {p.name}
                                            </span>
                                            {p.images.length > 1 && (
                                                <span className="text-xs text-stone-500">
                                                    +{p.images.length - 1}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">{p.category}</td>
                                    <td className="px-4 py-3">{p.color}</td>
                                    <td className="px-4 py-3">
                                        ${p.price}{' '}
                                        {p.oldPrice && (
                                            <del className="text-stone-400">
                                                ${p.oldPrice}
                                            </del>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        {p.badge || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            aria-label={`Edit ${p.name}`}
                                            className="rounded-lg p-2 hover:bg-stone-200 cursor-pointer"
                                            onClick={() => {
                                                setEditing(p);
                                                setDrawerOpen(true);
                                            }}
                                        >
                                            <Pencil className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={`Delete ${p.name}`}
                                            className="rounded-lg p-2 hover:bg-red-400 cursor-pointer"
                                            onClick={() => openDelete(p)}
                                        >
                                            <Trash className="size-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {products.length === 0 && (
                        <p className="p-8 text-center text-stone-500">
                            No products yet.
                        </p>
                    )}
                </div>
            )}

            <dialog
                ref={dialogRef}
                onClose={() => setCreateOpen(false)}
                className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl p-6 shadow-xl backdrop:bg-black/40"
            >
                <h2 className="mb-5 text-xl font-bold">Add product</h2>
                {createOpen && (
                    <ProductForm
                        onSave={create}
                        onCancel={() => dialogRef.current?.close()}
                    />
                )}
            </dialog>

            <dialog
                ref={deleteDialogRef}
                onClose={() => setPendingDelete(undefined)}
                className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl p-6 shadow-xl backdrop:bg-black/40"
            >
                <h2 className="text-xl font-bold">Delete product?</h2>
                <p className="mt-3 text-sm text-stone-600">
                    Are you sure, you want to delete "{pendingDelete?.name}" ?
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        className={secondary}
                        onClick={() => deleteDialogRef.current?.close()}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        onClick={() => void confirmDelete()}
                    >
                        Delete
                    </button>
                </div>
            </dialog>

            <Drawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                swipeDirection="right"
            >
                <DrawerContent className="w-full! max-w-xl! rounded-none!">
                    <DrawerHeader>
                        <DrawerTitle>Edit product</DrawerTitle>
                    </DrawerHeader>
                    <div className="min-h-0 flex-1 overflow-y-auto p-4">
                        {editing && (
                            <ProductForm
                                key={editing.id}
                                product={editing}
                                onSave={update}
                                onCancel={() => setDrawerOpen(false)}
                            />
                        )}
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
};

export default Products;
