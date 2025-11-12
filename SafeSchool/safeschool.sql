DROP DATABASE IF EXISTS safeschool;
CREATE DATABASE safeschool;
USE safeschool;


CREATE TABLE IF NOT EXISTS turma (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ano VARCHAR(100) NOT NULL,
    turno VARCHAR(100) NOT NULL,
    UNIQUE KEY (ano, turno)
);

CREATE TABLE IF NOT EXISTS usuario (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,  
    tipo ENUM('adm', 'aluno') NOT NULL,
    id_turma INT, 
    FOREIGN KEY (id_turma) REFERENCES turma(id) ON DELETE SET NULL
);


CREATE TABLE IF NOT EXISTS ficha_aluno (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE, 
    bloco VARCHAR(255),
    alergia VARCHAR(255),
    remedio VARCHAR(255),
    cronica VARCHAR(255),
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE
);

INSERT INTO usuario (nome, email, senha, tipo)
VALUES ('Escola ADM', 'adm@escola.com', 'admin123', 'adm');


INSERT INTO turma (ano, turno) VALUES ('9º Ano', 'Manhã');
INSERT INTO turma (ano, turno) VALUES ('8º Ano', 'Tarde');