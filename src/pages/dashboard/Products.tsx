import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, Trash, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../../components/ui/drawer";

type Product = {
    id: number;
    name: string;
    category: "Women" | "Men" | "Kids";
    price: number;
    oldPrice?: number;
    rating: number;
    badge?: string;
    images: string[];
    color: string;
};

type ProductValues = Omit<Product, "id" | "rating">;

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=200&q=80`;

const fakeProducts: Product[] = [
    { id: 1, name: "Linen Relaxed Shirt", category: "Women", price: 48, oldPrice: 62, rating: 4.9, badge: "Best seller", color: "Sand", images: [img("1594633312681-425c7b97ccd1")] },
    { id: 2, name: "Everyday Denim Jacket", category: "Men", price: 72, rating: 4.8, badge: "New", color: "Blue", images: [img("1523205771623-e0faa4d2813d")] },
    { id: 3, name: "Soft Cotton Essentials", category: "Kids", price: 29, oldPrice: 38, rating: 4.7, color: "Cream", images: [img("1519238355482-3c5c4a5d6a7b")] },
    { id: 4, name: "Classic Pleated Dress", category: "Women", price: 68, rating: 4.9, badge: "Trending", color: "Black", images: [img("1572804013427-4d7ca7268217")] },
];

const fields = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "price", label: "Price ($)", type: "number", required: true },
    { key: "oldPrice", label: "Old price ($)", type: "number", required: false },
    { key: "color", label: "Color", type: "text", required: true },
    { key: "badge", label: "Badge", type: "text", required: false },
] as const;

const input = "mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal focus:outline-2 focus:outline-emerald-500";
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700";
const secondary = "rounded-lg px-4 py-2 text-sm font-semibold hover:bg-stone-100";

function ProductForm({ product, onSave, onCancel }: {
    product?: Product;
    onSave: (values: ProductValues) => void;
    onCancel: () => void;
}) {
    const [form, setForm] = useState({
        name: product?.name ?? "",
        category: product?.category ?? ("Women" as Product["category"]),
        price: product ? String(product.price) : "",
        oldPrice: product?.oldPrice ? String(product.oldPrice) : "",
        color: product?.color ?? "",
        badge: product?.badge ?? "",
    });
    const [images, setImages] = useState<string[]>(product?.images ?? []);
    const [error, setError] = useState("");

    function addImages(e: ChangeEvent<HTMLInputElement>) {
        const urls = Array.from(e.target.files ?? []).map((file) => URL.createObjectURL(file));
        setImages((current) => [...current, ...urls]);
        setError("");
        e.target.value = "";
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        if (images.length === 0) return setError("Upload at least one image.");

        onSave({
            name: form.name.trim(),
            category: form.category,
            price: Number(form.price),
            oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
            color: form.color.trim(),
            badge: form.badge.trim() || undefined,
            images,
        });
    }

    return (
        <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(({ key, label, type, required }) => (
                    <label key={key} className={`text-sm font-medium ${key === "name" ? "sm:col-span-2" : ""}`}>
                        {label}
                        <input
                            className={input}
                            type={type}
                            required={required}
                            min={type === "number" ? "0.01" : undefined}
                            step={type === "number" ? "0.01" : undefined}
                            value={form[key]}
                            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        />
                    </label>
                ))}
                <label className="text-sm font-medium">
                    Category
                    <select className={input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Product["category"] })}>
                        <option>Women</option>
                        <option>Men</option>
                        <option>Kids</option>
                    </select>
                </label>
            </div>

            <div>
                <p className="mb-2 text-sm font-medium">Images</p>
                <div className="grid grid-cols-3 gap-3">
                    {images.map((src, index) => (
                        <div key={src} className="relative aspect-square">
                            <img src={src} alt={`Product image ${index + 1}`} className="size-full rounded-lg object-cover" />
                            {index === 0 && <span className="absolute bottom-1 left-1 rounded bg-white px-1.5 text-xs font-medium">Cover</span>}
                            <button type="button" aria-label={`Remove image ${index + 1}`} className="absolute top-1 right-1 rounded-full bg-white p-1 shadow" onClick={() => setImages(images.filter((_, i) => i !== index))}>
                                <X className="size-3.5" />
                            </button>
                        </div>
                    ))}
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-stone-300 text-xs text-stone-500 hover:bg-stone-50 focus-within:outline-2 focus-within:outline-emerald-500">
                        <ImagePlus className="size-5" />
                        Upload
                        <input type="file" accept="image/*" multiple className="sr-only" onChange={addImages} />
                    </label>
                </div>
                {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
            </div>

            <div className="flex justify-end gap-3">
                <button type="button" className={secondary} onClick={onCancel}>Cancel</button>
                <button type="submit" className={primary}>{product ? "Save changes" : "Add product"}</button>
            </div>
        </form>
    );
}

const Products = () => {
    const [products, setProducts] = useState<Product[]>(fakeProducts);
    const [editing, setEditing] = useState<Product>();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [createOpen, setCreateOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    function openCreate() {
        setCreateOpen(true);
        dialogRef.current?.showModal();
    }

    function create(values: ProductValues) {
        setProducts((current) => [...current, { ...values, id: Math.max(0, ...current.map((p) => p.id)) + 1, rating: 4.8 }]);
        dialogRef.current?.close();
    }

    function update(values: ProductValues) {
        setProducts((current) => current.map((p) => (p.id === editing?.id ? { ...p, ...values } : p)));
        setDrawerOpen(false);
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Products</h1>
                <button type="button" className={primary} onClick={openCreate}>
                    <Plus className="size-4" /> Add product
                </button>
            </div>

            <div className="overflow-x-auto  border border-stone-200 bg-white">
                <table className="w-full min-w-160 text-left text-sm">
                    <thead className="bg-stone-100 text-stone-600">
                        <tr>
                            {["Product", "Category", "Color", "Price", "Badge"].map((h) => (
                                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                            ))}
                            <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-stone-50">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <img src={p.images[0]} alt="" className="size-12 rounded-lg bg-stone-100 object-cover" />
                                        <span className="font-medium">{p.name}</span>
                                        {p.images.length > 1 && <span className="text-xs text-stone-500">+{p.images.length - 1}</span>}
                                    </div>
                                </td>
                                <td className="px-4 py-3">{p.category}</td>
                                <td className="px-4 py-3">{p.color}</td>
                                <td className="px-4 py-3">
                                    ${p.price} {p.oldPrice && <del className="text-stone-400">${p.oldPrice}</del>}
                                </td>
                                <td className="px-4 py-3">{p.badge || "-"}</td>
                                <td className="px-4 py-3 text-right">
                                    <button type="button" aria-label={`Edit ${p.name}`} className="rounded-lg p-2 hover:bg-stone-200 cursor-pointer" onClick={() => { setEditing(p); setDrawerOpen(true); }}>
                                        <Pencil className="size-4" />
                                    </button>
                                    <button type="button" aria-label={`Edit ${p.name}`} className="rounded-lg p-2 hover:bg-red-400 cursor-pointer">
                                        <Trash className="size-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <dialog ref={dialogRef} onClose={() => setCreateOpen(false)} className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl p-6 shadow-xl backdrop:bg-black/40">
                <h2 className="mb-5 text-xl font-bold">Add product</h2>
                {createOpen && <ProductForm onSave={create} onCancel={() => dialogRef.current?.close()} />}
            </dialog>

            <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} swipeDirection="right">
                <DrawerContent className="w-full! max-w-xl! rounded-none!">
                    <DrawerHeader>
                        <DrawerTitle>Edit product</DrawerTitle>
                    </DrawerHeader>
                    <div className="min-h-0 flex-1 overflow-y-auto p-4">
                        {editing && <ProductForm key={editing.id} product={editing} onSave={update} onCancel={() => setDrawerOpen(false)} />}
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
};

export default Products;