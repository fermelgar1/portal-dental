---
name: issue
description: Trabaja un issue de GitHub de punta a punta (rama, implementación, checks, code review, PR y merge). Uso: /issue <número>
argument-hint: <número de issue>
disable-model-invocation: true
---

Trabaja el issue #$ARGUMENTS de `fermelgar1/portal-dental` de punta a punta, sin pedir confirmación entre pasos. Solo detente a preguntar si el issue es ambiguo de verdad o un paso falla y no se puede arreglar. Respuestas breves.

## 1. Preparar
- `gh issue view $ARGUMENTS`. Si está cerrado o ya hay un PR abierto para él, avisa y detente.
- Parte de `main` actualizado (`git checkout main && git pull`) y crea `issue-$ARGUMENTS-<slug-corto>`.
- Lee solo los archivos que el issue toca; sigue las reglas de CLAUDE.md (RLS, FDI, `packages/*`, docs de Expo SDK 58 antes de usar APIs de Expo).

## 2. Implementar y verificar
- Implementa lo que pide el issue, sin ampliar alcance.
- Si hay migración: `npm run db:reset` y `npm run gen:types`.
- `npm run lint && npm run typecheck && npm run build:web` (salidas con `| tail -15`). Arregla hasta que pasen.
- Prueba lo que sea comprobable sin intervención (consultas a la BD local, export web). Lo que no se pudo probar se dice en el PR.

## 3. Commit
- Commit en español, cuerpo con viñetas de lo hecho, `Closes #$ARGUMENTS` y la línea de atribución vigente.

## 4. Code review (antes de push)
- Nivel según riesgo:
  - `medium` si toca `supabase/` (migraciones, RLS, edge functions), auth, `packages/api`, archivos clínicos o datos de salud.
  - `low` para el resto (pantallas, UI, textos).
- Invoca la skill `code-review` con ese nivel y espera su resultado.
- Corrige los hallazgos reales (descarta falsos positivos y dilo), vuelve a correr los checks y haz un commit de correcciones.
- No corras `/simplify` salvo que el usuario lo pida.

## 5. PR y merge
- `git push -u origin <rama>` y `gh pr create` (título = título del issue; cuerpo: Resumen, Pruebas —incluyendo lo no probado—, `Closes #$ARGUMENTS` y la línea de atribución de PR vigente).
- Espera el CI: `gh pr checks <n> --watch` (en segundo plano si tarda). Si falla, arregla, push y repite.
- Con CI en verde: `gh pr merge <n> --merge`, luego `git checkout main && git pull`.

## 6. Cierre
Resumen de 3–5 líneas: PR y commit de merge, hallazgos del review (corregidos/descartados), lo que quedó sin probar y el siguiente issue abierto.
