"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Product } from "@/types";

interface ProductCatalogProps {
  initialProducts: Product[];
}

export default function ProductCatalog({
  initialProducts,
}: ProductCatalogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<
    "default" | "price-asc" | "price-desc" | "rating"
  >("default");

  // Extraer categorías únicas dinámicamente
  const categories = useMemo(() => {
    const unique = Array.from(new Set(initialProducts.map((p) => p.category)));
    return unique.sort();
  }, [initialProducts]);

  // Filtrar y ordenar productos en memoria usando useMemo
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((product) => {
        const matchesSearch =
          product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory =
          selectedCategory === "all" || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [initialProducts, searchTerm, selectedCategory, sortBy]);

  // Calcular KPIs dinámicos del catálogo filtrado
  const stats = useMemo(() => {
    if (filteredProducts.length === 0) {
      return { count: 0, avgPrice: 0, avgRating: 0 };
    }
    const totalPrice = filteredProducts.reduce((acc, p) => acc + p.price, 0);
    const totalRating = filteredProducts.reduce((acc, p) => acc + p.rating, 0);
    return {
      count: filteredProducts.length,
      avgPrice: totalPrice / filteredProducts.length,
      avgRating: totalRating / filteredProducts.length,
    };
  }, [filteredProducts]);

  return (
    <div className="space-y-6">
      {/* Panel de KPIs / Métricas del mercado */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Productos mostrados
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {stats.count}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Precio medio
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            ${stats.avgPrice.toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Valoración media
          </p>
          <p className="text-2xl font-bold text-amber-500 mt-1">
            ★ {stats.avgRating.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Barra de filtros y búsqueda */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar producto por nombre o descripción..."
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filtrar por categoría"
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 capitalize"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.replace("-", " ")}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Ordenar productos"
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="default">Orden por defecto</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="rating">Mejor valorados</option>
          </select>
        </div>
      </div>

      {/* Grid de productos */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-500 text-sm">
            No se encontraron productos que coincidan con tu búsqueda.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
              setSortBy("default");
            }}
            className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col"
            >
              <div className="aspect-square bg-slate-100 relative overflow-hidden flex items-center justify-center p-4">
                {product.thumbnail ? (
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-xs text-slate-400">Sin imagen</span>
                )}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-slate-700 border border-slate-200 capitalize">
                  {product.category.replace("-", " ")}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900 text-sm line-clamp-1 group-hover:text-indigo-600 transition-colors">
                    {product.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900">
                    ${product.price.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-amber-500 font-medium">
                      ★ {product.rating.toFixed(1)}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span
                      className={
                        product.stock > 10
                          ? "text-emerald-600"
                          : "text-orange-600"
                      }
                    >
                      Stock: {product.stock}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
