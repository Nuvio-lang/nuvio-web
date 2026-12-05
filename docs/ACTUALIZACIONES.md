# Versiones, descargas y futuras actualizaciones

## Qué hace hoy (solo la web)
La página consulta la API pública de GitHub Releases del repositorio
`Nuvio-lang/nuvio-releases` (sin tokens ni claves) y muestra la última versión estable,
su fecha, tamaño, novedades, el botón de descarga y el historial.

**Nuvio para Windows todavía NO se actualiza solo.** Ese actualizador se desarrollará por
separado. Esta web únicamente informa y ofrece la descarga.

## Cómo está organizado
- `js/config.js`    → repositorio (`githubRepo`) y patrón del instalador (`installerPattern`).
- `js/releases.js`  → cliente de GitHub: valida respuestas, cachea 10 min, gestiona errores.
                      Es independiente de la interfaz.
- `js/main.js`      → dibuja la información en la página (siempre como texto, nunca HTML).

## Convención de publicación (para que web y futuro actualizador se entiendan)
- Etiqueta de la release: `vMAYOR.MENOR.PARCHE` (ej. `v0.1.0`).
- Un único instalador por release, con nombre estable: `Nuvio-Setup-0.1.0.exe`.
- Solo cuentan releases publicadas: se ignoran borradores y pre-lanzamientos.
- Otros archivos (ej. `SHA256SUMS.txt`) pueden adjuntarse; la web los ignora.
- Si quieres retirar una versión, bórrala o márcala como pre-lanzamiento.

## Para el actualizador de la app (aún no existe)
Cuando se desarrolle, podrá usar el mismo punto público, sin autenticación:

    GET https://api.github.com/repos/Nuvio-lang/nuvio-releases/releases/latest

`/latest` ya devuelve solo la última release estable publicada. Campos útiles:
`tag_name`, `published_at`, `body` y `assets[].browser_download_url`.
Recomendaciones para entonces: comparar versiones numéricamente (no por fecha), verificar una
suma SHA-256 publicada junto al instalador y descargar solo desde
`https://github.com/Nuvio-lang/nuvio-releases/releases/download/`.
El límite anónimo de la API es de 60 consultas por hora por IP.
