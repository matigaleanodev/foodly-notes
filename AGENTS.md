# foodly-notes-front

## Contexto de trabajo

Si existe un workspace con AGENTS.md en los directorios padre, leerlo explícitamente antes de editar y seguir sus referencias. Una raíz Git anidada puede impedir la herencia automática. Fuera de ese entorno, este archivo y el README deben ser suficientes para trabajar.

## Aplicación y límites

- Angular standalone, Ionic y Capacitor; código en src/ y recursos en assets/.
- La API suministra recetas, traducciones de contenido y agregación de ingredientes.
- Favoritos, lista de compras y traducción de interfaz son estado del cliente.
- Ionic Storage conserva estado local; no reemplaza la fuente de datos de recetas.
- Verificar DTOs y errores contra la implementación API compatible antes de cambiar servicios.
- Mantener paridad web/Android en flujos que utilizan Capacitor.

## Desarrollo y verificación

- Instalar con npm ci; iniciar con npm start; compilar con npm run build.
- npm test ejecuta Vitest mediante el builder Angular configurado.
- npm run test:ci incluye la suite y las comprobaciones de navegador configuradas.
- npm run i18n:check comprueba claves de traducción.
- Consultar DEVELOPMENT para los requisitos de navegador y Android.

## Ramas y checks

- `dev` es la rama de trabajo: `feat/*` y `fix/*` salen de `dev`; `release/X.Y.Z` va a `main`.
- `dev` y `main` se actualizan por PR con merge commit y los checks `verify` y `branch-policy`. Sin push directo, force-push ni borrado.
- Los PR no despliegan ni publican.

## Restricciones

- No duplicar normalización de recetas ni integraciones de Spoonacular/Azure en el cliente.
- Conservar partición de solicitudes de ingredientes y tratamiento de errores de la API.
- Mantener configuración de entorno sin credenciales de proveedores.
- Un build web no demuestra ejecución nativa ni firma/distribución Android.
- Utilizar las convenciones existentes de servicios, componentes y traducciones.

## Releases

- En `release/X.Y.Z`: `npm version X.Y.Z --no-git-tag-version --allow-same-version`, notas en la sección `## X.Y.Z` de `CHANGELOG.md` y `node scripts/release.mjs check release/X.Y.Z`.
- `build-and-deploy.yml` publica el tag y la GitHub Release mediante `release.yml`, solo después de publicar en Firebase Hosting y Google Play; para reintentar usar "Re-run failed jobs". Antes de cada versión actualizar las notas de `scripts/release/generate-play-release-notes.mjs`. No mueve tags ni duplica; `0.0.0` no se publica.
- `sync-dev.yml` abre `fix/sync-main-<sha>` hacia `dev` con auto-merge. Requiere el secret `DEV_SYNC_PAT`; sin él falla e indica cómo abrir el PR a mano.
