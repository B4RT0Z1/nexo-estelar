# SWTOR: Nexo Estelar

[Entrar al servidor / Entrar no servidor](https://discord.gg/MxvPc3C4P)

## Para quienes juegan

Empezá por [bienvenida](https://discord.com/channels/1582491871660220428/1582493841242595399) y [cómo instalar](https://discord.com/channels/1582491871660220428/1582496334022180924), los dos primeros canales independientes. El tercero es [configuración](https://discord.com/channels/1582491871660220428/1582503105713672454). Ahí están los perfiles de 24 teclas y dos barras, con instrucciones en [español](https://discord.com/channels/1582491871660220428/1582503105713672454/1582503113527660615) y [português](https://discord.com/channels/1582491871660220428/1582503105713672454/1582503116467732500). Leé las [reglas](https://discord.com/channels/1582491871660220428/1582496336899477694) antes de participar. Los [aportes](https://discord.com/channels/1582491871660220428/1582493844421869598) son voluntarios. Los mensajes están en español y portugués.

- **charla-es** y **conversa-br** para presentarte. Indicá idioma, servidor y facción.
- **busco-grupo** para partidas. Por ejemplo, «Star Forge · Imperio · historia · martes 21 h Argentina · faltan dos · voz opcional».
- **clanes-guildas** para organizar un clan. Abrí un hilo con el nombre y agregá servidor, facción, idioma, horarios, requisitos y cómo contactar al grupo. La creación del gremio dentro del juego se coordina por separado.
- **Cantina** para charlar, dos salas para grupos de cuatro y una de dieciséis para operaciones.
- Para problemas con la v12, usá [reportes-ajuda](https://discord.com/channels/1582491871660220428/1582600450669158460). Para revisar frases, usá [revision-revisao](https://discord.com/channels/1582491871660220428/1582600453697437867).
- Para problemas com a v12, use [reportes-ajuda](https://discord.com/channels/1582491871660220428/1582600450669158460). Para revisar textos, use [revision-revisao](https://discord.com/channels/1582491871660220428/1582600453697437867).

## Roles de la comunidad · Cargos da comunidade

Elegí idioma, facción, servidor, combate y actividades al entrar o en **Canales y roles**. El equipo asigna manualmente los roles de colaboración y liderazgo. La oficina de desarrollo es privada.

Escolha idioma, facção, servidor, função e atividades ao entrar ou em **Canais e cargos**. A equipe atribui manualmente os cargos de colaboração e liderança. A área de desenvolvimento é privada.

| Grupo | Opciones · Opções |
| --- | --- |
| Idioma | Español LATAM · Português BR |
| Facción · Facção | Imperio / Império · República |
| Servidor | Star Forge · Satele Shan · Darth Malgus · Tulak Hord · The Leviathan · Shae Vizla |
| Combate | Tanque · DPS · Sanación / Cura |
| Actividad · Atividade | Historia / História · PvE · PvP · Flashpoints · Operaciones / Operações · RP · GSF |
| Comunidad · Comunidade | Líder de clan / guilda · Desarrollo / Dev · Traducción / Tradução · Pruebas / Testes |

## Para quien administra el servidor

La comunidad ya está configurada. El asistente inicial recrea la estructura base anterior a la publicación, sin los canales de instalación, configuración y reglas. No vuelvas a ejecutarlo en el servidor activo. Para una instalación inicial en otro servidor se usa PowerShell 7. Crea 4 categorías, 10 canales de texto, 4 de voz y 8 roles sin privilegios. Identifica los canales por categoría, tipo y nombre. Conserva los existentes visibles para el bot. Deja los tres canales de información nuevos en modo lectura para @everyone. Los demás canales usan los permisos básicos del servidor. No elimina contenido, no asigna roles ni publica mensajes.

1. En el [portal de desarrolladores](https://discord.com/developers/applications) creá una aplicación temporal. Habilitá **Guild Install** con el alcance **bot**. En el generador OAuth2 elegí **View Channels**, **Manage Channels**, **Manage Roles**, **Send Messages**, **Create Public Threads**, **Create Private Threads** y **Send Messages in Threads**. Los permisos de mensajes e hilos permiten deshabilitarlos al crear los canales de información. Dejá desmarcado **Administrator**. No se necesitan intents privilegiados.
2. Abrí la URL de autorización e instalá el bot solo en **SWTOR: Nexo Estelar**. El ID del servidor y el de su aplicación ya figuran en Configurar.ps1. Para el bot del proyecto usá [este enlace de autorización](https://discord.com/oauth2/authorize?client_id=1582492880847773818&scope=bot&permissions=378225560592&guild_id=1582491871660220428&disable_guild_select=true). Si usás otro servidor propio, revisá el nombre permitido y pasá los IDs con -ServerId y -ApplicationId.
3. En **Bot → Reset Token**, obtené el token temporal. Ingresalo solo en el campo oculto del asistente local. Nunca lo mandes por chat, lo subas a GitHub o lo uses como argumento de consola. Nunca uses el token de tu cuenta personal.
4. Desde la raíz del proyecto ejecutá el primer comando para ver la estructura y el segundo para aplicarla. Confirmá con **CREAR** al verificar el destino.

~~~powershell
pwsh -NoProfile -File ./discord/Configurar.ps1
pwsh -NoProfile -File ./discord/Configurar.ps1 -Aplicar
~~~

5. Revisá los permisos desde una cuenta de miembro. Retirá el bot y regenerá el token para invalidar el anterior. Si algo falló a mitad de camino, revisá los permisos antes de repetir. El asistente conserva los elementos visibles creados previamente. Revisá a mano los canales ocultos o con nombres repetidos.
6. En el servidor de Nexo las preguntas de ingreso asignan los roles de juego. Reservá los roles de equipo y liderazgo para asignación manual. Revisá que solo el equipo autorizado pueda publicar anuncios y enlaces de donaciones.

[Guía de bots de Discord](https://docs.discord.com/developers/quick-start/getting-started) · [Permisos de canales](https://docs.discord.com/developers/resources/guild#create-guild-channel)

## Bienvenida sugerida

> ¡Bienvenidos a Nexo Estelar! Elegí tu idioma, contanos en qué servidor jugás y pasá por #busco-grupo. Para formar un clan, abrí un hilo en #clanes-guildas. También podés probar Órbita, revisar traducciones o proponer mejoras. Participar es gratis. Cuidá los datos personales, avisá antes de contar spoilers y respetá a los demás. Nunca pedimos claves ni aportes por mensaje privado.
>
> Boas-vindas ao Nexo Estelar! Escolha seu idioma, conte em qual servidor joga e passe no #busco-grupo. Para formar uma guilda, abra um tópico em #clanes-guildas. Você também pode testar a Órbita, revisar traduções ou sugerir melhorias. A participação é gratuita. Proteja seus dados, avise antes de dar spoilers e respeite as outras pessoas. Nunca pedimos senhas nem doações por mensagem privada.

## Aportes sugeridos

> El software y los canales son gratuitos. Si querés apoyar el desarrollo, podés usar [PayPal](https://www.paypal.com/ncp/payment/6977C7YCHLBHS) o transferir pesos argentinos al alias **bartoz.astropay**. Pix todavía está pendiente. Verificá el destinatario.
>
> O software e os canais são gratuitos. Se quiser apoiar o desenvolvimento, use o [PayPal](https://www.paypal.com/ncp/payment/6977C7YCHLBHS). Pix ainda não está disponível. Confira o destinatário.
