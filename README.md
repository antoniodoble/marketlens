# MarketLens

- **La Salle FP Online**
- **DAW**
- **M06 — Desarrollo Web en Entorno Cliente**
- **José Antonio Doble Rodríguez**
- **Diciembre 2026**
- **Repositorio Git:** https://github.com/antoniodoble/marketlens

---

Aplicación web de exploración, filtrado y gestión de un catálogo de productos, desarrollada con **Next.js 16 (App Router)**, **TypeScript** y **Tailwind CSS**. Consume la API REST pública de **[DummyJSON](https://dummyjson.com)** y no incluye ningún backend propio.

---

## 1. Descripción del proyecto

**MarketLens** está pensada para analistas de catálogo, gestores de inventario y equipos comerciales que necesitan consultar productos, filtrarlos rápidamente y ver métricas básicas del inventario. Los usuarios autenticados pueden además editar y eliminar productos.

### Funcionalidades

- **Catálogo público en `/`** con carga inicial desde el servidor (**ISR**, revalidación cada hora).
- **Búsqueda por nombre**, **filtro por categoría**, **filtro por rango de precio** y **ordenación** por precio o valoración.
- **Nuevas peticiones a la API** al cambiar la búsqueda o la categoría, con estados de carga y error.
- **Indicadores (KPIs)** calculados en tiempo real: productos mostrados, precio medio y valoración media.
- **Inicio y cierre de sesión** contra DummyJSON, con estado global gestionado por `useReducer` + Context API y sesión persistida en `localStorage`.
- **Detalle de producto en `/products/[id]`**, visible sin sesión en modo solo lectura.
- **Edición (`PUT`) y eliminación (`DELETE`)** de productos, solo para usuarios autenticados, tanto desde el detalle como (eliminar) desde la lista.

> **Nota:** las operaciones `PUT` y `DELETE` de DummyJSON son **simuladas**: la API responde como si el cambio se hubiera hecho, pero no lo guarda. Por eso, la interfaz refleja los cambios localmente, y un producto eliminado puede volver a aparecer al recargar o al cambiar los filtros.

---

## 2. Cómo ejecutar en local

### Requisitos

- **Node.js 20.19 o superior** (recomendado **Node.js 22 LTS**). Next.js 16 y ESLint 10 no funcionan con versiones anteriores.
- **npm** (incluido con Node.js).

### Instalación

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/antoniodoble/marketlens.git
   cd marketlens
   ```

2. **Instalar las dependencias:**

   ```bash
   npm install
   ```

3. **Configurar las variables de entorno** a partir de la plantilla `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

   Contenido de `.env.local`:

   ```env
   NEXT_PUBLIC_API_URL=https://dummyjson.com
   ```

4. **Arrancar en modo desarrollo:**

   ```bash
   npm run dev
   ```

   Abre [http://localhost:3000](http://localhost:3000) en el navegador.

### Otros comandos

| Comando         | Descripción                                   |
| --------------- | --------------------------------------------- |
| `npm run build` | Genera la versión de producción               |
| `npm run start` | Arranca la versión de producción (tras build) |
| `npm run lint`  | Analiza el código con ESLint                  |

### Credenciales de prueba (DummyJSON)

- **Usuario:** `emilys`
- **Contraseña:** `emilyspass`

La página de login incluye un botón para rellenarlas automáticamente.

---

## 3. Arquitectura

### Rutas

| Ruta             | Tipo                           | Descripción                                         |
| ---------------- | ------------------------------ | --------------------------------------------------- |
| `/`              | Server Component + ISR (1 h)   | Catálogo: `GET /products?limit=30` en el servidor   |
| `/login`         | Client Component               | Formulario de inicio de sesión (`POST /auth/login`) |
| `/products/[id]` | Server Component + caché (1 h) | Detalle: `GET /products/:id` en el servidor         |

### Estructura de carpetas

```
app/
├── layout.tsx                 # Layout raíz: envuelve la app con AuthProvider y Navbar
├── page.tsx                   # Catálogo (Server Component con ISR)
├── not-found.tsx              # Página 404 personalizada
├── login/page.tsx             # Login (Client Component)
└── products/[id]/page.tsx     # Detalle (Server Component)
components/
├── Navbar.tsx                 # Cabecera con usuario y logout
├── ProductCatalog.tsx         # Catálogo interactivo (filtros, búsqueda, borrado)
└── ProductDetailClient.tsx    # Galería, edición (PUT) y eliminación (DELETE)
context/
└── AuthContext.tsx            # AuthContext + AuthProvider con useReducer
lib/
├── api.ts                     # URL base de la API (desde .env)
└── format.ts                  # Formateo de nombres de categoría
types/
└── index.ts                   # Tipos Product y User
```

### Server Components

- **`app/page.tsx`**: hace `fetch` en el servidor a `GET /products?limit=30` con `next: { revalidate: 3600 }`. Next genera la página durante el build, la sirve desde caché y la regenera en segundo plano como máximo una vez por hora (**ISR**). Los productos se pasan como props a `ProductCatalog`.
- **`app/products/[id]/page.tsx`**: obtiene `id` de `params`, **comprueba que sea numérico** (si no, muestra la página 404 sin llegar a llamar a la API), llama a `GET /products/:id` con la misma revalidación y muestra `notFound()` si el producto no existe. Pasa el producto a `ProductDetailClient`.

### Client Components y hooks

| Hook         | Dónde                                                                                     | Para qué                                                                                                                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useState`   | `ProductCatalog`                                                                          | Lista de productos, categorías, búsqueda, categoría, precio mínimo/máximo, orden, `isLoading`, `error` y producto en borrado                                                                                                |
| `useState`   | `ProductDetailClient`                                                                     | Producto mostrado, imagen seleccionada, campos del formulario de edición, envío en curso y mensajes de feedback                                                                                                             |
| `useState`   | `app/login/page.tsx`                                                                      | Valores de usuario y contraseña                                                                                                                                                                                             |
| `useEffect`  | `ProductCatalog`                                                                          | (1) Cargar la lista completa de categorías. (2) Volver a pedir productos (`/products/search?q=` o `/products/category/:slug`) al cambiar búsqueda o categoría, con _debounce_ de 400 ms y cancelación con `AbortController` |
| `useEffect`  | `ProductDetailClient`                                                                     | Ocultar el mensaje de éxito tras 3 segundos (con función de limpieza)                                                                                                                                                       |
| `useEffect`  | `AuthContext` / `app/login/page.tsx`                                                      | Restaurar la sesión desde `localStorage` al cargar / redirigir al catálogo cuando `isAuthenticated` pasa a `true`                                                                                                           |
| `useMemo`    | `ProductCatalog`                                                                          | Calcular la lista filtrada y ordenada (título, categoría, rango de precio, orden) y los KPIs                                                                                                                                |
| `useReducer` | `AuthContext`                                                                             | Estado de autenticación                                                                                                                                                                                                     |
| `useContext` | `Navbar`, `ProductCatalog`, `ProductDetailClient`, `app/login/page.tsx` (vía `useAuth()`) | Leer usuario, token e `isAuthenticated`, y ejecutar `login` / `logout`                                                                                                                                                      |

### Contexto de autenticación

`AuthProvider` (`context/AuthContext.tsx`) envuelve toda la aplicación desde `app/layout.tsx` y gestiona este estado con `useReducer`:

```ts
{
  user: User | null,
  token: string | null,
  isAuthenticated: boolean,
  isLoading: boolean,
  error: string | null
}
```

Acciones del reducer:

| Acción          | Cuándo                                  | Efecto                                                                |
| --------------- | --------------------------------------- | --------------------------------------------------------------------- |
| `AUTH_START`    | Al enviar el formulario                 | `isLoading: true`, limpia el error                                    |
| `LOGIN_SUCCESS` | Login correcto o sesión restaurada      | Guarda `user` y `token`, `isAuthenticated: true`                      |
| `AUTH_FAILURE`  | Credenciales incorrectas o fallo de red | Guarda el mensaje de error y limpia la sesión                         |
| `LOGOUT`        | Al pulsar "Cerrar sesión"               | Vuelve al estado inicial (limpia `user`, `token` e `isAuthenticated`) |

El hook `useAuth()` encapsula `useContext(AuthContext)`. Al cerrar sesión, `Navbar` llama a `logout()`, que despacha `LOGOUT` y borra `localStorage`, y después redirige a `/login` con `useRouter()`.

Los controles de editar y eliminar solo se muestran si `isAuthenticated` es `true`, y las peticiones `PUT`/`DELETE` envían el token en la cabecera `Authorization: Bearer <token>`.

### Seguridad

- **XSS:** React escapa todo el texto que renderiza y el proyecto no usa `dangerouslySetInnerHTML`, `innerHTML` ni `eval`.
- **Parámetros de las peticiones:** la búsqueda y la categoría se codifican con `encodeURIComponent`, y el `id` del detalle se valida como numérico (`/^\d+$/`) antes de construir la URL de la API.
- **Imágenes:** `next/image` solo acepta los dominios declarados en `remotePatterns` (`next.config.ts`).
- **Autorización:** ocultar los botones de editar y eliminar es una medida de interfaz, no de seguridad. La autorización real corresponde al backend (aquí, DummyJSON), que debe validar el token enviado en `Authorization: Bearer`.
- **Token:** se guarda en `localStorage` por simplicidad, ya que no hay backend propio. En producción sería preferible una cookie `httpOnly`.
- **Variables de entorno:** `NEXT_PUBLIC_API_URL` es pública y visible en el navegador; nunca deben ponerse secretos en variables con el prefijo `NEXT_PUBLIC_`.
- **Dependencias:** `npm audit` sin vulnerabilidades conocidas en las dependencias de producción.

---

## 4. Vídeo de demostración

- **Vídeo (5–10 min):** _ https://youtu.be/7jPZBCPAKFk _

---

## 5. Uso de IA

- **Herramientas utilizadas:** Gemini y ChatGPT.
- **Partes del proyecto:**
  - Diseño inicial de la estructura (separación entre Server y Client Components) y primeros borradores de `AuthContext`, componentes y estilos con Tailwind CSS.
  - Revisión del proyecto frente al enunciado con Gemini, que detectó requisitos sin cubrir: catálogo en `/` con `limit=30`, detalle público con edición/eliminación solo con sesión, `useEffect` para nuevas peticiones, rango de precio y estados de carga/error. También propuso las mejoras de calidad (`lib/api.ts`, `next/image`, eliminación de código sin uso).
  - Resolución de errores de TypeScript y avisos de ESLint, y redacción de este README.
- **Revisión y adaptación:**
  - Cada cambio se aplicó en una rama propia (`fix/*`, `feat/*`, `refactor/*`), se probó manualmente en el navegador (con y sin sesión) y se fusionó en `main` con `--no-ff`.
  - Se comprobó que `npm run lint` termina sin errores ni avisos y que `npm run build` compila correctamente, mostrando la revalidación ISR de la ruta `/`.
  - El código generado se revisó y se adaptó a las respuestas reales de la API de DummyJSON (`types/index.ts`).
