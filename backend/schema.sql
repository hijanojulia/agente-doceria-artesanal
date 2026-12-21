CREATE TABLE IF NOT EXISTS pedidos (
  pedido_id TEXT PRIMARY KEY,
  cliente_nome TEXT NOT NULL,
  cliente_contato TEXT NOT NULL,
  data_fornada TEXT,
  tipo_entrega TEXT,
  endereco_entrega TEXT,
  observacoes TEXT,
  status TEXT NOT NULL,
  total REAL NOT NULL,
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS itens_pedido (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id TEXT NOT NULL,
  produto_id TEXT NOT NULL,
  nome TEXT NOT NULL,
  quantidade INTEGER NOT NULL,
  preco_unitario REAL NOT NULL,
  subtotal REAL NOT NULL,
  qtd_intenso INTEGER,
  qtd_castanhas INTEGER,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(pedido_id)
);
CREATE INDEX IF NOT EXISTS idx_pedidos_status_criado ON pedidos(status, criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_itens_pedido ON itens_pedido(pedido_id);
