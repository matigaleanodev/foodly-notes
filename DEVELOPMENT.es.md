# Desarrollo – Frontend de Foodly Notes

Este documento describe cómo ejecutar y mantener el **frontend de Foodly Notes** en un entorno local.

---

## 📦 Requisitos

- Node.js
- npm
- Angular CLI
- Ionic CLI (opcional)
- JDK 21 para builds Android/Capacitor

---

## 🚀 Instalación

Cloná el repositorio e instalá las dependencias:

```bash
npm install
```

---

## ▶️ Ejecución local

Levantá el servidor de desarrollo:

```bash
npm run start
```

La aplicación queda disponible en:

```
http://localhost:4200
```

---

## 🧪 Testing

Corré la suite node/jsdom de Vitest para trabajo local:

```bash
npm run test
```

Corré el comando soportado de CI:

```bash
npm run test:ci
```

Corré la suite de Vitest que hoy apunta a servicios y utilidades en Node/jsdom:

```bash
npm run test:vitest
```

Corré la suite browser-mode de Vitest para componentes Angular e Ionic con Playwright + Chromium:

```bash
npm run test:vitest:browser
```

Corré el flujo combinado de Vitest para CI:

```bash
npm run test:vitest:ci
```

Si Playwright todavía no descargó los navegadores, ejecutá:

```bash
npx playwright install chromium
```

Vitest es el runner soportado del proyecto y ya cubre servicios, utilidades, componentes Angular y componentes Ionic standalone.

---

## 🌍 Validación i18n

Verificá keys faltantes de traducción:

```bash
npm run i18n:check
```

---

## 🏗️ Build

Generá el build de producción:

```bash
npm run build
```

La salida real se genera en `www/`.

---

## 🤖 Android / Capacitor

Antes de validar el contenedor Android, asegurate de que `java -version` resuelva a JDK 21.

Sincronizá el build web actual dentro del proyecto nativo:

```bash
npx cap copy android
```

Compilá el build debug de Android desde el proyecto nativo:

```bash
cd android
gradlew.bat assembleDebug
```

Si PowerShell resuelve mal `gradlew.bat`, ejecutá:

```bash
cmd /c gradlew.bat assembleDebug
```

### Backup

`android:allowBackup` está habilitado con una política selectiva (`res/xml/backup_rules.xml` para Android 11 o menor, `res/xml/data_extraction_rules.xml` para Android 12+, backup en la nube y transferencia entre dispositivos). Solo se respalda el IndexedDB del WebView (`app_webview/Default/IndexedDB`): ahí `@ionic/storage-angular` guarda favoritos y lista de compras, junto con tema, idioma y receta diaria, que comparten la misma base. Todo lo demás queda excluido: cookies, Local/Session Storage, caché del WebView, shared preferences, bases de datos y archivos. Límites: el backup en la nube requiere que el usuario tenga Auto Backup de Android activo, y la restauración en un dispositivo nuevo no se verificó en un dispositivo físico.

---

## ⚙️ GitHub Actions

- `Validate` (`ci.yml`): en PRs a `dev` y `main`, política de ramas (job `branch-policy`) y lint, claves de traducción, tests y build (`checks`); `verify` agrega ambos resultados y es el check obligatorio
- `build and deploy`: en pushes a `main` valida, publica la web en Firebase Hosting, comprueba que sirve ese build y, si la versión no está en Google Play, el bundle Android; después crea el tag y la GitHub Release

El despliegue web se autentica en Google Cloud con Workload Identity Federation (`google-github-actions/auth`, credenciales OIDC de corta vida; sin token ni clave almacenados) y `firebase-tools` las lee mediante `GOOGLE_APPLICATION_CREDENTIALS`. Requiere las variables del repositorio `FIREBASE_WIF_PROVIDER` (nombre completo del proveedor) y `FIREBASE_SERVICE_ACCOUNT` (email de una cuenta de servicio limitada a Firebase Hosting); sin ellas el job falla antes de publicar. Solo ese job tiene `id-token: write`.

Las releases no sincronizan `main` con `dev` automáticamente: versión, lockfiles y notas del changelog se integran en `dev` antes de cortar `release/X.Y.Z`, así `main` solo suma el merge commit de la release. Si GitHub pide actualizar la rama de release, `git diff --stat origin/dev origin/release/X.Y.Z` debe seguir vacío. Si `git log --no-merges --oneline origin/dev..origin/main` lista contenido ausente en `dev`, abrir a mano un PR `fix/sync-main-<sha de 12 caracteres>` hacia `dev` e integrarlo con merge commit.

La versión se publica una sola vez en Google Play. Para reintentar una entrega fallida usá "Re-run failed jobs". La ejecución manual desde `main` publica en `internal` salvo que elijas otro track, y solo crea la release si coincide con el configurado. Antes de cada versión actualizá las notas de `scripts/release/generate-play-release-notes.mjs`.

---

## ✅ Checklist de release

