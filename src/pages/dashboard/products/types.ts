export type Category = "Women" | "Men" | "Kids";
export type ProductStatus = "active" | "draft" | "inactive";

export type ProductVariant = {
    id: string;
    name: string;
    sku: string;
    options: { color: string; size: string };
    price: number;
    stock: number;
};

export type Product = {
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
    status?: ProductStatus;
    isFeatured?: boolean;
    weight?: number;
    weightUnit?: string;
};

export type ProductValues = Omit<Product, "id" | "rating" | "color" | "badge"> & {
    color?: string;
    badge?: string;
};

export type ImageEntry = { src: string; file?: File };

export type SaveProduct = (values: ProductValues, files: File[], removedUrls: string[]) => Promise<void>;
