# Nexo Estelar

[Español latino](README.md) · [Discord da comunidade](https://discord.gg/MxvPc3C4P) · [Compilação](DESARROLLO.md)

Ferramentas gratuitas para *Star Wars: The Old Republic* na Steam para Windows x64.

> **[Beta 11 · Textos v22](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/idiomas-v22) · Steam 27615155 · Windows x64**

Instale a beta 11 uma única vez, na mesma edição que você usa. Ela inclui os textos v22. A atualização de textos da beta 10 não atualiza o aplicativo.

Se a Steam mudar a versão e mantiver o arquivo de idioma, o Nexo reconhece a tradução. Se a Steam restaurar o mesmo arquivo original em inglês, o Nexo pode reaplicar o idioma. Se o conteúdo do arquivo mudar, aguarde um pacote compatível.

O conteúdo é o mesmo da v21. A tradução automática tem revisão parcial e preserva as vozes originais.

## Como ativar as atualizações automáticas

1. Mantenha o SWTOR em inglês na Steam. Aguarde o fim dos downloads e feche o jogo e o inicializador.
2. Abra **Tradutor** no Nexo. Escolha o idioma no cartão central. Se já aparecer **Idioma instalado** para esse idioma, vá para o passo 3. Caso contrário, clique em **Aplicar idioma**, confirme e aguarde a conclusão.
3. Abaixo dos botões, marque **Atualizar e aplicar ao abrir o Nexo com o jogo fechado**. Se a opção estiver desabilitada, confira se o cartão selecionado corresponde ao idioma instalado. A preferência fica salva para essa pasta do SWTOR.
4. Após cada atualização da Steam, **abra o Nexo antes de jogar**. Se já estiver aberto, feche e abra novamente. Com acesso à internet, o Nexo procura um pacote assinado compatível e o aplica se necessário. Aguarde a conclusão antes de iniciar o SWTOR.

Se ainda não houver pacote compatível, mantenha os arquivos como estão e abra o Nexo mais tarde. Não copie backups de outra versão. Para desativar, desmarque a opção. **Restaurar inglês** ou mudar de pasta também desativa a opção. Só os textos são atualizados. Mudanças no aplicativo, no Órbita ou no formato do jogo podem exigir outro instalador.

## Instalação

Os dois instaladores da [beta 11](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/idiomas-v22) incluem os dois idiomas. Escolha um deles. O ZIP do código-fonte precisa ser compilado.

| Edição | Arquivo | Como abrir |
| --- | --- | --- |
| Tradutor e câmera opcional | [Nexo-Estelar-0.3.0-beta.11-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/idiomas-v22/Nexo-Estelar-0.3.0-beta.11-Windows.exe) | Execute o instalador e abra o Nexo Estelar. |
| Só o tradutor | [Nexo-Traductor-0.3.0-beta.11-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/idiomas-v22/Nexo-Traductor-0.3.0-beta.11-Windows.exe) | Instale e abra o Nexo Traductor. |
| Só a câmera | [Orbita-0.2.1-Windows.zip](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Orbita-0.2.1-Windows.zip) | Extraia tudo e abra `Orbita.exe`. |

Esta versão está sem assinatura do Windows. Mantenha o antivírus ativo. Se houver uma detecção, não execute o arquivo nem crie exceções. Informe o alerta no suporte. Confira a origem e o [SHA-256](SHA256SUMS.txt). As ferramentas são independentes. Consulte o [contrato do SWTOR](https://www.swtor.com/legalnotices/euala/) antes de modificar arquivos ou usar controles externos.

## Como usar o tradutor

[Instalação passo a passo e solução de problemas](INSTALACAO.pt-BR.md)

1. Comece com o SWTOR original em inglês da Steam. Aguarde o fim dos downloads e feche o jogo, o inicializador e outros tradutores.
2. Troque o idioma do aplicativo no canto superior direito. Abra **Tradutor**. Se necessário, clique em **Escolher pasta** e selecione `steamapps\common\Star Wars - The Old Republic`.
3. Quando aparecer **Original da Steam** ou **Idioma instalado**, selecione o cartão **Português** ou **Español** no centro da janela. Clique em **Atualizar textos**, aguarde a v22, clique em **Aplicar idioma** e confirme. O seletor superior só muda o idioma do Nexo. Aguarde **Idioma instalado**. Abra o SWTOR pela Steam e confira o botão na seleção de personagem. Em português deve aparecer **JOGAR** (pt-BR · v22) e em espanhol **JUGAR** (es-419 · v22). Ative as legendas nas preferências do jogo para ler os diálogos.
4. Para desfazer, feche o jogo e selecione **Restaurar inglês** na mesma edição. Faça isso antes de desinstalar, trocar de edição ou atualizar o jogo, sempre que possível.

Se a versão mudou, aguarde um pacote compatível. Arquivos desconhecidos são preservados. Se aparecerem códigos `loc:`, saia e restaure o inglês. Depois de uma atualização, evite copiar arquivos antigos. A verificação de integridade da Steam pode substituir modificações locais. Os pacotes do tradutor são locais. A beta consulta o GitHub para buscar pacotes assinados. Para aplicá-los, feche o jogo e clique em Aplicar idioma.

## Como usar a Órbita

[Baixe o perfil de 24 teclas e duas barras](https://github.com/B4RT0Z1/nexo-estelar/releases/download/controles-v2/ORBITA-Controles-v2.zip) e siga o [guia de configuração](controles/README.md). O layout é opcional. Salve seus perfis atuais antes de aplicar os novos.

Aplique **ORBITA** e arraste o veículo de **P → Veículos** para o último espaço da segunda barra (12). **J** substitui **Shift + X** e **V** continua controlando o mapa. Se a montaria já estava nesse espaço, deixe-a lá.

A beta 11 inclui a câmera escolhida nos testes em jogo. Para preservar o arquivo exato, Orbita.exe mantém a versão interna 0.2.0.0. Confira o [SHA-256 do executável](camera/LEEME.md). O ponteiro pode aparecer por um instante ao mudar de visão.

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
