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
