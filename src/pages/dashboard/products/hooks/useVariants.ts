import { useState } from "react";
import type { ProductVariant } from "../types";

export function useVariants(initial: ProductVariant[] = [], defaultPrice: number) {
    const [items, setItems] = useState<ProductVariant[]>(initial);

    function add() {
        setItems((current) => [...current, {
            id: crypto.randomUUID(),
            name: "",
            sku: "",
            options: { color: "", size: "" },
            price: defaultPrice,
            stock: 0,
        }]);
    }

    function update(index: number, patch: Partial<ProductVariant>) {
        setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    }

    function remove(index: number) {
        setItems((current) => current.filter((_, i) => i !== index));
    }

    return { items, add, update, remove };
}
