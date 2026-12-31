import { useEffect, useState } from "react";
import { deleteProduct, subscribeProducts } from "../services/productService";
import type { Product } from "../types";
import { deleteErrorMessage } from "../utils/errors";

export function useProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => subscribeProducts(
        (items) => {
            setProducts(items);
            setLoading(false);
            setError("");
        },
        (err) => {
            setError(err.message);
            setLoading(false);
        },
    ), []);

    async function remove(product: Product) {
        try {
            await deleteProduct(product);
        } catch (err) {
            setError(deleteErrorMessage(err));
        }
    }

    return { products, loading, error, remove };
}
