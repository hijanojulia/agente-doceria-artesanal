# Backend do Agente para Doceria Artesanal

Eu construí esta primeira versão do backend para tirar as regras do navegador e preparar o sistema para funcionar de verdade, sem expor chave, custo, margem ou receita para a cliente.

Nesta etapa, o backend ainda roda localmente e trabalha com dados simulados. Ele não está publicado, não grava pedido real, não chama IA externa e não está ligado ao Databricks. Eu deixei isso explícito no código e nas respostas da API para não fingir uma integração que ainda não existe.

## Arquitetura que eu escolhi

```text
Site no GitHub Pages
        |
        v
Cloudflare Worker (backend seguro)
        |
        +-- regras determinísticas de atendimento e pedido
        +-- área privada do Copiloto protegida por token
        +-- futura IA por Secret, com saída validada pelas regras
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

Retorna o estado do serviço, a versão e o modo simulado. Também informa que a IA ainda não está conectada e que ainda não há persistência real.

### `GET /catalogo`

Retorna somente produtos ativos, descrições públicas e preços de venda. Não retorna custo, margem, receita ou estoque.

### `POST /mensagem`

Recebe uma mensagem da cliente e interpreta por regras determinísticas.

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
- `OWNER_TOKEN` e, depois, `GEMINI_API_KEY` serão configurados como Secrets na Cloudflare por mim.
- A futura IA ficará atrás do backend. Ela poderá ajudar a interpretar linguagem natural, mas a saída estruturada dela será validada pelas regras antes de montar ou aceitar qualquer pedido.
- A área privada ainda é um contrato inicial. Login próprio da dona, sessões, permissões e persistência real entram antes de qualquer dado privado de verdade ser usado.

## Como eu testo localmente

Na pasta `backend`:

```bash
npm test
```

Os testes cobrem catálogo sem custo/margem, divisões completas do Kit 4, Kit 4 sem sabores, Kit café sem sabor, alergia chamando a dona, total calculado no servidor, pedido inválido, total divergente, resumo privado bloqueado sem token e CORS.

Para rodar o Worker localmente com Wrangler:

```bash
npx wrangler dev
```

Eu não publico esta versão ainda. Publicar o Worker é uma etapa separada, com conferência do ambiente e dos Secrets antes.

## O que ainda não está conectado

- IA conversacional: ainda não chama Gemini nem outro modelo.
- Persistência: pedidos ainda não são gravados em banco.
- Databricks: ainda não lê nem escreve nas tabelas do schema `workspace.moria_agente`.
- Front end: o site publicado ainda não chama este backend.
- Login da dona: por enquanto existe só o contrato protegido por token.
- WhatsApp, pagamento e pedidos reais: fora desta etapa.

## Próximos passos

1. Publicar o Worker `agente-doceria-api` na Cloudflare.
2. Configurar `OWNER_TOKEN` como Secret.
3. Ligar o front end aos endpoints públicos e testar o fluxo completo.
4. Definir persistência real dos pedidos e aprovações.
5. Ligar os dados simulados do Databricks por uma ponte segura e testar contra as regras.
6. Configurar `GEMINI_API_KEY` como Secret e conectar a IA com saída estruturada validada pelas regras.
7. Criar login próprio do Copiloto antes de usar qualquer dado privado real.
