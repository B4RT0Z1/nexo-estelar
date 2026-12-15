# Nexo Estelar

[Español latino](README.md) · [Discord da comunidade](https://discord.gg/MxvPc3C4P) · [Compilação](DESARROLLO.md)

Ferramentas gratuitas para *Star Wars: The Old Republic* na Steam para Windows x64.

> **Nexo Estelar 0.2.1** · O tradutor em beta inclui 41 textos de menu por idioma, em português brasileiro e espanhol latino-americano. O restante do jogo continua em inglês. As vozes são preservadas. Se já usa outra tradução, mantenha a instalação atual.

## Instalação

Escolha uma das três opções da [versão 0.2.1](https://github.com/B4RT0Z1/nexo-estelar/releases/tag/v0.2.1). O ZIP do código-fonte precisa ser compilado.

| Edição | Arquivo | Como abrir |
| --- | --- | --- |
| Tradutor e câmera opcional | [Nexo-Estelar-0.2.1-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Nexo-Estelar-0.2.1-Windows.exe) | Execute o instalador e abra o Nexo Estelar. |
| Só o tradutor | [Nexo-Traductor-0.2.1-Windows.exe](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Nexo-Traductor-0.2.1-Windows.exe) | Instale e abra o Nexo Traductor. |
| Só a câmera | [Orbita-0.2.1-Windows.zip](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Orbita-0.2.1-Windows.zip) | Extraia tudo e abra `Orbita.exe`. |

Esta versão está sem assinatura do Windows. Mantenha o antivírus ativo. Se houver uma detecção, não execute o arquivo nem crie exceções. Informe o alerta no suporte. Confira a origem e o [SHA-256](SHA256SUMS.txt). As ferramentas são independentes. Consulte o [contrato do SWTOR](https://www.swtor.com/legalnotices/euala/) antes de modificar arquivos ou usar controles externos.

## Como usar o tradutor

1. Comece com o SWTOR original em inglês da Steam, versão 27318942. Aguarde o fim dos downloads e feche o jogo, o inicializador e outros tradutores.
2. Troque o idioma do aplicativo no canto superior direito. Abra **Tradutor**. Se necessário, clique em **Escolher pasta** e selecione `steamapps\common\Star Wars - The Old Republic`.
3. Quando aparecer **Original da Steam**, selecione **Português** ou **Español**. Clique em **Aplicar idioma** e confirme. O aplicativo cria uma cópia do original. Espere a conclusão e inicie o jogo pela Steam.
4. Para desfazer, feche o jogo e selecione **Restaurar inglês** na mesma edição. Faça isso antes de desinstalar, trocar de edição ou atualizar o jogo, sempre que possível.

Se a versão mudou, aguarde uma edição compatível. Arquivos desconhecidos são preservados. Se aparecerem códigos `loc:`, saia e restaure o inglês. Depois de uma atualização, evite copiar arquivos antigos. A verificação de integridade da Steam pode substituir modificações locais. Os pacotes do tradutor são locais. As atualizações assinadas ainda precisam ser ativadas.

## Como usar a Órbita

[Baixe o perfil de 24 teclas e duas barras](https://github.com/B4RT0Z1/nexo-estelar/releases/download/v0.2.1/Orbita-Controles-0.2.1.zip) e siga o [guia de configuração](controles/README.md). O layout é opcional. Salve seus perfis atuais antes de aplicar os novos.

O pacote 0.2.1 inclui a câmera escolhida nos testes em jogo. Para preservar o arquivo exato, Orbita.exe mantém a versão interna 0.2.0.0. Confira o [SHA-256 do executável](camera/LEEME.md). O ponteiro pode aparecer por um instante ao mudar de visão.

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

Entre no [Discord](https://discord.gg/MxvPc3C4P) para encontrar grupos, divulgar sua guilda ou revisar traduções. Ao relatar problemas, informe versão, idioma e como reproduzir o erro. Oculte dados pessoais.

O apoio é opcional e todas as funções são gratuitas. Use o [PayPal](https://www.paypal.com/ncp/payment/6977C7YCHLBHS) ou, na Argentina, o alias **`bartoz.astropay`** para transferências em pesos. Pix ainda está pendente. Confira o destinatário antes de confirmar.

Código próprio sob [GNU GPL versão 3](LICENSE) (GPL-3.0-only). Dependências e conteúdo do jogo mantêm suas próprias licenças.
