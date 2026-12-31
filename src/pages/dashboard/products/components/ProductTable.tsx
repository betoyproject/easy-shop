import { Pencil, Trash } from "lucide-react";
import type { Product } from "../types";

type Props = { products: Product[]; onEdit: (product: Product) => void; onDelete: (product: Product) => void };

export function ProductTable({ products, onEdit, onDelete }: Props) {
    return (
        <div className="mt-6 overflow-x-auto border border-stone-200 bg-white">
            <table className="w-full min-w-160 text-left text-sm">
                <thead className="bg-stone-100 text-stone-600">
                    <tr>
                        {["Product", "Category", "Color", "Price", "Badge"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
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
                            <td className="px-4 py-3">${p.price} {p.oldPrice && <del className="text-stone-400">${p.oldPrice}</del>}</td>
                            <td className="px-4 py-3">{p.badge || "-"}</td>
                            <td className="px-4 py-3 text-right">
                                <button type="button" aria-label={`Edit ${p.name}`} className="rounded-lg p-2 hover:bg-stone-200 cursor-pointer" onClick={() => onEdit(p)}><Pencil className="size-4" /></button>
                                <button type="button" aria-label={`Delete ${p.name}`} className="rounded-lg p-2 hover:bg-red-400 cursor-pointer" onClick={() => onDelete(p)}><Trash className="size-4" /></button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {products.length === 0 && <p className="p-8 text-center text-stone-500">No products yet.</p>}
        </div>
    );
}
