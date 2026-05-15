# Volum

Extensión ligera de Chrome para controlar el **volumen y el ecualizador de cada pestaña de forma independiente**. Permite subir el volumen de una pestaña por encima del 100%, bajarlo, silenciar pestañas individuales y ajustar el ecualizador sin afectar a las demás.

- **Manifest:** v3 (Chrome moderno)
- **Tamaño:** aproximadamente 60 KB (sin dependencias externas, sin herramienta de compilación)
- **Versión actual:** 3.0

---

## Funcionalidades

- **Control de volumen por pestaña** independiente (amplificación superior al 100%).
- **Ecualizador** con múltiples bandas por pestaña.
- **Silencio individual** sin afectar al resto del navegador.
- **Persistencia** de configuración por sitio (almacenamiento local de Chrome).
- **Ligera:** aproximadamente 60 KB, sin frameworks, en JavaScript estándar.

---

## Instalación

### Opción 1: Chrome Web Store

_(Pendiente de publicación.)_

### Opción 2: modo desarrollador (local)

1. Clonar o descargar este repositorio:
   ```bash
   git clone https://github.com/Vocalpixel/Volum.git
   ```
2. Abrir Chrome e ir a `chrome://extensions/`.
3. Activar el interruptor **"Modo de desarrollador"** (esquina superior derecha).
4. Hacer clic en **"Cargar extensión sin empaquetar"**.
5. Seleccionar la carpeta del proyecto.
6. La extensión aparece en la barra. Hacer clic en el icono para abrir el popup.

---

## Permisos que solicita

| Permiso | Propósito |
|---|---|
| `tabs` | Detectar la pestaña activa y aplicar el control de audio en ella |
| `scripting` | Inyectar el control de audio mediante Web Audio API |
| `storage` | Recordar las preferencias del usuario por sitio |
| `activeTab` | Acceder a la pestaña visible cuando se hace clic en el icono |
| `host_permissions: <all_urls>` | Funcionar en cualquier página con audio |

**No se envía ningún dato a servidores externos.** Todo el procesamiento se realiza localmente en el navegador.

---

## Estructura del proyecto

```
.
├── manifest.json       Configuración de la extensión (Manifest V3)
├── background.js       Service worker (escuchadores de eventos de pestañas)
├── content.js          Script inyectado en cada página
├── popup.html          Interfaz del popup que se abre al hacer clic en el icono
├── popup.css           Estilos del popup
├── popup.js            Lógica de la interfaz: controles deslizantes, ecualizador, persistencia
└── icons/              Iconos 16x16, 48x48, 128x128
```

---

## Desarrollo

No requiere compilación. Se editan los archivos directamente y luego se recarga la extensión:

1. Realizar los cambios.
2. En `chrome://extensions/`, hacer clic en el icono de recarga sobre la tarjeta de Volum.
3. Probar los cambios.

---

## Empaquetar para Chrome Web Store

```bash
# Crear ZIP (excluyendo los archivos no necesarios)
zip -r volum.zip . -x "*.git*" "*.DS_Store" "LICENSE" "README.md" "CLAUDE.md" ".gitignore"
```

Después, subir `volum.zip` desde el [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## Contribuciones

Las pull requests son bienvenidas. Para cambios grandes, abrir primero un issue para discutir el alcance.

1. Hacer fork del repositorio.
2. Crear una nueva rama: `git checkout -b feat/mi-mejora`.
3. Realizar el commit siguiendo [Conventional Commits](https://www.conventionalcommits.org/): `feat: agregar tal cosa`.
4. Subir los cambios y abrir una pull request.

---

## Licencia

[MIT](./LICENSE) © 2026 Isaac David Bernal Chirino.

Se concede libertad para usar, modificar, distribuir y vender derivados, siempre que se conserve el aviso de copyright en las copias.
