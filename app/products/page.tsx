import React from "react";
import { Product } from "@/types";
import ProtectedRoute from "@/components/ProtectedRoute";
import ProductCatalog from "@/components/ProductCatalog";

// Fetch en servidor con ISR (revalidación cada 3600 segundos = 1 hora)
async function getProducts(): Promise<Product[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://dummyjson.com";
  const res = await fetch(`${apiUrl}/products?limit=0`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error("Error al cargar el catálogo de productos desde la API");
  }

  const data = await res.json();
  return data.products;
}

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Catálogo de Productos
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Explora, filtra y analiza el inventario disponible en tiempo real
          </p>
        </div>

        <ProductCatalog initialProducts={products} />
      </div>
    </ProtectedRoute>
  );
}
