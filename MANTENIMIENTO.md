# Mantenimiento de idiomas

## Cuando Steam publica un parche

1. Conservar por separado el archivo oficial anterior y el nuevo. No partir de una instalación modificada. La primera versión solo admite el build 27318942 y el SHA-256 inglés registrado en compiler.cjs. Si cambia el build, la app bloquea la aplicación. Si Steam ya sustituyó el archivo, no restaurar una copia antigua sobre la nueva versión.
2. Comparar ambos archivos con tools/maintain.ps1. El identificador combina tabla y metadatos de la fila. Solo se mantienen traducciones con el mismo identificador, el mismo SHA-256 del inglés y etiquetas válidas. Las filas eliminadas se excluyen.
3. Revisar compatible.jsonl, revisar.jsonl y borradores.jsonl de cada idioma. Los borradores locales se generan solo para textos nuevos o modificados. Números, etiquetas, códigos y textos largos pueden requerir intervención. El modelo portugués es genérico y necesita revisión brasileña. Usar un editor para pasar las traducciones aprobadas al campo text junto con id y sha256. Agregarlas al diccionario compatible sin repetir identificadores. Nunca publicar la columna english ni borradores sin revisar.
4. Si cambia la base, examinar las tablas, los límites del índice, la compresión y las variables. Ajustar las huellas en compiler.cjs, los builds en manager.cjs y ui/app.js y las pruebas en tools/qa.cjs. Regenerar las muestras para la base nueva. Volver a empaquetar la app si cambió la compatibilidad. Un parche arbitrario no puede admitirse con seguridad por anticipado.
5. Verificar restauración con una copia. Probar en el juego ambos idiomas, al menos selección de personaje, mapa, inventario, misión, conversación con opciones, viaje y vuelta al inglés. Registrar por idioma y build. Publicar solo cuando las pruebas y permisos estén resueltos.

## Procesamiento local

Usar Python 3.13 y las dependencias de tools/requirements.txt en un entorno virtual. Obtener modelos de [Argos](https://github.com/argosopentech/argospm-index) para en_es y en_pt y descomprimir cada uno en una carpeta privada que contenga sentencepiece.model y model. Los modelos probados fueron en_es 1.0 y en_pt 1.9. La primera vez se puede omitir Previous. En ese caso el procesamiento completo puede tardar horas. Usar Limit 200 para un ensayo. Packs indica una carpeta con es-419.jsonl y pt-BR.jsonl ya autorizados.

~~~powershell
python -m pip install -r tools/requirements.txt
.\tools\maintain.ps1 -Current private/nuevo.tor -Previous private/anterior.tor -Destination private/revision-02 -SpanishModel private/en_es -PortugueseModel private/en_pt -Packs packs -Limit 200
node tools/qa.cjs private/nuevo.tor private/prueba-02
~~~

El compilador de prueba no escribe en el juego. Cada línea JSON tiene id, sha256 y text. El ID es la clave hexadecimal de la tabla, un guion y los primeros catorce bytes de la fila en hexadecimal. Los diccionarios son específicos de una base. El verificador rechaza diferencias de etiquetas, caracteres de reemplazo e identificadores inesperados. El control no evalúa la calidad lingüística ni cubre todas las variantes gramaticales.

## Activar GitHub Releases

Configuración inicial del mantenedor. Crear o elegir un repositorio que permita descargar las publicaciones sin autenticación. El destino propuesto en config.json es solo una sugerencia. Generar una clave Ed25519 con tools/keygen.cjs indicando una ruta absoluta, privada y ajena al repositorio. Guardar la privada con acceso restringido y copia de seguridad. Pegar únicamente el valor público generado en publicKey y confirmar repository. Recompilar ambas ediciones. Mientras falte la clave pública, la aplicación queda en modo local.

Por cada versión de contenido, crear los dos archivos con el mismo número entero ascendente, superior a 1. Usar la misma versión de Node y Zstandard que en la aplicación. El cliente comprueba el SHA-256 de la compilación además de la firma. Si difiere, conserva su instalación.

~~~powershell
New-Item -ItemType Directory -Force release
node tools/sign.cjs es-419 2 private/nuevo.tor private/es-419.jsonl D:/privado/firma.pem release/es-419.nexo
node tools/sign.cjs pt-BR 2 private/nuevo.tor private/pt-BR.jsonl D:/privado/firma.pem release/pt-BR.nexo
node tools/verify-release.cjs idiomas-v2
~~~

Tras revisar los permisos, confirmar solo el código y los dos paquetes autorizados. Configurar el entorno idiomas en GitHub con revisión previa. Un push normal lanza pruebas. Un tag idiomas-v2 subido con el commit correspondiente lanza la validación y la publicación. Los dos activos se adjuntan a la [última versión de GitHub](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases). Reservar latest para las versiones con ambos diccionarios. El cliente comprueba al abrir y al cambiar de idioma. Si se pierde conexión conserva el último paquete local. Una corrección de una versión retirada debe llevar un número mayor. No hay actualización silenciosa del ejecutable. No incluir otros archivos de la carpeta personal ni ninguna clave privada.
