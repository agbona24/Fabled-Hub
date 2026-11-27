"use client";

import { createContext, useContext } from "react";
import type { Product } from "@/lib/data";

const ProductsContext = createContext<Product[]>([]);

// Hands the current catalog to the cart, shop and saved screens.
export function ProductsProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <ProductsContext value={products}>{children}</ProductsContext>;
}

export function useProducts() {
  return useContext(ProductsContext);
}
