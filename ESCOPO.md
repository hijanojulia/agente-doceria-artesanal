# Escopo do Agente para Doceria Artesanal

## Problema de negócio

Uma doceria artesanal por encomenda costuma vender pelo WhatsApp, controlar pedidos em conversas soltas, calcular produção de cabeça, comprar ingredientes sem enxergar o estoque completo e descobrir a margem só depois que o dinheiro já saiu.

O produto organiza esse ciclo inteiro: conversa, pedido, aprovação, produção, estoque, compras, entrega, clientes, faturamento, margem e oportunidades de lucro.

Todos os dados da demonstração pública são simulados.

## Duas frentes, uma base

O produto tem duas frentes ligadas pela mesma base de dados:

1. **Agente de atendimento:** conversa com clientes, entende pedidos em linguagem natural, aplica regras de negócio, pede o que falta, calcula pelo catálogo e leva para a dona apenas o que merece atenção ou aprovação.
2. **Copiloto da dona:** ajuda a dona a entender o negócio, enxergar problemas, acompanhar faturamento, margem e lucro, e receber indicações de oportunidade com evidência e impacto estimado.

A inteligência artificial interpreta linguagem e ajuda a explicar. As regras de negócio e os cálculos determinísticos decidem preço, total, capacidade, estoque, margem e limites de atuação.

## Diferencial competitivo

Sistemas genéricos de restaurante e delivery já atendem WhatsApp, montam pedido, cobram Pix, imprimem comanda e mostram relatórios. Competir por quantidade de funcionalidades seria perder para produtos maduros e baratos.

O diferencial deste produto é ser feito para **doceria artesanal por encomenda**, onde o problema não é só vender: é decidir quanto produzir, com quais ingredientes, em qual forma ou lote, para qual região e com qual margem.

Diferenciais centrais:

- Produção por fornada e encomenda, não apenas pedido imediato de delivery.
- Receita privada ligada a custo, rendimento, perda, tempo e margem.
- Escolha de forma, lote ou tamanho de produção para reduzir sobra.
- Capacidade real da dona e da cozinha antes de aceitar mais pedidos.
- Lista de compras calculada pela produção aprovada e pelo estoque.
- Margem depois de ingredientes, embalagem, tempo e entrega.
- Oportunidades de lucro com evidência, impacto estimado e ação sugerida.
- Fotos reais do produto e aprovação humana em alergia, restrição alimentar e exceção.
- Campanhas sazonais e janelas de encomenda para datas como Páscoa, Dia das Mães e Natal.

Posicionamento: **não é só um atendente de WhatsApp. É o agente que ajuda a doceria a vender, produzir e lucrar sem desperdiçar.**

## Pessoas atendidas

- Cliente final que encomenda pelo WhatsApp ou pela página da doceria.
- Dona ou dono que aprova pedidos e decide produção, preço e entrega.
- Equipe de produção que precisa saber o que fazer em cada fornada.
- Entregador ou responsável pela rota.

## Módulos do produto

### 1. Implantação guiada da doceria

- Cadastro da empresa, cidade, horários, dias de produção e prazos de encomenda.
- Regras de retirada, entrega, pagamento e aprovação.
- Importação inicial de produtos, ingredientes e clientes por planilha.
- Checklist de prontidão antes de ativar o agente.

### 2. Catálogo de produtos

- Cadastro e edição de produtos sem mexer em código.
- Nome, descrição, foto real, preço, categoria e disponibilidade.
- Variações e escolhas, como sabores de um kit.
- Quantidade mínima, antecedência, dias de fornada e limite por produção.
- Informações de alergênicos aprovadas pela dona.
- Histórico de preço para não alterar pedidos antigos.

### 3. Ingredientes e fornecedores

- Cadastro de ingrediente, unidade de uso e unidade de compra.
- Conversão automática, por exemplo pacote de 500 g para uso em gramas.
- Tamanho do pacote, preço atual, fornecedor e data da última compra.
- Estoque atual, estoque mínimo, validade e alerta de reposição.
- Histórico de custo para enxergar aumento de insumo.

### 4. Receitas e ficha técnica privada

- Receita vinculada ao produto, com rendimento e unidade produzida.
- Quantidade de cada ingrediente, embalagem e etiqueta.
- Perda esperada, tempo de preparo, forno, resfriamento e finalização.
- Versões da receita, sem apagar o custo de produções anteriores.
- Simulação de custo, margem e preço sugerido antes de publicar um produto.
- Receita, custo e margem visíveis somente para pessoas autorizadas.

### 5. Agente de atendimento no WhatsApp

- Integração pela plataforma oficial do WhatsApp Business.
- Identificação da cliente pelo telefone, com consentimento e opção de sair.
- Entendimento de pedidos em linguagem natural.
- Perguntas apenas do que falta: sabor, data, retirada ou entrega e endereço quando necessário.
- Cálculo de total por código a partir do catálogo vigente.
- Pedido salvo como aguardando aprovação, nunca confirmado sozinho.
- Chamada humana para alergia, reclamação, negociação fora da regra e dúvida sensível.
- Registro estruturado da conversa para análise, sem transformar conversa solta em verdade sem validação.