### Release web

- confirmar la versión objetivo en `package.json` y en la metadata de `environment`
- correr `npm run lint`
- correr `npm run i18n:check`
- correr `npm run test:ci`
- correr `npm run build`
- verificar la salida en `www/`
- mergear la release validada a `main` mediante un PR `release/X.Y.Z` cortado desde `dev`, que ya contiene la versión y las notas del changelog

### Release mobile

- confirmar la versión objetivo en `package.json`, `environment*` y `android/app/build.gradle`
- asegurarse de que `java -version` resuelva a JDK 21
- correr `npm run build`
- correr `npx cap copy android`
- desde `android/`, correr como mínimo `cmd /c gradlew.bat assembleDebug` para validar el contenedor nativo
- verificar `versionName` y `versionCode` antes de publicar cualquier artefacto firmado
- Google Play se publica en jobs propios de `build and deploy`, separados del deploy web

---

## 📁 Estructura

La estructura principal del proyecto se organiza con:

- `pages/` para pantallas
- `shared/` para componentes, servicios y utilidades reutilizables
- `environments/` para configuración por entorno
- `scripts/` para tooling auxiliar

---

## 🔒 Content-Security-Policy

Firebase Hosting la envía desde `firebase.json` (regla `**`, junto a los demás headers de seguridad). Orígenes permitidos:

- `default-src 'self'`; `font-src 'self'`: las fuentes están autoalojadas.
- `script-src 'self'` más el hash del único script inline que emite Angular para activar la hoja de CSS crítico (`data-beasties-media`). Es salida fija de Angular; tras actualizarlo hay que recalcularlo (sha256 del cuerpo del `<script>` en `www/index.html`) o la hoja queda en `media="print"`. Sin `unsafe-eval`.
- `style-src 'self' 'unsafe-inline'`: los web components de Ionic y el CSS crítico inline escriben estilos inline.
- `connect-src 'self' https://api.foodlynotes.app`: la API (`environment.prod`); `'self'` sirve assets como los íconos SVG.
- `img-src 'self' data: https://img.spoonacular.com https://spoonacular.com`: las imágenes de recetas llegan de la API como URLs de Spoonacular (`img.spoonacular.com`; `spoonacular.com` cubre la ruta heredada `recipeImages`); `data:` se mantiene para los fondos SVG embebidos de Ionic.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` (misma intención que `X-Frame-Options: DENY`).

Un host nuevo de imágenes o de API debe agregarse a la política. La app Android carga el bundle localmente (`https://localhost`), por lo que este header no aplica y no se agrega un `<meta>` CSP: no se verificó en el WebView y uno incorrecto rompería la app sin posibilidad de hotfix. CI ejecuta `node scripts/check-csp-hash.mjs` tras el build y falla si el hash del script inline quedó desactualizado.

El visor interactivo del diagrama de arquitectura (`src/assets/architecture/es.html` y `en.html`, publicado en `/assets/architecture/`) es una copia del HTML que genera Archify en `foodly-notes-platform` (`diagrams/rendered/`). La regla `/assets/architecture/**`, definida después de `**`, reemplaza la CSP solo para esa ruta: Hosting aplica la última regla que coincide. Permite sus dos scripts inline por hash, fuentes `data:` e imágenes `data:` y `blob:` para exportar. Al regenerar el diagrama hay que copiar los HTML y recalcular esos hashes. ESLint no analiza esa carpeta.

---

## 📌 Notas

- Las fuentes están autoalojadas: Quicksand variable (300-700) y Caveat (400-700), subset latin (cubre es-AR y en), en `src/assets/fonts/` y declaradas en `src/theme/fonts.scss`; sus licencias SIL OFL 1.1 son los `OFL-*.txt` de la misma carpeta. Para sumar un alfabeto, agregar su woff2 desde `@fontsource-variable/*` y un `@font-face` con `unicode-range`
- Los valores por entorno viven en `environment*.ts`
- `npm run test:ci` es la entrada estable de CI y ejecuta la suite completa de Vitest
- `npm run test:vitest:ci` sigue disponible como comando explícito de Vitest
- Capacitor se usa solo para capacidades nativas
- La validación Android asume que el bundle web fue copiado después del último `npm run build`
- La modernización Angular debe seguir siendo incremental: mantener `signals`, `computed`, `resource` y control flow moderno en UI nueva o tocada, pero evitar reescrituras amplias de pantallas existentes cuando el `subscribe()` imperativo actual está atado al lifecycle o al refresher de Ionic y ya se comporta de forma predecible
- Priorizar esa modernización solo cuando elimine manejo de estado duplicado, flujo de datos confuso o templates frágiles; no conviene reescribir pantallas estables como legales/info solo por consistencia estilística
- Favoritos y shopping list siguen siendo estado local intencional de este frontend; no conviene sumar sincronización backend sin contrato explícito ni decisión de roadmap en `foodly-notes-api`

---
