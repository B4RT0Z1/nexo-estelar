# Cómo instalar el traductor de Nexo Estelar

**Beta 8 para SWTOR de Steam en Windows x64 · Compilación 27318942.** Los textos v12 están disponibles en español latino y portugués de Brasil para diálogos, misiones, habilidades y menús. Las voces se conservan. El portugués pasó las pruebas de archivos y necesita revisión de la comunidad dentro del juego. Hay traducción automática con revisión parcial. Pueden quedar errores de sentido y frases en inglés.

**[Textos v12](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/idiomas-v12)** · Cerrá el juego y el iniciador. En Nexo elegí **Español → Actualizar textos → Aplicar idioma**. Comprobá que figure la v12. En el mapa, buscá **Vendedor de vehículos** o **Instructor de pilotaje**. Si ya tenés la beta 8, no hace falta reinstalar. Sin conexión, el instalador trae español v9 y portugués v10.

**¿Ya usás la beta 7 en español?** Podés actualizar el español desde Nexo. Para probar portugués descargá una vez el instalador de la beta 8. No hace falta reinstalar SWTOR. Si usás la demo 0.2.1, otro traductor o cambiás entre Nexo Estelar y Nexo Traductor, restaurá primero el inglés con la aplicación anterior y guardá el respaldo.

## Descargas

[Nexo Traductor](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.3.0-beta.8/Nexo-Traductor-0.3.0-beta.8-Windows.exe) · [Nexo Estelar + Órbita](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.3.0-beta.8/Nexo-Estelar-0.3.0-beta.8-Windows.exe) · [SHA-256](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.3.0-beta.8/SHA256SUMS.txt)

## Primera instalación

1. Usá SWTOR para Windows en Steam. En la Biblioteca, hacé clic derecho en el juego y abrí **Propiedades → General → Idioma**. Elegí **Inglés** como idioma base. Si ya está en inglés, dejalo así. Esperá a que Steam termine las descargas.
2. Abrí el juego una vez hasta la selección de personaje. Salí del juego y cerrá también el iniciador y otros traductores. Si antes modificaste los textos, restaurá el inglés con la herramienta que usaste y conservá su respaldo.
3. En [las publicaciones de Nexo](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/v0.3.0-beta.8) buscá la versión de la aplicación para Windows. Descargá **un solo instalador**. Elegí **Nexo-Traductor** si solo querés los textos o **Nexo-Estelar** si también querés Órbita. El ZIP de código fuente, el perfil de controles y los archivos .nexo no son instaladores. Verificá el archivo con la huella SHA-256 de esa versión. Mantené el antivirus activo. Si hay una alerta, detenete y avisá a soporte.
4. Ejecutá el instalador. Dejá la carpeta predeterminada de la aplicación. Al terminar, abrí **Nexo** y entrá en **Traductor**.
5. Si no reconoce la carpeta del juego, en Steam hacé clic derecho sobre SWTOR → **Administrar → Explorar archivos locales**. En Nexo pulsá **Elegir carpeta** y elegí esa misma carpeta, la que contiene **Assets**. La ruta suele terminar en `steamapps\common\Star Wars - The Old Republic`.
6. Con **Original de Steam** o **Idioma instalado**, elegí la tarjeta central **Español** o **Português**. Pulsá **Actualizar textos**, esperá la v12, pulsá **Aplicar idioma** y confirmá. El selector superior solo cambia el idioma de Nexo.
7. Esperá a ver **Idioma instalado**. Abrí SWTOR desde Steam y comprobá el botón de la pantalla de personajes. Para español debe decir **JUGAR** (es-419 · v12) y para portugués **JOGAR** (pt-BR · v12). Activá los subtítulos en Preferencias para leer los diálogos.

Para probar portugués, jugá una misión con subtítulos. Si una respuesta no coincide con lo que dice tu personaje, compartí la clase, el planeta, la misión, quién habla y una captura sin datos personales en **#traducciones-traducoes** de [Discord](https://discord.gg/MxvPc3C4P).

## Si algo falla

- **El botón sigue diciendo PLAY**. Cerrá el juego, abrí la misma edición de Nexo y revisá si figura **Idioma instalado**. Confirmá la ruta de Steam del paso 5 y que elegiste la tarjeta del centro. Si Steam repuso el original, volvé a aplicar solo cuando la versión sea compatible.
- **Aplicar idioma está desactivado**. Comprobá el idioma base, la ruta y el estado de Descargas en Steam. Esta edición admite la compilación **27318942**. Si la versión cambió, esperá una actualización compatible.
- **Archivo distinto o respaldo inválido**. Conservá tus copias. Volvé a la herramienta que aplicó el cambio y usá su opción de restauración. Si no la tenés, consultá a soporte. Verificar la integridad en Steam puede reemplazar modificaciones locales.
- **Faltan textos o aparecen códigos loc:**. Salí sin seleccionar opciones a ciegas. Con el mismo programa y el juego cerrado, usá **Restaurar inglés**. Nunca copies un respaldo antiguo sobre una actualización de Steam.
- **Para pedir ayuda** enviá en [Discord](https://discord.gg/MxvPc3C4P) la edición y versión de Nexo, versión de Steam del juego, idioma elegido, mensaje exacto y si el botón dice PLAY, JUGAR o JOGAR. Ocultá el nombre de usuario y las rutas personales. Si solo una misión queda en inglés, indicá clase, planeta, nombre de la misión y una captura de la frase.

## Cómo se actualiza

Para cambiar de idioma en la beta 8, cerrá el juego y el iniciador y repetí los pasos 6 y 7. Para volver al original usá **Restaurar inglés** desde la misma edición antes de desinstalar. Los instaladores no tienen firma de Windows.

La beta 8 consulta GitHub al abrir Nexo y al elegir idioma. También podés pulsar **Actualizar textos**. Si descarga un paquete firmado más reciente, cerrá SWTOR y elegí **Aplicar idioma**. Descargar los textos y aplicarlos son dos pasos distintos. Sin conexión podés usar el paquete local. Los cambios en la aplicación, en Órbita o en la compatibilidad con una nueva versión del juego pueden requerir otro instalador.

Es un proyecto de la comunidad. Revisá el [acuerdo de SWTOR](https://www.swtor.com/legalnotices/euala/) antes de modificar archivos del juego.
