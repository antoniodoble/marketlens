"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Product } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://dummyjson.com";

type SortOption = "default" | "price-asc" | "price-desc" | "rating";

interface ProductCatalogProps {
  initialProducts: Product[];
}

// Construye la URL de la API según la búsqueda y la categoría activas
function buildProductsUrl(search: string, category: string): string {
  const term = search.trim();
  if (term) {
    return `${API_URL}/products/search?q=${encodeURIComponent(term)}&limit=30`;
  }
  if (category !== "all") {
    return `${API_URL}/products/category/${encodeURIComponent(category)}`;
  }
  return `${API_URL}/products?limit=30`;
}

// Convierte el slug de la categoría en texto legible: "home-decoration" → "home decoration"
function formatCategory(category: string): string {
  return category.replaceAll("-", " ");
}

export default function ProductCatalog({
  initialProducts,
}: ProductCatalogProps) {
  // Lista base: empieza con los productos del Server Component (ISR)
  // y se actualiza con cada nueva petición a la API
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<string[]>([]);

  // Filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("default");

  // Estados de las peticiones a la API
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sesión (useContext a través de useAuth) y producto que se está eliminando
  const { isAuthenticated, token } = useAuth();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Evita repetir en el primer render la petición que ya hizo el servidor
  const isFirstRender = useRef(true);

  // useEffect 1: carga una sola vez la lista completa de categorías
  useEffect(() => {
    fetch(`${API_URL}/products/category-list`)
      .then((res) => (res.ok ? res.json() : []))
      .then((list: string[]) => setCategories(list))
      .catch(() => setCategories([]));
  }, []);

  // useEffect 2: vuelve a pedir productos a la API cuando cambian la búsqueda o la categoría
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();

    // Debounce: espera 400 ms desde la última tecla antes de llamar a la API
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(
          buildProductsUrl(searchTerm, selectedCategory),
          { signal: controller.signal },
        );
        if (!res.ok) {
          throw new Error("No se pudieron cargar los productos");
        }
        const data = await res.json();
        setProducts(data.products);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Error al cargar los productos",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 400);

    // Limpieza: cancela el temporizador y la petición anterior
    // si el usuario sigue escribiendo o cambia de categoría
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, selectedCategory]);

  // useMemo: lista mostrada (búsqueda por título, categoría, rango de precio y orden).
  // Solo se recalcula cuando cambia alguna de sus dependencias.
  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const min = minPrice === "" ? 0 : Number(minPrice);
    const max = maxPrice === "" ? Infinity : Number(maxPrice);

    return products
      .filter((p) => p.title.toLowerCase().includes(term))
      .filter(
        (p) => selectedCategory === "all" || p.category === selectedCategory,
      )
      .filter((p) => p.price >= min && p.price <= max)
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [products, searchTerm, selectedCategory, minPrice, maxPrice, sortBy]);

  // useMemo: KPIs calculados a partir de la lista mostrada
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

  // Elimina un producto desde la lista (solo con sesión iniciada)
  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres eliminar "${product.title}"?`,
    );
    if (!confirmed) return;

    setDeletingId(product.id);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/products/${product.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error("No se pudo eliminar el producto");
      }
      // DummyJSON solo simula el borrado, así que lo quitamos de la lista local
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al eliminar el producto",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("default");
  };

  const inputClass =
    "px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600";

  return (
    <div className="space-y-6">
      {/* Panel de KPIs */}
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
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar producto por nombre..."
            aria-label="Buscar producto por nombre"
            className={`w-full ${inputClass}`}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filtrar por categoría"
            className={`${inputClass} capitalize`}
          >
            <option value="all">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {formatCategory(category)}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Precio mín."
            aria-label="Precio mínimo"
            className={`w-full sm:w-28 ${inputClass}`}
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Precio máx."
            aria-label="Precio máximo"
            className={`w-full sm:w-28 ${inputClass}`}
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Ordenar productos"
            className={inputClass}
          >
            <option value="default">Orden por defecto</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="rating">Mejor valorados</option>
          </select>
        </div>
      </div>

      {/* Error al volver a pedir datos */}
      {error && (
        <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Carga, lista vacía o grid de productos */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-500 animate-pulse">
            Cargando productos...
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-500 text-sm">
            No se encontraron productos que coincidan con tu búsqueda.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col"
            >
              <Link
                href={`/products/${product.id}`}
                className="flex-1 flex flex-col"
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
                    {formatCategory(product.category)}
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

              {/* Botón de eliminar: fuera del Link para no navegar al pulsarlo */}
              {isAuthenticated && (
                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    disabled={deletingId === product.id}
                    className="w-full py-1.5 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {deletingId === product.id ? "Eliminando..." : "Eliminar"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
