# Horários livres

Página para quem atende com hora marcada. Ela lê o Google Agenda e responde sozinha à pergunta que mais chega no WhatsApp: **qual horário você tem livre?**

O cliente escolhe o dia, toca no horário e o WhatsApp abre com o pedido já escrito. Quem confirma é sempre o profissional.

Tudo roda numa conta Google, sem VM, sem servidor e sem custo. Nasceu para uma body piercer que marca os clientes pelo WhatsApp e hoje está em uso, com a agenda dela.

**Quer usar no seu negócio?** Vá direto para o [passo a passo](#passo-a-passo-para-usar). Só quer ver funcionando? Rode a [demonstração](#ver-a-demonstração).

> Nome, telefone, endereço e horários deste repositório são inventados, inclusive nas imagens.

<img src="docs/fluxo.gif" width="800" alt="Fluxo animado: o Apps Script pergunta ao Google Agenda o que está livre, a página mostra, o cliente toca no horário, o WhatsApp abre com a mensagem, o profissional confirma e anota na agenda, e o horário passa a aparecer ocupado">

| No celular | No computador |
|---|---|
| <img src="docs/celular.png" width="260" alt="Página no celular, com o próximo horário livre, o calendário e os horários do dia"> | <img src="docs/computador.png" width="560" alt="Página no computador, com o calendário das próximas duas semanas"> |

## O que ela faz

- **Próximo horário livre** logo no começo, com um botão para pedir.
- **Calendário das próximas duas semanas.** Dia em verde tem vaga; dia com a argola está cheio.
- **Horários do dia**, livres e ocupados, separados em manhã e tarde.
- **Mensagem pronta no WhatsApp**, com o dia e a hora escolhidos.
- **Mapa e rota** até o endereço.

## Passo a passo para usar

Não precisa saber programar: é copiar, colar e clicar. Faça no computador.

**Você vai precisar de:**

- uma conta Google, com os atendimentos marcados no Google Agenda;
- um número de WhatsApp.

### 1. Crie o projeto e cole o código

1. Abra [script.new](https://script.new). Abre um editor de código vazio.
2. No arquivo `Código.gs`, apague tudo e cole o conteúdo de [`apps-script/Codigo.gs`](apps-script/Codigo.gs).
3. Ao lado de **Arquivos**, clique em **+ > HTML** e dê o nome `Pagina`, com P maiúsculo, sem acento e sem `.html`.
4. No arquivo novo, apague tudo e cole o conteúdo de [`apps-script/Pagina.html`](apps-script/Pagina.html).

<img src="docs/passo-arquivo-html.png" width="420" alt="Botão de mais ao lado de Arquivos, com a opção HTML marcada">

Para copiar um arquivo daqui, abra o arquivo e clique no ícone de copiar, no canto direito.

### 2. Ligue o Google Agenda

1. Na coluna da esquerda, ao lado de **Serviços**, clique em **+**.
2. Escolha **Google Calendar API** e clique em **Adicionar**.

<img src="docs/passo-servicos.png" width="320" alt="Botão de mais ao lado de Serviços">

### 3. Coloque os seus dados

No começo do `Código.gs`, troque o que está em `CONFIG`:

| Campo | O que colocar |
|---|---|
| `nome`, `profissao`, `frase` | O que aparece no alto da página |
| `endereco` | O endereço do mapa. Deixe `''` para esconder |
| `whatsapp` | 55, DDD e número, só com dígitos |
| `agendas` | O e-mail da conta Google que tem a agenda |
| `expediente` | A hora em que começa e termina, por dia da semana |
| `duracao_min` | Quanto dura cada atendimento |
| `fechado` | Feriados e folgas |

Salve com **Ctrl + S**.

### 4. Autorize e confira

1. No alto do editor, escolha a função `testar` e clique em **Executar**.
2. O Google pede autorização. Escolha a sua conta.
3. Pode aparecer o aviso de que o app não foi verificado, porque o script é seu e não passou pela análise do Google. Clique em **Avançado** e depois em **Acessar**.

**Deu certo se** o registro de execução mostra `Tudo certo` e a quantidade de horários livres.

### 5. Publique

1. Clique em **Implantar > Nova implantação**.
2. Na engrenagem, escolha **App da Web**.
3. Em **Executar como**, deixe **Eu**. Em **Quem pode acessar**, escolha **Qualquer pessoa**, para o cliente abrir sem entrar em conta nenhuma.
4. Clique em **Implantar** e copie o link do app da Web.

<img src="docs/passo-implantar.png" width="480" alt="Botão Implantar com a opção Nova implantação marcada">

<img src="docs/passo-web-app.png" width="640" alt="Janela Nova implantação: engrenagem, Executar como Eu, Quem pode acessar Qualquer pessoa e botão Implantar">

O link é longo. Um encurtador deixa ele melhor para mandar no WhatsApp ou pôr na bio do Instagram.

### Se algo não funcionar

| O que aconteceu | O que fazer |
|---|---|
| `Calendar is not defined` | Faltou ligar o Google Calendar API, no passo 2. |
| `Sem acesso à agenda` | Confira o e-mail em `agendas`. Se a agenda é de outra conta, ela precisa estar compartilhada com a conta que publica. |
| Um dia inteiro aparece livre, mas tem evento | Evento de dia inteiro só conta se estiver marcado como **Ocupado** no Google Agenda. |
| Mudei o código e a página continua igual | Em **Implantar > Gerenciar implantações**, clique no lápis, escolha **Nova versão** e implante. O link continua o mesmo. |

## Decisões que valem explicar

- **O código só pergunta se está livre ou ocupado.** Ele usa a consulta de disponibilidade do Google Agenda, então nome de cliente e título do compromisso nunca chegam à página.
- **A agenda pode ser de outra conta.** Basta a pessoa compartilhar com a opção de ver só livre ou ocupado, sem entregar senha nem detalhes.
- **Se a leitura falhar, nenhum horário aparece.** Mostrar tudo livre por engano seria pior. A página pede para chamar no WhatsApp.
- **O horário não fica reservado sozinho.** Duas pessoas podem pedir o mesmo. Por isso a página avisa que só vale depois da confirmação.

## Próximos passos

- **Catálogo de serviços no mesmo link:** o cliente vê o que é oferecido, escolhe o serviço e só então o horário.
- **Duração por serviço**, para o calendário respeitar o tempo de cada um.

## Ver a demonstração

Baixe este repositório em **Code > Download ZIP**, abra um terminal na pasta e rode, com o [Node.js](https://nodejs.org) instalado:

```bash
node demo/gerar.js
```

Isso inventa duas semanas de compromissos, passa pelo mesmo código da página de verdade e cria `demo/index.html`. É só abrir no navegador.

## Limites

- O Google mostra no alto da página um aviso de que ela foi criada por um usuário do Apps Script.
- O fuso é o de Brasília. Para outro, troque `FUSO`, a função `dia_` e as datas em `Pagina.html`.

O desenho do fluxo está em [`docs/fluxo.drawio`](docs/fluxo.drawio) e abre no [draw.io](https://app.diagrams.net).
