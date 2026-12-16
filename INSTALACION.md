# Cómo instalar el traductor de Nexo Estelar

**La beta 7 incluye español latino v9 para la compilación 27318942 de Steam.** Conserva las voces. Puede haber errores y texto en inglés. El portugués brasileño está en preparación.

**Si aplicaste la demo 0.2.1**, usá Restaurar inglés desde esa edición antes de instalar la beta.

## Primera instalación

1. Usá SWTOR para Windows en Steam. En la Biblioteca, hacé clic derecho en el juego y abrí **Propiedades → General → Idioma**. Elegí **Inglés** como idioma base. Si ya está en inglés, dejalo así. Esperá a que Steam termine las descargas.
2. Abrí el juego una vez hasta la selección de personaje. Salí del juego y cerrá también el iniciador y otros traductores. Si antes modificaste los textos, restaurá el inglés con la herramienta que usaste y conservá su respaldo.
3. En [las publicaciones de Nexo](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/v0.3.0-beta.7) buscá la versión de la aplicación para Windows. Descargá **un solo instalador**. Elegí **Nexo-Traductor** si solo querés los textos o **Nexo-Estelar** si también querés Órbita. El ZIP de código fuente, el perfil de controles y los archivos .nexo no son instaladores. Verificá el archivo con la huella SHA-256 de esa versión. Mantené el antivirus activo. Si hay una alerta, detenete y avisá a soporte.
4. Ejecutá el instalador. Dejá la carpeta predeterminada de la aplicación. Al terminar, abrí **Nexo** y entrá en **Traductor**.
5. Si no reconoce la carpeta del juego, en Steam hacé clic derecho sobre SWTOR → **Administrar → Explorar archivos locales**. En Nexo pulsá **Elegir carpeta** y elegí esa misma carpeta, la que contiene **Assets**. La ruta suele terminar en `steamapps\common\Star Wars - The Old Republic`.
6. El selector superior cambia el idioma de Nexo. **Para cambiar SWTOR, hacé clic en la tarjeta Español del centro**. Con **Original de Steam** o **Idioma instalado** visible, pulsá **Aplicar idioma** y confirmá. Esperá a que aparezca **Idioma instalado** junto a **es-419 · v9**.
7. Abrí SWTOR desde Steam. Buscá **JUGAR** en la pantalla de personajes. Para leer las conversaciones activá los subtítulos en las preferencias del juego. Órbita es opcional.

## Si algo falla

- **El botón sigue diciendo PLAY**. Cerrá el juego, abrí la misma edición de Nexo y revisá si figura **Idioma instalado**. Confirmá la ruta de Steam del paso 5 y que elegiste la tarjeta del centro. Si Steam repuso el original, volvé a aplicar solo cuando la versión sea compatible.
- **Aplicar idioma está desactivado**. Comprobá el idioma base, la ruta y el estado de Descargas en Steam. Esta edición admite la compilación **27318942**. Si la versión cambió, esperá una actualización compatible.
- **Archivo distinto o respaldo inválido**. Conservá tus copias. Volvé a la herramienta que aplicó el cambio y usá su opción de restauración. Si no la tenés, consultá a soporte. Verificar la integridad en Steam puede reemplazar modificaciones locales.
- **Faltan textos o aparecen códigos loc:**. Salí sin seleccionar opciones a ciegas. Con el mismo programa y el juego cerrado, usá **Restaurar inglés**. Nunca copies un respaldo antiguo sobre una actualización de Steam.
- **Para pedir ayuda** enviá en [Discord](https://discord.gg/MxvPc3C4P) la edición y versión de Nexo, versión de Steam del juego, idioma elegido, mensaje exacto y si el botón dice PLAY, JUGAR o JOGAR. Ocultá el nombre de usuario y las rutas personales. Si solo una misión queda en inglés, indicá clase, planeta, nombre de la misión y una captura de la frase.

## Cómo se actualiza

Desde la 0.2.1 se necesita **una nueva descarga de Nexo**. No hace falta reinstalar SWTOR. Antes de cambiar de edición o desinstalar Nexo, restaurá el inglés con la misma edición que aplicó la traducción.

La beta 7 consulta GitHub al abrir Nexo y al elegir idioma. También podés pulsar **Actualizar textos**. Si descarga un paquete firmado más reciente, cerrá SWTOR y elegí **Aplicar idioma**. Descargar los textos y aplicarlos son dos pasos distintos. Sin conexión podés usar el paquete local. Los cambios en la aplicación, en Órbita o en la compatibilidad con una nueva versión del juego pueden requerir otro instalador.

Es un proyecto de la comunidad. Revisá el [acuerdo de SWTOR](https://www.swtor.com/legalnotices/euala/) antes de modificar archivos del juego.
