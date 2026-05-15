# Volum

Extensión de Chrome ligera para controlar el **volumen y ecualizador de cada pestaña independientemente**. Subí el volumen de una pestaña por encima del 100%, bajalo, silenciá pestañas individuales y ajustá el ecualizador sin afectar a las demás.

- **Manifest:** v3 (Chrome moderno)
- **Tamaño:** ~60 KB (sin dependencias externas, sin build tool)
- **Versión actual:** 3.0

---

## Funcionalidades

- 🔊 **Control de volumen por pestaña** independiente (boost hasta >100%).
- 🎛️ **Ecualizador** con múltiples bandas por pestaña.
- 🔇 **Mute individual** sin afectar el resto del navegador.
- 💾 **Persistencia** de configuración por sitio (almacenamiento local de Chrome).
- ⚡ **Liviana**: ~60 KB, sin frameworks, JavaScript vanilla.

---

## Instalación

### Opción 1 — Desde Chrome Web Store

_(Pendiente de publicación.)_

### Opción 2 — Modo desarrollador (local)

1. Cloná o descargá este repositorio:
   ```bash
   git clone https://github.com/Vocalpixel/Volum.git
   ```
2. Abrí Chrome y andá a `chrome://extensions/`.
3. Activá el toggle **"Modo de desarrollador"** (esquina superior derecha).
4. Click en **"Cargar extensión sin empaquetar"**.
5. Seleccioná la carpeta del proyecto.
6. La extensión aparece en la barra. Hacé click en el ícono para abrir el popup.

---

## Permisos que solicita

| Permiso | Para qué |
|---|---|
| `tabs` | Detectar la pestaña activa y aplicar el control de audio en ella |
| `scripting` | Inyectar el control de audio mediante Web Audio API |
| `storage` | Recordar tus preferencias por sitio |
| `activeTab` | Acceder a la pestaña visible cuando hacés click en el ícono |
| `host_permissions: <all_urls>` | Funcionar en cualquier página con audio |

**No se envía ningún dato a servidores externos.** Todo el procesamiento es local en tu navegador.

---

## Estructura del proyecto

```
.
├── manifest.json       Configuración de la extensión (Manifest V3)
├── background.js       Service worker (event listeners de pestañas)
├── content.js          Script inyectado en cada página
├── popup.html          UI del popup que abre al hacer click en el ícono
├── popup.css           Estilos del popup
├── popup.js            Lógica del UI: sliders, eq, persistencia
└── icons/              Iconos 16x16, 48x48, 128x128
```

---

## Desarrollo

No requiere build. Editás archivos directamente y luego recargás la extensión:

1. Hacé tus cambios.
2. En `chrome://extensions/`, click en el ícono de recarga (🔄) sobre la card de Volum.
3. Probá los cambios.

---

## Empaquetar para Chrome Web Store

```bash
# Crear ZIP (excluir archivos no necesarios)
zip -r volum.zip . -x "*.git*" "*.DS_Store" "LICENSE" "README.md" "CLAUDE.md" ".gitignore"
```

Después subí el `volum.zip` desde el [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## Contribuciones

Pull requests bienvenidos. Para cambios grandes, abrí primero un issue para discutir el alcance.

1. Fork del repo
2. Branch nueva: `git checkout -b feat/mi-mejora`
3. Commit siguiendo [Conventional Commits](https://www.conventionalcommits.org/): `feat: agregar tal cosa`
4. Push y Pull Request

---

## Licencia

[MIT](./LICENSE) © 2026 Isaac David Bernal Chirino.

Sos libre de usar, modificar, distribuir y vender derivados, mientras conserves el aviso de copyright en tus copias.
