# Backend do Agente para Doceria Artesanal

Eu construí esta primeira versão do backend para tirar as regras do navegador e preparar o sistema para funcionar de verdade, sem expor chave, custo, margem ou receita para a cliente.

O backend está publicado como Cloudflare Worker em https://agente-doceria-api.hijanojulia701.workers.dev/ e trabalha com dados simulados. Ele ainda não grava pedido real nem está ligado ao Databricks. O Gemini entra somente quando eu configuro `GEMINI_API_KEY` como Secret; sem a chave, ou se a IA falhar, as regras determinísticas continuam atendendo.

## Arquitetura que eu escolhi

```text
Site no GitHub Pages
        |
        v
Cloudflare Worker (backend seguro)
        |
        +-- regras determinísticas de atendimento e pedido
        +-- área privada do Copiloto protegida por token
        +-- Gemini por Secret, com saída validada pelas regras
        +-- futura persistência e ligação com os dados do Databricks
```

Eu escolhi Cloudflare Workers porque consigo começar no plano gratuito, manter segredos fora do front end e separar o que a cliente pode ver do que só a dona pode ver. A fundação de dados e regras que eu construí no Databricks Free Edition, no schema `workspace.moria_agente`, continua sendo a referência do estudo. A ligação segura com ela entra em uma etapa posterior, sem colocar chave no navegador.

## Regras que o backend protege

- Todo pedido nasce como `aguardando_aprovacao`.
- Só a dona aprova ou recusa. O agente não confirma pedido sozinho.
- Preço e total são calculados no servidor a partir do catálogo.
- No Kit 4, a cliente escolhe a divisão dos sabores.
- No Kit café, a cliente também escolhe o sabor do brownie.
- Alergia ou restrição alimentar chama a dona.
- Custo, margem, receita, estoque e ficha técnica nunca vão para a área da cliente.
- Mensagem desconhecida pede esclarecimento. O backend não inventa produto, preço, prazo, estoque, entrega ou pagamento.

Preços públicos atuais:

- Brownie Intenso: R$ 15
- Brownie com Castanhas: R$ 18
- Geleia caseira sem açúcar 150 ml: R$ 28
- Degustação 1+1: R$ 29
- Kit café: R$ 39
- Kit 4 brownies: R$ 59

## Endpoints

### `GET /health`

Retorna o estado do serviço, a versão, o modo simulado, se a chave do Gemini está configurada e que ainda não há persistência real.

### `GET /catalogo`

Retorna somente produtos ativos, descrições públicas e preços de venda. Não retorna custo, margem, receita ou estoque.

### `POST /mensagem`

Recebe uma mensagem da cliente. Com `GEMINI_API_KEY` configurada, o Gemini interpreta a linguagem e devolve uma sugestão estruturada; o backend valida produto, sabores e quantidade e calcula preço e total pelo catálogo. Sem chave ou em falha da IA, usa as regras determinísticas como reserva. Alergia é barrada pelas regras antes da IA.

Exemplo:

```json
{
  "mensagem": "Oi, quero 1 kit 4 com 3 intenso e 1 castanhas para sexta"
}
```

Se a divisão de sabores faltar, o backend pergunta. Se houver alergia ou restrição, ele retorna `escalar_dona`. Se o pedido estiver completo, retorna itens, total calculado pelo catálogo e status `aguardando_aprovacao`.

### `POST /pedidos`

Recebe um pedido estruturado, valida cliente, produto, quantidade e sabores no servidor e recalcula o total. Se o navegador enviar um total divergente, o pedido é rejeitado.

Exemplo:

```json
{
  "cliente": {
    "nome": "Cliente Simulada",
    "contato": "simulada-001"
  },
  "itens": [
    {
      "produto_id": "KIT_4_BROWNIES",
      "quantidade": 1,
      "qtd_intenso": 3,
      "qtd_castanhas": 1
    }
  ]
}
```

Nesta versão local, a resposta é um pedido simulado aguardando aprovação. Ele ainda não é gravado em banco de dados.

### `GET /copiloto/resumo`

Contrato inicial da área privada da dona. Exige:

```text
Authorization: Bearer <token configurado como Secret>
```

Se `OWNER_TOKEN` não estiver configurado, retorna `503`. Se o token estiver ausente ou errado, retorna `401`. O token nunca é devolvido na resposta.

O resumo atual usa os dados simulados de janeiro de 2027: 108 pedidos aprovados, faturamento de R$ 4.390, resultado operacional de R$ 2.834,29, margem de 64,6%, ticket médio de R$ 40,65 e sobra de 90 brownies custando R$ 237,15. Não são vendas reais.

## Segurança

- CORS restrito ao meu GitHub Pages e a `localhost`/`127.0.0.1` para teste local.
- Nenhuma chave real está no código, neste README ou no `wrangler.toml`.
- `OWNER_TOKEN` já foi configurado por mim como Secret. `GEMINI_API_KEY` também será configurada por mim como Secret, nunca pelo chat, código ou repositório.
- A IA fica atrás do backend. Ela ajuda a interpretar linguagem natural, mas a saída estruturada dela é validada pelas regras antes de montar ou aceitar qualquer pedido.
- A área privada ainda é um contrato inicial. Login próprio da dona, sessões, permissões e persistência real entram antes de qualquer dado privado de verdade ser usado.

## Como eu testo localmente

Na pasta `backend`:

```bash
npm test
```

Os testes cobrem catálogo sem custo/margem, divisões completas do Kit 4, Kit 4 sem sabores, Kit café sem sabor, alergia chamando a dona, total calculado no servidor, pedido inválido, total divergente, resumo privado bloqueado sem token, CORS, interpretação do Gemini com total validado pelas regras e reserva por regras quando a IA falha.

Para rodar o Worker localmente com Wrangler:

```bash
npx wrangler dev
```

A versão publicada usa o arquivo `worker-bundle.js` no editor da Cloudflare. Atualizações precisam manter código, GitHub e Worker sincronizados.

## O que ainda não está conectado

- IA conversacional: código do Gemini pronto; depende de eu configurar `GEMINI_API_KEY` como Secret para ativar.
- Persistência: pedidos ainda não são gravados em banco.
- Databricks: ainda não lê nem escreve nas tabelas do schema `workspace.moria_agente`.
- Front end: a área da cliente já chama catálogo e mensagem; o Copiloto demonstrativo continua simulado e o resumo privado exige meu token.
- Login da dona: por enquanto existe só o contrato protegido por token.
- WhatsApp, pagamento e pedidos reais: fora desta etapa.

## Próximos passos

1. Configurar `GEMINI_API_KEY` como Secret e testar mensagens livres contra as regras.
2. Definir persistência real dos pedidos e aprovações.
3. Ligar os dados simulados do Databricks por uma ponte segura e testar contra as regras.
4. Criar login próprio do Copiloto antes de usar qualquer dado privado real.
