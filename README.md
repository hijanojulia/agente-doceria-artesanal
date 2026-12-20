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
- Front end em HTML, CSS e JavaScript com um retrato de dados simulados.
- Área da cliente separada da área da dona.
- Próximo passo: conectar uma IA por backend seguro para interpretar conversas mais livres, mantendo preços, cálculos e permissões nas regras e ferramentas.

## Resultado da simulação de janeiro de 2027

- 108 pedidos aprovados simulados.
- R$ 4.390 de faturamento simulado.
- R$ 2.834,29 de resultado operacional simulado.
- 328 brownies produzidos e 90 de sobra na simulação.
- A sobra representou 27,44% da produção simulada e custou R$ 237,15.

A principal lição foi que a IA não substitui a operação bem desenhada. Ela precisa de dados confiáveis, ferramentas de cálculo e limites claros para ajudar sem inventar.
