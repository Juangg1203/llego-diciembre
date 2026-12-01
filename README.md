# ¡Llegó Diciembre! 🎄

App Android (APK) navideña 3D hecha como regalo. Árbol que se decora solo cada día de diciembre
(hora de Colombia), estrella que se enciende el 24 a las 00:00, muñeco animado, calendario de adviento,
emisora, mensajes personalizados y más. Funciona sin internet.

## Descargar el APK
Pestaña **Releases** → la versión más reciente → `LlegoDiciembre.apk`.

## Cambiar nombre y mensajes
- Desde la app: **Para ti → Editar mensajes**.
- En el código: `app/src/main/assets/www/js/textos.js` (todos los textos).

## Modo de prueba
Toca 5 veces el título "¡LLEGÓ DICIEMBRE!" de arriba para simular días (1, 10, 23, 24, 25…).
No altera el progreso real.

## Estructura
- `app/src/main/assets/www/` — la experiencia (HTML, CSS, JS con three.js), música en `music/`.
- `app/src/main/java/.../MainActivity.java` — contenedor Android (WebView, sin internet).
- `.github/workflows/compilar-apk.yml` — GitHub compila el APK automáticamente.

## Créditos
- "Jingle Bells (Calm)" — Kevin MacLeod (incompetech.com), CC BY 4.0.
- "Wintery Loop" — OpenGameArt.org, dominio público (CC0).
- three.js — licencia MIT.
