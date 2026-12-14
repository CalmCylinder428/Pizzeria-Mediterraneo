# Pizzería Mediterráneo 🍕

Aplicación web completa para Pizzería Mediterráneo. Catálogo dinámico, carrito de compras, sistema de pedidos y panel administrativo.

## Tecnologías

- **Frontend:** React + TypeScript + Tailwind CSS v4
- **Backend/DB:** Supabase (PostgreSQL)
- **Build:** Vite
- **Deploy:** Vercel

## Configuración

1. Clonar el repositorio
2. Instalar dependencias: `npm install`
3. Copiar `.env.example` a `.env.local` y configurar las variables de Supabase
4. Ejecutar en desarrollo: `npm run dev`
5. Build de producción: `npm run build`

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clave anon/pública de Supabase |

## Estructura

```
src/
├── components/     # Componentes reutilizables
├── context/        # Contextos (auth, carrito)
├── hooks/          # Custom hooks
├── lib/            # Supabase client, utilidades
├── pages/          # Páginas públicas y admin
└── types/          # Tipos TypeScript
```

## Pedidos y administración

- `npm ci` instala las versiones exactas del archivo de dependencias.
- `npm run build` compila TypeScript y prepara los archivos para Vercel.
- En Vercel, usa las mismas variables de `.env.example` y una clave publicable de Supabase.
- `/admin` redirige al formulario de acceso si todavía no iniciaste sesión. Los permisos se verifican con el perfil de Supabase y las políticas RLS.
- El catálogo y los importes se leen del esquema `pizzeria`, que debe estar entre los esquemas expuestos de la Data API. `pizzeria_private` debe permanecer fuera de esa lista.
- Supabase guarda el pedido y sus productos en una sola transacción. El cliente recibe un enlace privado que solo devuelve el número, el estado y la fecha de actualización del pedido.
- Si hay varias promociones vigentes, el checkout aplica al subtotal el mayor descuento automático disponible. Las promociones de tipo Especial son informativas. El pedido mínimo de delivery se evalúa sobre el subtotal.
- Las migraciones de `supabase/migrations` agregan estas mejoras a la base existente. Las cinco migraciones iniciales ya están registradas en el proyecto Supabase de la pizzería.

La fotografía de portada se sirve desde el build. [Foto original](https://images.unsplash.com/photo-1513104890138-7c749659a591).
