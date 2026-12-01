# portal-dental

Portal de pacientes del consultorio dental: avance del tratamiento, odontograma diente por diente y cotizaciones. Una sola app **Expo** para iOS, Android y web, conectada a **Supabase** (Postgres + Auth + RLS + Storage).

## Estructura
```
apps/portal/          Expo Router (paciente + doctor), rutas en src/app
packages/odontogram/  Notación FDI, caras y estados; componente SVG (#4)
packages/api/         Cliente Supabase tipado (tipos generados)
supabase/             Config CLI, migraciones (RLS en todas las tablas) y seed ficticio
```

## Desarrollo
```bash
npm install
cp apps/portal/.env.example apps/portal/.env   # llenar con `npx supabase status`
npm run db:start      # Supabase local (requiere Docker)
npm run web           # o ios / android
npm run lint && npm run typecheck && npm run build:web
```

Usuarios del seed local (contraseña `password123`): `doctor@example.com` (doctor) y `paciente@example.com` (paciente).
Tras cada migración: `npm run db:reset && npm run gen:types`.

Roadmap en los issues #1–#10.
