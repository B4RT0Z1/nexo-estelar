## Preparar una compilación

Usar Windows x64 con Node 24.17, npm y PowerShell. Los comandos se ejecutan en la raíz de este proyecto.

~~~powershell
npm.cmd ci
node node_modules/electron/install.js
node --test test/core.test.cjs
node tools/build.cjs translator
.\tools\get-camera.ps1
node tools/build.cjs suite
Compress-Archive -Path camera -DestinationPath dist/Orbita-Windows.zip
~~~

Las ediciones se generan por separado en dist. El script de cámara descarga AutoHotkey 2.0.34 y comprueba el SHA-256 antes de extraer el motor y su licencia. Mantené la licencia junto al motor. Antes de distribuir, revisá las obligaciones de la [GPL y el código fuente correspondiente](https://github.com/AutoHotkey/AutoHotkey/tree/v2.0.34). El ZIP de código no lleva ese ejecutable.

## Actualizaciones y mantenimiento

Ver [Mantenimiento](MANTENIMIENTO.md). El cliente comprueba la firma de cada diccionario y genera el archivo del juego de forma local. La búsqueda automática se activa al compilar con una clave pública real y un repositorio configurado. El usuario confirma la aplicación. No se ejecutan binarios recibidos desde GitHub.

## Permisos y aportes

El [acuerdo de EA](https://www.swtor.com/legalnotices/euala/) restringe la modificación, traducción y distribución del software. Revisá los permisos de EA y de los autores antes de difundir materiales o aceptar aportes. Ningún archivo del cliente, respaldo, modelo, diccionario de terceros ni clave de firma debe subirse. Se requiere revisar los derechos sobre las traducciones y dependencias incluso cuando se comparten solo parches.

En config.json, donations.paypal admite un enlace HTTPS de PayPal o PayPal.Me, donations.bank es el alias en pesos y donations.pix es la clave Pix para recibir. Solo se muestran datos públicos. El campo vacío deshabilita cada vía. El proyecto no gestiona credenciales ni procesa cobros. PayPal y el alias en pesos están configurados. Pix queda pendiente.
