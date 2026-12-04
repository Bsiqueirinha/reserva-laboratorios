-- db/schema.sql
-- Esquema do banco de dados (camada de dados).
-- Define as tabelas, as relações e as restrições que protegem as regras
-- de negócio. É executado pelo script de seed antes de inserir os dados.

PRAGMA foreign_keys = ON; -- SQLite só respeita chave estrangeira se isto estiver ligado

-- Quem usa o sistema. O papel define o que cada pessoa pode fazer.
CREATE TABLE IF NOT EXISTS usuarios (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nome        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE, -- UNIQUE: dois cadastros não podem usar o mesmo e-mail
  senha_hash  TEXT NOT NULL,        -- nunca guardamos a senha real, só o hash do bcrypt
  papel       TEXT NOT NULL CHECK (papel IN ('aluno', 'tecnico'))
);

-- Os laboratórios que podem ser reservados.
CREATE TABLE IF NOT EXISTS salas (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nome        TEXT NOT NULL UNIQUE,
  capacidade  INTEGER NOT NULL CHECK (capacidade > 0)
);

-- Liga um usuário a uma sala em um dia e em um bloco de horário.
-- Blocos: 1 = 08h-10h, 2 = 10h-12h, 3 = 14h-16h, 4 = 16h-18h.
CREATE TABLE IF NOT EXISTS reservas (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id),
  sala_id     INTEGER NOT NULL REFERENCES salas(id),
  data        TEXT NOT NULL,        -- formato AAAA-MM-DD
  bloco       INTEGER NOT NULL CHECK (bloco BETWEEN 1 AND 4),

  -- REGRA PRINCIPAL: sala com reserva no horário recusa a segunda.
  -- Garantida no banco (e não só no código) para valer mesmo quando duas
  -- requisições chegam ao mesmo tempo: o banco processa uma de cada vez.
  UNIQUE (sala_id, data, bloco)
);