# Nexo Estelar

[Português do Brasil](README.pt-BR.md) · [Discord de la comunidad](https://discord.gg/MxvPc3C4P) · [Desarrollo](DESARROLLO.md)

Herramientas gratuitas para jugar a *Star Wars: The Old Republic* en Windows x64 con Steam. Podés usar la cámara Órbita, el traductor o los dos.

> **Beta 9 para SWTOR de Steam en Windows x64 · Compilación 27460006.** Los textos v16 están disponibles en español latino y portugués de Brasil para diálogos, misiones, habilidades y menús. Las voces se conservan. El portugués pasó las pruebas de archivos y necesita revisión de la comunidad dentro del juego. Hay traducción automática con revisión parcial. Pueden quedar errores de sentido y frases en inglés.

**Si tenés la beta 8 o una anterior, descargá la [beta 9](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/idiomas-v16) una vez.** Steam cambió el archivo de idioma. El botón Actualizar textos de la versión anterior no alcanza. Los dos instaladores incluyen los textos v16 de ambos idiomas.

Dejá que Steam termine la actualización. Si el juego ya volvió al inglés, instalá la misma edición de Nexo y elegí **Traductor → Español → Aplicar idioma**. Nunca copies un respaldo de otra compilación. Si Nexo indica archivos desconocidos, guardá tus modificaciones y verificá la integridad del juego en Steam.

![Vista de la aplicación con una biblioteca de Steam de ejemplo](vista.png)

## Elegí una descarga

Los dos instaladores de la [beta 9](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/idiomas-v16) incluyen ambos idiomas. Elegí uno. El ZIP de [código fuente](DESARROLLO.md) requiere compilación.

| Quiero usar | Archivo | Primer paso |
| --- | --- | --- |
| Traductor y cámara opcional | [Nexo-Estelar-0.3.0-beta.9-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/idiomas-v16/Nexo-Estelar-0.3.0-beta.9-Windows.exe) | Ejecutá el instalador y abrí Nexo Estelar. |
| Solo el traductor | [Nexo-Traductor-0.3.0-beta.9-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/idiomas-v16/Nexo-Traductor-0.3.0-beta.9-Windows.exe) | Abrí Nexo Traductor después de instalarlo. |
| Solo Órbita | [Orbita-0.2.1-Windows.zip](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Orbita-0.2.1-Windows.zip) | Extraé todo y abrí `Orbita.exe` dentro de la carpeta. |

Esta versión no tiene firma de Windows. Mantené el antivirus activo. Si hay una detección, no ejecutes el archivo ni crees una excepción. Informá la alerta en soporte. Verificá su procedencia y [SHA-256](SHA256SUMS.txt) antes de abrirlos. Son herramientas no oficiales. Revisá el [acuerdo de SWTOR](https://www.swtor.com/legalnotices/euala/) antes de modificar archivos o usar controles externos.

## Aplicar y quitar el idioma

[Instalación paso a paso y solución de problemas](INSTALACION.md)

1. Partí de **SWTOR en inglés de Steam**, versión 27460006. Esperá a que terminen las descargas. Cerrá el juego, el iniciador y otros traductores.
2. Abrí **Traductor**. Si falta la ruta, pulsá **Elegir carpeta** y seleccioná `steamapps\common\Star Wars - The Old Republic`. El selector superior cambia el idioma de la aplicación.
3. Con **Original de Steam** o **Idioma instalado**, elegí la tarjeta central **Español** o **Português**. Con la v16 seleccionada, pulsá **Aplicar idioma** y confirmá. El selector superior solo cambia el idioma de Nexo. Esperá a ver **Idioma instalado**. Abrí SWTOR desde Steam y comprobá el botón de la pantalla de personajes. Para español debe decir **JUGAR** (es-419 · v16) y para portugués **JOGAR** (pt-BR · v16). Activá los subtítulos en Preferencias para leer los diálogos.
4. Para volver al original, cerrá el juego y usá **Restaurar inglés** en la misma edición. Hacelo antes de desinstalar, cambiar de edición o actualizar el juego, cuando sea posible.

**Si aparece una versión sin validar**, esperá una edición compatible. Si se detecta otro traductor, el archivo se conserva. Si ves códigos `loc:` o una pantalla incompleta, cerrá el juego y restaurá el inglés. Si Steam ya cambió los archivos, evitá copiar respaldos viejos. La verificación de integridad de Steam puede reemplazar modificaciones locales.

## Jugar con Órbita

[Descargá el perfil de 24 teclas y dos barras](https://github.com/B4RT0Z1/nexo-estelar/releases/download/controles-v2/ORBITA-Controles-v2.zip) y seguí la [guía de configuración](controles/README.md). El diseño de la interfaz es opcional. Guardá tus perfiles actuales antes de aplicar los nuevos.

Aplicá **ORBITA** y arrastrá tu vehículo desde **P → Vehículos** a la última casilla de la segunda barra (12). **J** reemplaza a **Shift + X** y **V** sigue controlando el mapa. Si ya tenías la montura en esa casilla, dejala ahí.

La beta 9 incluye la cámara elegida en las pruebas de juego. Para conservar el archivo exacto, Orbita.exe mantiene la versión interna 0.2.0.0. Consultá la [huella del ejecutable](camera/LEEME.md). Puede verse brevemente el puntero al cambiar de vista.

Órbita usa el motor propio de Nexo Estelar para Windows 10/11 x64 con .NET Framework 4.8. Cerrá otras cámaras con Ctrl + F12. En la edición completa, elegí **Cámara Órbita → Iniciar Órbita**. En la versión independiente, abrí `Orbita.exe`. En SWTOR, elegí pantalla completa en ventana. Asigná **Shift + T** a seleccionar el enemigo del centro y **1** a la primera habilidad. Órbita deja tus atajos intactos.

| Control | Acción |
| --- | --- |
| F8 | Activar o pausar la cámara dentro del juego |
| Alt izquierdo mantenido | Liberar el cursor para los menús |
| Botón derecho mantenido | Mirar alrededor. Al soltarlo vuelve la mira al centro |
| Pulsar la rueda | Seleccionar el objetivo del centro con Shift + T |
| Clic izquierdo | Usar la habilidad 1 |
| Esc o Enter | Pausar. Retomá con F8 |
| F7 | Volver a centrar manualmente |
| Ctrl + F12 | Cerrar Órbita |

## Comunidad y mantenimiento

Para probar portugués, jugá una misión con subtítulos. Si una respuesta no coincide con lo que dice tu personaje, compartí la clase, el planeta, la misión, quién habla y una captura sin datos personales en **#traducciones-traducoes** de [Discord](https://discord.gg/MxvPc3C4P).

En [Discord](https://discord.gg/MxvPc3C4P) podés buscar grupo, presentar tu clan y ayudar con las traducciones. Para reportar errores incluí versión, idioma y pasos para reproducirlos. Ocultá datos personales. [Guía de organización del servidor](discord/README.md).

El traductor trabaja con paquetes locales. El [proceso de actualización](MANTENIMIENTO.md) separa los textos nuevos o cambiados, permite preparar borradores y requiere revisión. La beta 9 comprueba si hay textos firmados nuevos al abrirse. Para instalarlos, cerrá el juego y pulsá **Aplicar idioma**. Una versión desconocida del juego bloquea la aplicación del parche.

## Apoyar el proyecto

Los aportes son voluntarios. Todas las funciones y la participación en la comunidad son gratuitas.

- [PayPal](https://www.paypal.com/ncp/payment/6977C7YCHLBHS)
- Transferencias argentinas en pesos al alias **`bartoz.astropay`**
- Pix en Brasil pendiente de habilitación

Verificá el destinatario antes de confirmar. Nunca compartas contraseñas ni comprobantes en canales públicos.

## Licencia

Código propio bajo [GNU GPL versión 3](LICENSE) (GPL-3.0-only). Los componentes externos mantienen sus licencias. La licencia del proyecto no otorga derechos sobre SWTOR. El repositorio excluye archivos del juego y traducciones de terceros.
