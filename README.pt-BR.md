# Nexo Estelar

[Español latino](README.md) · [Discord da comunidade](https://discord.gg/MxvPc3C4P) · [Compilação](DESARROLLO.md)

Ferramentas gratuitas para *Star Wars: The Old Republic* na Steam para Windows x64.

> **Beta 8 para SWTOR da Steam no Windows x64 · Versão 27318942.** Os textos v12 estão disponíveis em português do Brasil e espanhol latino-americano para diálogos, missões, habilidades e menus. As vozes originais são mantidas. A tradução em português passou nos testes de arquivos e precisa da revisão da comunidade dentro do jogo. Usamos tradução automática com revisão parcial. Ainda pode haver erros de sentido e trechos em inglês.

**[Textos v12](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/idiomas-v12)** · Feche o jogo e o inicializador. No Nexo, selecione **Português → Atualizar textos → Aplicar idioma**. Confira se aparece a v12. No mapa, procure **Vendedor de veículos** ou **Instrutor de pilotagem**. Se já usa a beta 8, não precisa reinstalar. Para uso sem internet, o instalador inclui português v10 e espanhol v9.

**Já usa a beta 7 em espanhol?** Você pode atualizar o espanhol direto pelo Nexo. Para jogar em português, baixe uma vez o instalador da beta 8. Não precisa reinstalar o SWTOR. Se usou a demonstração 0.2.1, outro tradutor ou vai trocar entre Nexo Estelar e Nexo Traductor, restaure primeiro o inglês no aplicativo anterior e guarde o backup.

## Instalação

Os dois instaladores da [beta 8](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/v0.3.0-beta.8) incluem os dois idiomas. Escolha um deles. O ZIP do código-fonte precisa ser compilado.

| Edição | Arquivo | Como abrir |
| --- | --- | --- |
| Tradutor e câmera opcional | [Nexo-Estelar-0.3.0-beta.8-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.3.0-beta.8/Nexo-Estelar-0.3.0-beta.8-Windows.exe) | Execute o instalador e abra o Nexo Estelar. |
| Só o tradutor | [Nexo-Traductor-0.3.0-beta.8-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.3.0-beta.8/Nexo-Traductor-0.3.0-beta.8-Windows.exe) | Instale e abra o Nexo Traductor. |
| Só a câmera | [Orbita-0.2.1-Windows.zip](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Orbita-0.2.1-Windows.zip) | Extraia tudo e abra `Orbita.exe`. |

Esta versão está sem assinatura do Windows. Mantenha o antivírus ativo. Se houver uma detecção, não execute o arquivo nem crie exceções. Informe o alerta no suporte. Confira a origem e o [SHA-256](SHA256SUMS.txt). As ferramentas são independentes. Consulte o [contrato do SWTOR](https://www.swtor.com/legalnotices/euala/) antes de modificar arquivos ou usar controles externos.

## Como usar o tradutor

[Instalação passo a passo e solução de problemas](INSTALACAO.pt-BR.md)

1. Comece com o SWTOR original em inglês da Steam, versão 27318942. Aguarde o fim dos downloads e feche o jogo, o inicializador e outros tradutores.
2. Troque o idioma do aplicativo no canto superior direito. Abra **Tradutor**. Se necessário, clique em **Escolher pasta** e selecione `steamapps\common\Star Wars - The Old Republic`.
3. Quando aparecer **Original da Steam** ou **Idioma instalado**, selecione o cartão **Português** ou **Español** no centro da janela. Clique em **Atualizar textos**, aguarde a v12, clique em **Aplicar idioma** e confirme. O seletor superior só muda o idioma do Nexo. Aguarde **Idioma instalado**. Abra o SWTOR pela Steam e confira o botão na seleção de personagem. Em português deve aparecer **JOGAR** (pt-BR · v12) e em espanhol **JUGAR** (es-419 · v12). Ative as legendas nas preferências do jogo para ler os diálogos.
4. Para desfazer, feche o jogo e selecione **Restaurar inglês** na mesma edição. Faça isso antes de desinstalar, trocar de edição ou atualizar o jogo, sempre que possível.

Se a versão mudou, aguarde uma edição compatível. Arquivos desconhecidos são preservados. Se aparecerem códigos `loc:`, saia e restaure o inglês. Depois de uma atualização, evite copiar arquivos antigos. A verificação de integridade da Steam pode substituir modificações locais. Os pacotes do tradutor são locais. A beta consulta o GitHub para buscar pacotes assinados. Para aplicá-los, feche o jogo e clique em Aplicar idioma.

## Como usar a Órbita

[Baixe o perfil de 24 teclas e duas barras](https://github.com/B4RT0Z1/nexo-estelar/releases/download/controles-v2/ORBITA-Controles-v2.zip) e siga o [guia de configuração](controles/README.md). O layout é opcional. Salve seus perfis atuais antes de aplicar os novos.

Aplique **ORBITA** e arraste o veículo de **P → Veículos** para o último espaço da segunda barra (12). **J** substitui **Shift + X** e **V** continua controlando o mapa. Se a montaria já estava nesse espaço, deixe-a lá.

A beta 8 inclui a câmera escolhida nos testes em jogo. Para preservar o arquivo exato, Orbita.exe mantém a versão interna 0.2.0.0. Confira o [SHA-256 do executável](camera/LEEME.md). O ponteiro pode aparecer por um instante ao mudar de visão.

A Órbita usa o mecanismo próprio do Nexo Estelar para Windows 10/11 x64 com .NET Framework 4.8. Feche as outras câmeras com Ctrl + F12. Selecione **Câmera Órbita → Iniciar Órbita** ou abra `Orbita.exe` na edição independente. No jogo, use janela sem bordas e atribua **Shift + T** à seleção do inimigo no centro e **1** à primeira habilidade.

| Comando | Ação |
| --- | --- |
| F8 | Ativar ou pausar |
| Alt esquerdo pressionado | Liberar o cursor |
| Botão direito pressionado | Olhar ao redor. Ao soltar, a mira volta ao centro |
| Pressionar a roda | Selecionar o alvo do centro |
| Botão esquerdo | Usar a habilidade 1 |
| Esc ou Enter | Pausar. Retome com F8 |
| F7 | Centralizar a mira |
| Ctrl + F12 | Fechar a Órbita |

## Participe

**Ajude a revisar o português.** Jogue uma missão com legendas e compare as opções de resposta com as falas. Em **#traducciones-traducoes** no [Discord](https://discord.gg/MxvPc3C4P), informe classe, planeta, missão, quem fala e a frase. Se possível, sugira uma correção e envie uma captura sem dados pessoais. Se deu tudo certo, conte qual missão você testou.

Entre no [Discord](https://discord.gg/MxvPc3C4P) para encontrar grupos, divulgar sua guilda ou revisar traduções. Ao relatar problemas, informe versão, idioma e como reproduzir o erro. Oculte dados pessoais.

O apoio é opcional e todas as funções são gratuitas. Use o [PayPal](https://www.paypal.com/ncp/payment/6977C7YCHLBHS) ou, na Argentina, o alias **`bartoz.astropay`** para transferências em pesos. Pix ainda está pendente. Confira o destinatário antes de confirmar.

Código próprio sob [GNU GPL versão 3](LICENSE) (GPL-3.0-only). Dependências e conteúdo do jogo mantêm suas próprias licenças.
