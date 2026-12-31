import type { InputHTMLAttributes } from "react";
import { input } from "../styles";
import type { ProductStatus } from "../types";
import type { FormState, SetField } from "../utils/productForm";

type TextKey = Exclude<keyof FormState, "category" | "status" | "isFeatured">;
type Field = { key: TextKey; label: string } & InputHTMLAttributes<HTMLInputElement>;

const money = { type: "number", min: "0.01", step: "0.01" };

const fields: Field[] = [
    { key: "slug", label: "Slug" },
    { key: "sku", label: "SKU" },
    { key: "categoryId", label: "Category ID" },
    { key: "categoryName", label: "Category name" },
    { key: "brand", label: "Brand" },
    { key: "currency", label: "Currency" },
    { key: "compareAtPrice", label: "Compare-at price ($)", ...money },
    { key: "costPrice", label: "Cost price ($)", ...money },
    { key: "lowStockThreshold", label: "Low stock threshold", type: "number", min: "0", step: "1", required: true },
    { key: "weight", label: "Weight", ...money },
];

export function DetailFields({ form, setField }: { form: FormState; setField: SetField }) {
    return (
        <div className="space-y-3">
            <h3 className="text-sm font-semibold">Product details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(({ key, label, ...props }) => (
                    <label key={key} className="text-sm font-medium">
                        {label}
                        <input {...props} className={input} value={form[key]} onChange={(e) => setField(key, e.target.value)} />
                    </label>
                ))}
                <label className="text-sm font-medium">
                    Weight unit
                    <select className={input} value={form.weightUnit} onChange={(e) => setField("weightUnit", e.target.value)}>
                        <option>kg</option>
                        <option>g</option>
                        <option>lb</option>
                    </select>
                </label>
                <label className="text-sm font-medium">
                    Status
                    <select className={input} value={form.status} onChange={(e) => setField("status", e.target.value as ProductStatus)}>
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </label>
                <label className="text-sm font-medium">
                    Tags
                    <input className={input} value={form.tags} placeholder="sneakers, running, shoes" onChange={(e) => setField("tags", e.target.value)} />
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={form.isFeatured} onChange={(e) => setField("isFeatured", e.target.checked)} /> Featured product
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                    Description
                    <textarea rows={4} className={input} value={form.description} onChange={(e) => setField("description", e.target.value)} />
                </label>
            </div>
        </div>
    );
}
