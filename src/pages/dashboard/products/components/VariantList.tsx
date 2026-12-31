import { Plus, X } from "lucide-react";
import type { useVariants } from "../hooks/useVariants";
import { input, secondary } from "../styles";

export function VariantList({ items, add, update, remove }: ReturnType<typeof useVariants>) {
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Product variants</h3>
                <button type="button" className={secondary} onClick={add}><Plus className="size-4" /> Add variant</button>
            </div>
            {items.map((variant, index) => (
                <div key={variant.id} className="space-y-3 rounded-lg border border-stone-200 p-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Variant {index + 1}</span>
                        <button type="button" aria-label={`Remove variant ${index + 1}`} className="rounded p-1 hover:bg-stone-100" onClick={() => remove(index)}>
                            <X className="size-4" />
                        </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-sm font-medium">Name<input required className={input} value={variant.name} onChange={(e) => update(index, { name: e.target.value })} /></label>
                        <label className="text-sm font-medium">SKU<input required className={input} value={variant.sku} onChange={(e) => update(index, { sku: e.target.value })} /></label>
                        <label className="text-sm font-medium">Color<input className={input} value={variant.options.color} onChange={(e) => update(index, { options: { ...variant.options, color: e.target.value } })} /></label>
                        <label className="text-sm font-medium">Size<input className={input} value={variant.options.size} onChange={(e) => update(index, { options: { ...variant.options, size: e.target.value } })} /></label>
                        <label className="text-sm font-medium">Price ($)<input required type="number" min="0.01" step="0.01" className={input} value={variant.price || ""} onChange={(e) => update(index, { price: Number(e.target.value) })} /></label>
                        <label className="text-sm font-medium">Stock<input required type="number" min="0" step="1" className={input} value={variant.stock} onChange={(e) => update(index, { stock: Number(e.target.value) })} /></label>
                    </div>
                </div>
            ))}
            {items.length === 0 && <p className="text-sm text-stone-500">No variants. This product has one standard option.</p>}
        </div>
    );
}
