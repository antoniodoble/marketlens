import React from "react";
import { notFound } from "next/navigation";
import { Product } from "@/types";
import ProtectedRoute from "@/components/ProtectedRoute";
import ProductDetailClient from "@/components/ProductDetailClient";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

async function getProductById(id: string): Promise<Product | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://dummyjson.com";
  const res = await fetch(`${apiUrl}/products/${id}`, {
    next: { revalidate: 3600 },
  });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error("Error al obtener el detalle del producto");
  }

  return res.json();
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <ProductDetailClient initialProduct={product} />
      </div>
    </ProtectedRoute>
  );
}
