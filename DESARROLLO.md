## Preparar una compilación

Usar Windows x64 con Node 24.17, npm y PowerShell. Los comandos se ejecutan en la raíz de este proyecto.

~~~powershell
npm.cmd ci
node node_modules/electron/install.js
node --test test/core.test.cjs
node tools/build.cjs translator
.\camera\Compilar.cmd
node tools/build.cjs suite
Compress-Archive -Path camera -DestinationPath dist/Orbita-0.2.1-Windows.zip
~~~

Las ediciones se generan por separado en dist. El motor de Órbita se compila desde camera/src/Orbita.cs con el compilador de .NET Framework de Windows. Compilar.cmd ejecuta las pruebas internas. La edición completa registra la huella SHA-256 del motor en el paquete y la comprueba antes de iniciarlo. El archivo Orbita.exe no se guarda en Git.

## Actualizaciones y mantenimiento

Ver [Mantenimiento](MANTENIMIENTO.md). El cliente comprueba la firma de cada diccionario y genera el archivo del juego de forma local. La búsqueda automática se activa al compilar con una clave pública real y un repositorio configurado. El usuario confirma la aplicación. No se ejecutan binarios recibidos desde GitHub.

## Permisos y aportes

El [acuerdo de EA](https://www.swtor.com/legalnotices/euala/) restringe la modificación, traducción y distribución del software. Revisá los permisos de EA y de los autores antes de difundir materiales o aceptar aportes. Ningún archivo del cliente, respaldo, modelo, diccionario de terceros ni clave de firma debe subirse. Se requiere revisar los derechos sobre las traducciones y dependencias incluso cuando se comparten solo parches.

En config.json, donations.paypal admite un enlace HTTPS de PayPal o PayPal.Me, donations.bank es el alias en pesos y donations.pix es la clave Pix para recibir. Solo se muestran datos públicos. El campo vacío deshabilita cada vía. El proyecto no gestiona credenciales ni procesa cobros. PayPal y el alias en pesos están configurados. Pix queda pendiente.


## Versionado de Órbita

Nexo Estelar 0.2.1 distribuye el ejecutable probado de Órbita 0.2.0.0. Su huella está en camera/LEEME.md. Compilar de nuevo puede producir un binario con una huella distinta. La cámara usa C# y las bibliotecas de Windows y .NET Framework. El instalador usa Electron y NSIS.
