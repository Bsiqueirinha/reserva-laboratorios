// db/seed.js
// Script de seed (camada de dados): cria o banco a partir do schema.sql
// e insere dados de demonstração. Rodar com: npm run seed
// Pode ser executado várias vezes: apaga os dados antigos antes de inserir.

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');

const caminhoBanco = process.env.DB_PATH || './db/reservas.db';
const db = new Database(caminhoBanco);

// 1. Cria as tabelas a partir do schema.sql
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

// 2. Limpa os dados antigos (ordem importa: reservas dependem de usuarios e salas)
db.exec('DELETE FROM reservas; DELETE FROM salas; DELETE FROM usuarios;');
db.exec("DELETE FROM sqlite_sequence WHERE name IN ('reservas', 'salas', 'usuarios');");

// 3. Usuários de teste. Senha em hash com bcrypt: nunca gravamos a senha real.
// Parametrizado (?): nunca montamos SQL concatenando valores.
const inserirUsuario = db.prepare(
  'INSERT INTO usuarios (nome, email, senha_hash, papel) VALUES (?, ?, ?, ?)'
);
const usuarios = [
  ['Ana Aluna', 'aluno@teste.com', 'aluno123', 'aluno'],
  ['Carlos Técnico', 'tecnico@teste.com', 'tecnico123', 'tecnico'],
];
for (const [nome, email, senha, papel] of usuarios) {
  inserirUsuario.run(nome, email, bcrypt.hashSync(senha, 10), papel);
}

// 4. Salas de demonstração
const inserirSala = db.prepare('INSERT INTO salas (nome, capacidade) VALUES (?, ?)');
inserirSala.run('Lab de Informática 1', 30);
inserirSala.run('Lab de Química', 20);
inserirSala.run('Lab de Física', 25);

// 5. Uma reserva de exemplo (Ana, sala 1, bloco 2)
db.prepare(
  'INSERT INTO reservas (usuario_id, sala_id, data, bloco) VALUES (?, ?, ?, ?)'
).run(1, 1, '2026-12-10', 2);

console.log('Seed concluído.');
console.log('Usuários de teste: aluno@teste.com / aluno123 e tecnico@teste.com / tecnico123');
db.close();