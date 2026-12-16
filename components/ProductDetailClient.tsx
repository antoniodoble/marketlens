"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Product } from "@/types";
import { API_URL } from "@/lib/api";
import { formatCategory } from "@/lib/format";

interface ProductDetailClientProps {
  initialProduct: Product;
}

export default function ProductDetailClient({
  initialProduct,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const [product, setProduct] = useState<Product>(initialProduct);
  const [selectedImage, setSelectedImage] = useState<string>(
    initialProduct.images?.[0] || initialProduct.thumbnail || "",
  );

  // Estados para edición (PUT)
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(initialProduct.title);
  const [price, setPrice] = useState(String(initialProduct.price));
  const [stock, setStock] = useState(String(initialProduct.stock));
  const [description, setDescription] = useState(initialProduct.description);

  // Estados de carga y feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Oculta automáticamente el mensaje de éxito tras 3 segundos
  useEffect(() => {
    if (feedback?.type !== "success") return;
    const timer = setTimeout(() => setFeedback(null), 3000);
    return () => clearTimeout(timer);
  }, [feedback]);

  // Actualizar producto (PUT)
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(`${API_URL}/products/${product.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          price: parseFloat(price),
          stock: parseInt(stock, 10),
          description,
        }),
      });

      if (!response.ok) {
        throw new Error("No se pudo actualizar el producto");
      }

      const updatedData = await response.json();

      setProduct((prev) => ({
        ...prev,
        title: updatedData.title ?? title,
        price: updatedData.price ?? parseFloat(price),
        stock: updatedData.stock ?? parseInt(stock, 10),
        description: updatedData.description ?? description,
      }));

      setIsEditing(false);
      setFeedback({
        type: "success",
        message:
          "Producto actualizado correctamente (simulación PUT en DummyJSON).",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Error al actualizar el producto",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Eliminar producto (DELETE)
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres eliminar "${product.title}"?`,
    );
    if (!confirmed) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(`${API_URL}/products/${product.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("No se pudo eliminar el producto");
      }

      router.push("/");
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Error al eliminar el producto",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Navegación superior */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
        >
          ← Volver al catálogo
        </Link>
        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsEditing(!isEditing);
                setFeedback(null);
              }}
              className="px-4 py-2 rounded-lg text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              {isEditing ? "Cancelar edición" : "Editar producto"}
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400 transition-colors cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        )}
      </div>

      {/* Mensaje de confirmación / error */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Tarjeta principal de detalle o formulario de edición */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 sm:p-8">
          {/* Galería de imágenes */}
          <div className="space-y-4">
            <div className="aspect-square bg-slate-100 rounded-xl relative flex items-center justify-center overflow-hidden">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt={product.title}
                  fill
                  sizes="(min-width: 1024px) 480px, 100vw"
                  priority
                  className="object-contain p-6"
                />
              ) : (
                <span className="text-xs text-slate-400">
                  Sin imagen disponible
                </span>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-lg border-2 p-1 bg-slate-50 flex-shrink-0 cursor-pointer ${
                      selectedImage === img
                        ? "border-indigo-600"
                        : "border-slate-200"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.title} ${idx + 1}`}
                      width={56}
                      height={56}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información o formulario PUT */}
          <div className="flex flex-col justify-between">
            {isEditing && isAuthenticated ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Editar datos del producto
                </h2>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Título
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Precio ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 cursor-pointer"
                  >
                    {isSubmitting ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 capitalize">
                      {formatCategory(product.category)}
                    </span>
                    {product.brand && (
                      <span className="text-xs font-medium text-slate-500">
                        Marca:{" "}
                        <strong className="text-slate-700">
                          {product.brand}
                        </strong>
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    {product.title}
                  </h1>
                </div>

                <div className="flex items-baseline gap-4">
                  <span className="text-3xl font-bold text-indigo-600">
                    ${product.price.toFixed(2)}
                  </span>
                  {product.discountPercentage !== undefined &&
                    product.discountPercentage > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                        -{product.discountPercentage}% DTO
                      </span>
                    )}
                </div>

                <p className="text-slate-600 text-sm leading-relaxed">
                  {product.description}
                </p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
                  <div>
                    <span className="text-slate-500 block text-xs">
                      Valoración
                    </span>
                    <span className="font-semibold text-amber-500">
                      ★ {product.rating.toFixed(2)} / 5
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-xs">
                      Disponibilidad
                    </span>
                    <span
                      className={`font-semibold ${
                        product.stock > 10
                          ? "text-emerald-600"
                          : "text-orange-600"
                      }`}
                    >
                      {product.stock} unidades en stock
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
