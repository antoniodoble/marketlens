# MarketLens

> La Salle FP Online
> DAW
> M06 — Desarrollo Web en Entorno Cliente
> José Antonio Doble Rodríguez
> Diciembre 2026
> **Repositorio Git:** https://github.com/antoniodoble/marketlens

---

Aplicación web de exploración, filtrado y gestión de catálogo de productos desarrollada con **Next.js (App Router)**, **TypeScript** y **Tailwind CSS**, consumiendo la API REST pública de **DummyJSON**.

---

## 1. Descripción del proyecto

**MarketLens** es una plataforma SPA/híbrida diseñada para analistas de catálogo, gestores de inventario y equipos comerciales que necesitan consultar métricas rápidas de productos, filtrar referencias por categoría o precio y administrar fichas individuales.

### Funcionalidades principales

- **Autenticación y gestión de sesión:** Inicio de sesión contra DummyJSON (`/auth/login`) con estado global mediante `useReducer` + `Context API` y persistencia en `localStorage`.
- **Renderizado híbrido con ISR:** Carga inicial de datos desde el servidor con revalidación incremental cada 3600 segundos (`revalidate: 3600`).
- **Filtrado dinámico y KPIs en tiempo real:** Búsqueda instantánea por texto, filtrado por categoría, ordenación por precio/valoración y cálculo de indicadores (total de productos, precio medio y valoración media).
- **Gestión CRUD en detalle de producto:** Visualización completa de ficha y galería de imágenes, edición mediante peticiones `PUT` y eliminación mediante `DELETE`.

---

## 2. Cómo ejecutar en local

### Requisitos previos

- **Node.js:** v18.18 o superior (recomendado Node.js v20 LTS).
- **Gestor de paquetes:** `npm` (incluido con Node.js).

### Pasos de instalación

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/antoniodoble/marketlens.git
   cd marketlens
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env.local` en la raíz del proyecto tomando como plantilla `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

   Contenido de `.env.local`:

   ```env
   NEXT_PUBLIC_API_URL=https://dummyjson.com
   ```

4. **Arrancar el servidor en modo desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Credenciales de prueba (DummyJSON)

- **Usuario:** `emilys`
- **Contraseña:** `emilyspass`

---

## 3. Arquitectura técnica (Server vs. Client Components y Hooks)

- **Server Components:**
  - `app/page.tsx`: Redirección nativa en servidor hacia `/products`.
  - `app/products/page.tsx`: Obtiene el listado completo de productos (`GET /products?limit=0`) aplicando **ISR** (`next: { revalidate: 3600 }`).
  - `app/products/[id]/page.tsx`: Resuelve `params` de forma asíncrona y obtiene el detalle individual del producto con ISR.
- **Client Components & Hooks de React:**
  - `context/AuthContext.tsx` (`useReducer`, `useContext`, `useEffect`): Gestiona las acciones `LOGIN_START`, `LOGIN_SUCCESS`, `LOGIN_ERROR`, `LOGOUT` y `RESTORE_SESSION`, sincronizando el token con `localStorage`.
  - `components/Navbar.tsx` (`useContext` vía `useAuth`, `useRouter`): Muestra el usuario autenticado y ejecuta el `logout()` con redirección a `/login`.
  - `components/ProductCatalog.tsx` (`useState`, `useMemo`): Filtra y ordena productos en memoria sin peticiones extra y recalcula los KPIs dinámicos.
  - `components/ProductDetailClient.tsx` (`useState`, `useRouter`): Controla la galería de imágenes, el formulario controlado para `PUT /products/[id]` y la confirmación de borrado `DELETE /products/[id]`.
  - `components/ProtectedRoute.tsx` (`useEffect`, `useRouter`): Protege las vistas privadas redirigiendo a `/login` cuando no existe una sesión activa.

---

## 4. Enlace al vídeo de demostración

- **Vídeo de demostración (5–10 min):** `[PENDIENTE: Inserta aquí tu enlace de YouTube / Loom / Google Drive]`

---

## 5. Uso de IA

Durante el desarrollo de este proyecto se han utilizado herramientas de Inteligencia Artificial como apoyo técnico bajo supervisión y validación constante:

- **Herramientas utilizadas:** Gemini / ChatGPT y GitHub Copilot en Visual Studio Code.
- **Partes en las que se empleó:**
  - Diseño de la estructura modular del proyecto (separación entre Server Components y Client Components en Next.js App Router).
  - Generación de borradores iniciales para `AuthContext` con `useReducer`, componentes de interfaz con Tailwind CSS y redacción estructurada de este `README.md`.
  - Resolución de errores de tipado estricto en TypeScript (`npm run build`) y advertencias de ESLint.
- **Revisión y adaptación realizada:**
  - Todo el código sugerido fue revisado línea por línea, adaptado a los contratos reales de respuesta de la API de DummyJSON (`types/index.ts`) y probado manualmente en entorno local.
  - Se validó la compilación en producción (`npm run build`), el flujo de autenticación/redirecciones y la organización del historial de commits mediante ramas temáticas (`feat/*`, `docs/*`) siguiendo Conventional Commits.
