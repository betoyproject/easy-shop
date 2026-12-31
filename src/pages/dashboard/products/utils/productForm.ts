import type { Category, ImageEntry, Product, ProductStatus, ProductValues, ProductVariant } from "../types";

const text = (value?: number) => (value ? String(value) : "");

export function toFormState(product?: Product) {
    return {
        name: product?.name ?? "",
        category: product?.category ?? ("Women" as Category),
        price: product ? String(product.price) : "",
        oldPrice: text(product?.oldPrice),
        slug: product?.slug ?? "",
        description: product?.description ?? "",
        sku: product?.sku ?? "",
        categoryId: product?.categoryId ?? "",
        categoryName: product?.categoryName ?? product?.category ?? "",
        brand: product?.brand ?? "",
        compareAtPrice: text(product?.compareAtPrice),
        costPrice: text(product?.costPrice),
        currency: product?.currency ?? "USD",
        lowStockThreshold: String(product?.lowStockThreshold ?? 5),
        tags: product?.tags?.join(", ") ?? "",
        status: (product?.status ?? "active") as ProductStatus,
        isFeatured: product?.isFeatured ?? false,
        weight: text(product?.weight),
        weightUnit: product?.weightUnit ?? "kg",
    };
}

export type FormState = ReturnType<typeof toFormState>;
export type SetField = <K extends keyof FormState>(key: K, value: FormState[K]) => void;

const optionalNumber = (value: string) => (value ? Number(value) : undefined);
const optionalText = (value: string) => value.trim() || undefined;
const isPositive = (value?: number) => value === undefined || (Number.isFinite(value) && value > 0);

/** Returns null when a numeric field is invalid. */
export function toProductValues(form: FormState, variants: ProductVariant[], entries: ImageEntry[]): ProductValues | null {
    const price = Number(form.price);
    const oldPrice = optionalNumber(form.oldPrice);
    const compareAtPrice = optionalNumber(form.compareAtPrice);
    const costPrice = optionalNumber(form.costPrice);
    const weight = optionalNumber(form.weight);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (![price, oldPrice, compareAtPrice, costPrice, weight].every(isPositive) ||
        !Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) {
        return null;
    }

    return {
        name: form.name.trim(),
        category: form.category,
        price,
        oldPrice,
        slug: optionalText(form.slug),
        description: optionalText(form.description),
        sku: optionalText(form.sku),
        categoryId: optionalText(form.categoryId),
        categoryName: optionalText(form.categoryName),
        brand: optionalText(form.brand),
        compareAtPrice,
        costPrice,
        currency: form.currency.trim().toUpperCase() || "USD",
        lowStockThreshold,
        images: entries.filter((entry) => !entry.file).map((entry) => entry.src),
        hasVariants: variants.length > 0,
        variants,
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        status: form.status,
        isFeatured: form.isFeatured,
        weight,
        weightUnit: form.weightUnit,
    };
}
