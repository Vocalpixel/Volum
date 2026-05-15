# CLAUDE.md — Volum

Extensión Chrome (Manifest V3) que controla volumen y ecualizador por pestaña independientemente. JavaScript vanilla, sin build tool, sin dependencias externas.

## Proyecto

- **Nombre:** Volum
- **Tipo:** Chrome Extension Manifest V3
- **Repo:** público en `Vocalpixel/Volum`
- **Licencia:** MIT (ver [`LICENSE`](./LICENSE))

## Commit conventions

**NO agregar la línea `Co-Authored-By: Claude...` (ni equivalente) en ningún mensaje de commit.**

Los commits deben aparecer únicamente atribuidos al autor humano configurado en `git config user.email`. Aplica a todos los modelos de Claude (Opus, Sonnet, Haiku) y a cualquier herramienta de IA que genere commits en este repo.

Los commits históricos que ya tienen esa línea no se modifican (el costo de reescribir la historia con force-push supera el beneficio).

Se sigue el estándar Conventional Commits: `type(scope): descripción`. Tipos válidos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

## Stack

JavaScript vanilla · HTML5 · CSS3 · Web Audio API · Chrome Extensions API (Manifest V3).

Sin frameworks, sin npm dependencies, sin bundler. Editás archivos y recargás la extensión desde `chrome://extensions/`.

## Archivos clave

| Archivo | Rol |
|---|---|
| `manifest.json` | Config principal de la extensión (permisos, entrypoints) |
| `background.js` | Service worker — manejo de eventos de tabs |
| `content.js` | Script inyectado en cada página |
| `popup.html` | UI que aparece al click en el ícono |
| `popup.css` | Estilos del popup |
| `popup.js` | Lógica del UI: sliders, ecualizador, persistencia en `chrome.storage` |
| `icons/` | 16x16, 48x48, 128x128 |

## Convenciones

- **No introducir dependencias npm** sin razón fuerte. La extensión es vanilla por decisión de diseño.
- **No hardcodear URLs externas, API keys, ni emails** en el código. Cualquier cambio debe ser revisado para evitar leaks (el repo es público).
- **Manifest V3 only.** No volver a V2 (deprecated por Chrome).
- **Permisos minimos.** No agregar permisos al `manifest.json` sin justificación clara. Cada permiso adicional dificulta la aprobación en Chrome Web Store y reduce la confianza del usuario.
- **Persistencia:** usar `chrome.storage.local` para preferencias del usuario. No usar `localStorage` (el service worker no tiene acceso).

## Build / Release

Sin build. Para publicar a Chrome Web Store:

```bash
zip -r volum.zip . -x "*.git*" "*.DS_Store" "LICENSE" "README.md" "CLAUDE.md" ".gitignore"
```

Subir el ZIP desde Chrome Web Store Developer Dashboard.

## Versionado

La versión vive en `manifest.json` (campo `version`). Para bumpear, editar manualmente ese archivo. Chrome Web Store rechaza uploads con versión menor o igual a la previa.