### 6. Clientes e relacionamento

- Cadastro criado ou atualizado a partir do atendimento autorizado.
- Histórico de pedidos, produtos favoritos, ticket médio e última compra.
- Segmentos por recompra, frequência, valor, região e canal.
- Clientes em risco de não voltar e oportunidades de reativação com consentimento.
- Preferências declaradas pela cliente, separadas de inferências.
- Exportação e exclusão de dados para atender à LGPD.

### 7. Pedidos e aprovação

- Fila de pedidos aguardando aprovação.
- Resumo claro de itens, sabores, data, entrega, total e observações.
- Aprovar, recusar ou pedir ajuste.
- Estados do pedido: aguardando aprovação, aprovado, em produção, pronto, saiu para entrega, entregue, recusado e cancelado.
- Auditoria de quem alterou cada estado.

### 8. Produção e capacidade

- Demanda aprovada por fornada, produto e sabor.
- Conversão de kits e combos em unidades que precisam ser produzidas.
- Escolha de formas, lotes ou tamanhos de produção para reduzir sobra.
- Tempo estimado de preparo, forno, resfriamento, corte e embalagem.
- Alerta quando a demanda passa da capacidade ou quando a sobra planejada fica alta.
- Lista de produção imprimível para a cozinha.

### 9. Estoque, compras e custo

- Necessidade de ingredientes calculada pela produção aprovada.
- Desconto do estoque existente antes de sugerir compra.
- Lista de compras em pacotes inteiros, com custo estimado.
- Registro de compra, consumo, perda e ajuste manual.
- Alerta de estoque mínimo e validade.
- Diferença entre valor comprado, custo consumido e estoque final.

### 10. Entrega e operação regional

- Áreas atendidas, bairros, cidades, taxa e pedido mínimo por região.
- Capacidade de entrega por fornada e janela de horário.
- Agrupamento de pedidos próximos para formar rotas.
- Distância, tempo e custo estimado por entrega.
- Margem depois da entrega por pedido, bairro e cidade.
- Mapa de demanda para decidir onde vale expandir, cobrar taxa maior ou exigir pedido mínimo.

### 11. Dashboard financeiro e comercial

- Histórico de faturamento, pedidos, ticket médio e recompra.
- Custo de ingredientes, embalagem, tempo de produção e entrega.
- Resultado operacional e margem por mês, fornada, produto, canal e região.
- Produtos que mais vendem, produtos que mais lucram e produtos que ocupam capacidade sem retorno.
- Sobra, perda e custo da sobra.
- Comparação entre períodos e previsão simples da próxima fornada.

### 12. Oportunidades de lucro

O agente não entrega só gráfico. Ele aponta oportunidades com evidência, impacto estimado e esforço:

- Reduzir sobra ajustando forma, lote ou limite de encomenda.
- Proteger margem quando um ingrediente sobe.
- Reajustar preço de produto com margem abaixo da meta.
- Criar combo com produto de boa margem e baixa saída.
- Reativar clientes que compravam com frequência e pararam.
- Exigir pedido mínimo ou taxa maior em região que destrói a margem.
- Abrir nova fornada quando a demanda aprovada passa da capacidade com recorrência.
- Antecipar compra quando o preço do insumo e o estoque justificam.

Cada recomendação precisa mostrar o dado que a sustenta e deixar a decisão final com a dona.

## Inteligência analítica do copiloto

O dashboard final não é uma coleção de gráficos. Ele fecha o mês, explica o que aconteceu, mostra o que foi ganho e perdido e transforma a análise em plano de ação para o próximo período.

### Metas e caminho para bater a meta

- Meta de faturamento, resultado e margem definida pela dona.
- Quanto falta vender em reais, pedidos e unidades.
- Mix sugerido de produtos para bater faturamento e margem ao mesmo tempo.
- Quantidade necessária por fornada, semana e dia forte.
- Teste de viabilidade: capacidade de produção, horas disponíveis, estoque e região de entrega.
- Cenários: manter preço, reajustar, criar combo, abrir fornada extra ou reduzir sobra.
- Alerta quando a meta exige volume que a operação não aguenta.

### Precificação completa

- Custo de ingredientes, embalagem, perda, tempo, entrega, taxas e impostos quando cadastrados.
- Margem desejada, lucro por unidade e preço mínimo saudável.
- Preço de mercado de produtos comparáveis, com fonte e data da coleta.
- Posicionamento: abaixo, dentro ou acima da faixa de mercado.
- Simulação de reajuste e impacto provável em margem, volume e faturamento.
- Alerta quando custo sobe e o preço atual deixa de proteger a margem.
- Preço por canal quando a venda muda de custo, como retirada, entrega própria e marketplace.

### Dias, horários e sazonalidade

