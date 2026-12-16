import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-5xl font-bold text-indigo-600">404</p>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">
        Producto o página no encontrada
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        La dirección no existe o el producto ya no está disponible.
      </p>
      <Link
        href="/"
        className="mt-6 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
      >
        Volver al catálogo
      </Link>
    </div>
  );
}
