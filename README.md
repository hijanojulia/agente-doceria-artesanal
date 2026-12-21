# Agente para Doceria Artesanal

Eu construí este estudo para aprender a criar agentes para empresas começando por um problema que eu conheço de perto: encomendas e operação de uma doceria artesanal.

Antes de conectar uma IA conversando, eu organizei a fundação no Databricks com Python: cardápio, pedidos, escolha de sabores, aprovação da dona, formas de produção, ficha técnica simulada, estoque, lista de compras, precificação, relatório mensal e alertas.

Todos os pedidos, ingredientes, custos, estoques, tempos e resultados deste projeto são simulados. Eles não representam vendas reais nem expõem receita ou custos reais.

## O que o agente faz

- Entende pedidos simples em texto livre por regras.
- Pergunta os sabores quando o Kit 4 ou o Kit café vem incompleto.
- Calcula o total a partir do cardápio, sem inventar preço.
- Salva o pedido como aguardando aprovação.
- Chama a dona em caso de alergia ou dúvida sensível.
- Mostra pedidos pendentes para aprovar ou recusar.
- Planeja produção com tamanhos de forma diferentes por sabor.
- Gera lista de compras descontando o estoque simulado.
- Alerta insumos abaixo do estoque mínimo.
- Calcula precificação por custo e margem simulados.
- Resume faturamento, custo consumido, tempo, sobra e resultado mensal simulados.

## O que ele nunca faz sozinho

- Confirmar um pedido sem aprovação da dona.
- Inventar preço, estoque, prazo, taxa de entrega ou forma de pagamento.
- Responder sobre alergia sem chamar uma pessoa.
- Mostrar receita, custo ou margem para a cliente.

## Arquitetura do estudo

- Databricks Free Edition e Python para tabelas, regras, cálculos e testes.
- Front end em HTML, CSS e JavaScript publicado no GitHub Pages.
- Backend seguro em Cloudflare Worker: https://agente-doceria-api.hijanojulia701.workers.dev/
- A área da cliente consulta o catálogo e envia mensagens para o backend. Se ele estiver indisponível, usa uma resposta local de reserva.
- O backend recalcula itens e total pelo catálogo, pergunta sabores que faltam, chama a dona em alergia ou restrição e mantém o pedido aguardando aprovação.
- A rota privada do Copiloto exige o token da dona configurado como Secret; sem token ou com token errado, o backend bloqueia o acesso. Na Visão geral, a dona pode colar o token para consultar o resumo protegido; ele fica somente na sessão da aba e nunca entra no código do site. A demonstração pública em `#/demo` não pede login nem usa senha compartilhada: ela mostra somente dados simulados e mantém a área privada separada.
- Pedidos enviados pela Área da cliente são gravados no Cloudflare D1 e aparecem para a dona aprovar ou recusar. Ainda não há sincronização ao vivo com o Databricks. O Gemini já está conectado pelo backend, com a chave guardada como Secret; se a IA falhar, as regras determinísticas continuam atendendo.
- O Gemini interpreta a linguagem somente pelo backend, com a chave guardada como Secret, mantendo preços, cálculos e permissões nas regras e ferramentas.

## Resultado da simulação de janeiro de 2027

- 108 pedidos aprovados simulados.
- R$ 4.390 de faturamento simulado.
- R$ 2.834,29 de resultado operacional simulado.
- 328 brownies produzidos e 90 de sobra na simulação.
- A sobra representou 27,44% da produção simulada e custou R$ 237,15.

A principal lição foi que a IA não substitui a operação bem desenhada. Ela precisa de dados confiáveis, ferramentas de cálculo e limites claros para ajudar sem inventar.