- Vendas, margem e sobra por dia da semana, fornada e horário do pedido.
- Antecedência média da encomenda e momento em que a capacidade lota.
- Comparação entre terça e sexta, semanas do mês e datas sazonais.
- Previsão de demanda da próxima fornada com faixa de incerteza.
- Recomendação de corte de encomenda, limite por sabor e campanha no dia fraco.

### Caçador de fornecedores e compras inteligentes

- Busca de ingredientes e embalagens em lojas de confeitaria, atacadistas, marketplaces e fornecedores cadastrados pela dona.
- Comparação por custo total entregue: produto, frete, quantidade mínima, prazo, validade e custo por unidade usada na receita.
- Indicação explicada, por exemplo caixa personalizada mais barata em uma loja de embalagens, com economia estimada por unidade, por fornada e por mês.
- Cruzamento com estoque atual, consumo previsto e validade para não comprar barato e estragar.
- Alerta de promoção relevante somente quando o item será usado antes de vencer e o caixa permite.
- Histórico de preço do insumo e melhor momento de compra.
- Link, fonte, data e horário da coleta em toda indicação; preço antigo não é apresentado como atual.
- A dona aprova a compra. O agente não compra sozinho.

### Fechamento histórico: o que ganhou e o que perdeu

- Ponte de resultado do mês: faturamento, custos, sobra, perda, entrega, descontos e resultado final.
- Comparação com mês anterior e com a meta.
- Contribuição de cada produto para faturamento, margem e ocupação de capacidade.
- Ganhos por recompra, ticket, mix, preço e região.
- Perdas por sobra, ingrediente vencido, desconto, entrega cara, cancelamento e capacidade ociosa.
- Clientes que mais compraram, clientes mais lucrativas, clientes novas, clientes em risco e clientes perdidas.
- Região que mais vende e região que mais lucra depois da entrega.
- Produto estrela, produto armadilha e produto para testar, ajustar ou tirar do cardápio.

### Plano de ação do próximo mês

- Lista priorizada por impacto estimado, esforço e risco.
- Meta traduzida em pedidos, unidades, mix e ações semanais.
- Campanhas para dia fraco, reativação de clientes e datas sazonais.
- Compras planejadas por estoque, validade e oportunidade de fornecedor.
- Ajustes de preço, combo, taxa de entrega e pedido mínimo.
- Responsável, prazo e indicador para saber se a ação funcionou.
- Revisão automática no fechamento seguinte: o que foi feito, o que deu resultado e o que deve parar.

### Ideias fora da caixa

- Simulador de fornada: mudar forma, sabor, preço e limite de pedidos e ver margem, sobra e horas antes de produzir.
- Radar de margem: avisar quando um produto sai da faixa saudável por custo, desconto ou entrega.
- Cliente invisível: encontrar quem conversa, pede preço e não fecha, separando preço, prazo, região e falta de resposta.
- Estoque que vira dinheiro: transformar ingrediente parado em combo ou edição limitada antes do vencimento.
- Rota que paga a fornada: agrupar entregas por região e mostrar quais pedidos só valem juntos.
- Preço com história: comparar preço, foto, descrição e conversão para indicar se o problema é valor percebido, não desconto.
- Capacidade com nome e sobrenome: mostrar quanto lucro cada hora da dona gerou e quais tarefas consomem tempo sem retorno.
- Termômetro de recompra: prever quem deve voltar, quem está esfriando e qual produto oferecer a cada grupo.

## Base de dados

### Operação

- empresas e usuários com permissões
- produtos, variações e histórico de preços
- ingredientes, fornecedores e histórico de custos
- receitas, itens da receita e versões
- clientes, consentimentos e endereços
- conversas, mensagens e intenções identificadas
- pedidos, itens do pedido e estados
- produções, lotes e sobras
- movimentações de estoque e compras
- entregas, rotas e custos de entrega

### Análise

- fato_pedidos
- fato_itens_pedido
- fato_producao
- fato_estoque
- fato_entregas
- fato_resultado
- dim_data
- dim_cliente
- dim_produto
- dim_ingrediente
- dim_regiao
- dim_canal

A operação guarda o estado atual. A base analítica organiza o histórico para dashboard, previsão e oportunidades.

## Segurança e privacidade

- Cada doceria enxerga somente os próprios dados.
- Receita, custo e margem ficam restritos por permissão.
- Chaves de IA e WhatsApp ficam no backend, nunca no navegador.
- Consentimento, finalidade e retenção de dados de clientes seguem a LGPD.
- A IA recebe apenas os dados necessários para a tarefa.
- Preço, total, estoque, prazo e margem são calculados por código e validados antes de qualquer resposta.

## Fases

### Demonstração pública

Dados simulados, áreas da cliente e da dona, regras do agente, produção, compras, estoque, dashboard e oportunidades.

### Piloto com uma doceria

Cadastro real de produtos, ingredientes e receitas, WhatsApp oficial, aprovação da dona, produção e relatório semanal.

### Produto comercial

Múltiplas docerias isoladas, planos, suporte, integrações de pagamento, importação de dados, permissões por equipe e monitoramento de qualidade do agente.
