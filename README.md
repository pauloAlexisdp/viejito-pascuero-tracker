# 🎅 ¿Dónde viene el Viejito Pascuero?

Web app gratuita (GitHub Pages + Firebase) para seguir en vivo al Viejito Pascuero.

- **`index.html`** — página pública: mapa con el Viejito 🎅🛷, ruta recorrida, nieve, escarcha y "¡Jo jo jo!".
- **`tracker.html`** — página del Viejito: login + botón para transmitir el GPS del celular.

Pruébalo sin configurar nada: abre `index.html?demo` (el Viejito da vueltas por el centro de Santiago).

## 1. Crear Firebase (gratis, plan Spark)

1. Ve a <https://console.firebase.google.com> → **Agregar proyecto** (puedes desactivar Analytics).
2. **Build → Realtime Database → Crear base de datos** → elige ubicación → *modo bloqueado*.
3. **Build → Authentication → Comenzar → Correo/contraseña → Habilitar**.
4. En **Authentication → Usuarios → Agregar usuario**, crea la cuenta del Viejito (ej. `viejito@tudominio.cl`). Copia su **UID**.
5. **Realtime Database → Reglas**: pega el contenido de `database.rules.json`, reemplaza `REPLACE_WITH_SANTA_UID` por el UID y **Publicar**.
6. **Configuración del proyecto (⚙️) → Tus apps → Web (`</>`)** → registra la app y copia el objeto `firebaseConfig` en `js/firebase-config.js`.
7. **Authentication → Settings → Dominios autorizados** → agrega `TU_USUARIO.github.io`.

> La `apiKey` de Firebase no es secreta. Las reglas hacen que cualquiera pueda **leer** la ubicación, pero solo el usuario del Viejito pueda **escribirla**.

## 2. Publicar en GitHub Pages

```bash
git init && git add . && git commit -m "Santa tracker"
gh repo create viejito-pascuero-tracker --public --source . --push
gh api -X POST repos/{owner}/viejito-pascuero-tracker/pages -f "source[branch]=main" -f "source[path]=/"
```

O desde la web: **Settings → Pages → Deploy from a branch → `main` / root**.

Quedará en `https://TU_USUARIO.github.io/viejito-pascuero-tracker/`.

## 3. El día del recorrido

**Viejito Pascuero** (celular):
1. Abre `.../tracker.html`, entra con su correo y contraseña.
2. **Iniciar recorrido** → acepta el permiso de ubicación.
3. Deja la pantalla **encendida y en esa pestaña**, idealmente con el celular cargando. Si se apaga la pantalla o cambias de app, el navegador deja de leer el GPS.
4. Al terminar: **Terminar recorrido**. Con **Borrar ruta** limpias el mapa para la próxima vez.

**Todos los demás**: abren el link principal y tocan **Entrar con sonido**.

## Sonido "¡Jo jo jo! ¡Feliz Navidad!"

- Suena al entrar, al tocar al Viejito en el mapa, cuando parte el recorrido y como máximo una vez por minuto mientras avanza.
- Si existe `assets/jojojo.mp3` o `assets/jojojo.m4a` (una nota de voz del celular sirve), se usa ese audio.
- Si no, lo dice la voz del navegador, acompañada de cascabeles sintetizados.

## Mapa

Estilo claro "Positron" de [OpenFreeMap](https://openfreemap.org) (gratis, sin API key), dibujado con MapLibre sobre Leaflet.

## Probar en local

```bash
python3 -m http.server 8000
# http://localhost:8000/?demo
```

(El GPS del tracker requiere HTTPS o `localhost`.)
