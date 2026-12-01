@apps/portal/AGENTS.md

# portal-dental

Monorepo npm workspaces. App Expo (SDK 58, Expo Router, `web.output: "static"`) + Supabase. Sitio público aparte: `fermelgar1/portafolio` (solo enlaza aquí). Repo: `fermelgar1/portal-dental` (privado).

## Comandos
- `npm run web | ios | android`, `npm run lint`, `npm run typecheck`, `npm run build:web`
- `npm run db:start | db:reset`, `npm run gen:types` (tras cada migración)
- Instalar deps de la app con `npx expo install <pkg>` dentro de `apps/portal`

## Reglas
- Datos de salud (sensibles, LFPDPPP): toda tabla con RLS activado; paciente solo lee lo suyo, doctor por rol en `profiles`.
- Nunca `service_role` en el cliente; solo en edge functions.
- Web estática (sin server output): nada de API routes de Expo.
- Lógica/tipos compartidos en `packages/*`; nada de código no-ruta en `src/app/`.
- Dientes en notación FDI; caras `M D O V L`; estados `planned | in_progress | done`.
- No inventar datos clínicos ni precios; seed solo con datos ficticios.

## Flujo
- Un issue por sesión; rama `issue-N-slug`; commit con `Closes #N`; `npm run lint && npm run typecheck && npm run build:web` antes de commit.
- Salidas recortadas (`| tail -15`); no leer `node_modules`, `dist/`, `package-lock.json`.
