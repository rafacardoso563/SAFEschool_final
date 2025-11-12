const express = require('express');
const cors = require('cors');
const connection = require('./dbd_config'); 

const porta = 3500;
const app = express();

app.use(cors());
app.use(express.json());

app.listen(porta, () => console.log(`Servidor rodando na porta ${porta}`));

app.post('/logar', (request, response) => {
    const { email, senha } = request.body;
    const query = "SELECT * FROM usuario WHERE email = ? AND senha = ?";

    connection.query(query, [email, senha], (err, results) => {
        if (err) {
            console.error("!!! ERRO NO /logar:", err);
            return response.status(500).json({ success: false, message: "Erro no servidor", error: err });
        }
        if (results.length === 0) {
            return response.status(401).json({ success: false, message: "Email ou senha inválidos" });
        }
        const usuario = results[0];
        response.status(200).json({
            success: true,
            message: "Login bem-sucedido",
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });
    });
});

app.get('/adm/turmas', (request, response) => {
    const query = "SELECT * FROM turma ORDER BY ano, turno";
    connection.query(query, (err, results) => {
        if (err) {
            console.error("!!! ERRO NO GET /adm/turmas:", err);
            return response.status(500).json({ success: false, message: "Erro ao buscar turmas", error: err });
        }
        response.status(200).json({ success: true, data: results });
    });
});

app.post('/adm/turmas', (request, response) => {
    const { ano, turno } = request.body;
    if (!ano || !turno) {
        return response.status(400).json({ success: false, message: "Ano e Turno são obrigatórios." });
    }

    const query = "INSERT INTO turma (ano, turno) VALUES (?, ?)";
    connection.query(query, [ano, turno], (err, results) => {
        if (err) {
            console.error("!!! ERRO NO POST /adm/turmas:", err);
            if (err.code === 'ER_DUP_ENTRY') {
                return response.status(409).json({ success: false, message: "Essa turma já existe." });
            }
            return response.status(500).json({ success: false, message: "Erro ao criar turma", error: err });
        }
        response.status(201).json({ success: true, message: "Turma cadastrada!", data: { id: results.insertId } });
    });
});

app.post('/adm/alunos', (request, response) => { 
    const { nome, email, senha, id_turma } = request.body;
    if (!nome || !email || !senha || !id_turma) {
        return response.status(400).json({ success: false, message: "Todos os campos são obrigatórios." });
    }

    const query = "INSERT INTO usuario (nome, email, senha, tipo, id_turma) VALUES (?, ?, ?, 'aluno', ?)";
    const params = [nome, email, senha, id_turma]; 

    connection.query(query, params, (err, results) => {
        if (err) {
            console.error("!!! ERRO NO POST /adm/alunos:", err);
            if (err.code === 'ER_DUP_ENTRY') {
                return response.status(409).json({ success: false, message: "Este email já está cadastrado." });
            }
            return response.status(500).json({ success: false, message: "Erro ao cadastrar aluno", error: err });
        }

        const idNovoAluno = results.insertId;
        const queryFicha = "INSERT INTO ficha_aluno (id_usuario) VALUES (?)";

        connection.query(queryFicha, [idNovoAluno], (errFicha) => {
            if (errFicha) {
                console.error("!!! ERRO AO CRIAR FICHA DO ALUNO:", errFicha);
                return response.status(500).json({ success: false, message: "Erro ao criar ficha do aluno", error: errFicha });
            }

            response.status(201).json({ success: true, message: "Aluno cadastrado com sucesso!" });
        });
    });
});

app.get('/adm/turmas/:id_turma/alunos', (request, response) => {
    const { id_turma } = request.params;
    const query = `
        SELECT 
            u.id, u.nome, u.email,
            f.alergia, f.remedio, f.cronica, f.bloco
        FROM usuario u
        LEFT JOIN ficha_aluno f ON u.id = f.id_usuario
        WHERE u.id_turma = ? AND u.tipo = 'aluno'
        ORDER BY u.nome;
    `;

    connection.query(query, [id_turma], (err, results) => {
        if (err) {
            console.error("!!! ERRO AO BUSCAR ALUNOS DA TURMA:", err);
            return response.status(500).json({ success: false, message: "Erro ao buscar alunos da turma", error: err });
        }
        response.status(200).json({ success: true, data: results });
    });
});

app.delete('/adm/alunos/:id_aluno', (request, response) => {
    const { id_aluno } = request.params;
    const query = "DELETE FROM usuario WHERE id = ? AND tipo = 'aluno'";
    
    connection.query(query, [id_aluno], (err, results) => {
        if (err) {
            console.error("!!! ERRO NO DELETE /adm/alunos:", err);
            return response.status(500).json({ success: false, message: "Erro ao deletar aluno", error: err });
        }
        if (results.affectedRows === 0) {
            return response.status(404).json({ success: false, message: "Aluno não encontrado" });
        }
        response.status(200).json({ success: true, message: "Aluno deletado com sucesso." });
    });
});

app.get('/aluno/minha-ficha/:id_usuario', (request, response) => {
    const { id_usuario } = request.params;
    const query = "SELECT alergia, remedio, cronica, bloco FROM ficha_aluno WHERE id_usuario = ?";
    
    connection.query(query, [id_usuario], (err, results) => {
        if (err) {
            console.error("!!! ERRO GET /aluno/minha-ficha:", err);
            return response.status(500).json({ success: false, message: "Erro ao buscar sua ficha.", error: err });
        }
        if (results.length === 0) {
            return response.status(404).json({ success: false, message: "Ficha não encontrada." });
        }
        response.status(200).json({ success: true, data: results[0] });
    });
});

app.put('/aluno/minha-ficha/:id_usuario', (request, response) => {
    const { id_usuario } = request.params;
    const { alergia, remedio, cronica, bloco } = request.body; 
    
    const query = `
        UPDATE ficha_aluno 
        SET alergia = ?, remedio = ?, cronica = ?, bloco = ? 
        WHERE id_usuario = ?
    `;
    const params = [alergia, remedio, cronica, bloco, id_usuario];

    connection.query(query, params, (err, results) => {
        if (err) {
            console.error("!!! ERRO PUT /aluno/minha-ficha:", err);
            return response.status(500).json({ success: false, message: "Erro ao salvar sua ficha.", error: err });
        }
        if (results.affectedRows === 0) {
            return response.status(404).json({ success: false, message: "Sua ficha não foi encontrada para atualizar." });
        }
        response.status(200).json({ success: true, message: "Ficha médica salva com sucesso!" });
    });
});

app.put('/aluno/minha-conta/:id_usuario', (request, response) => {
    const { id_usuario } = request.params;
    const { email, senha } = request.body;

    let query = "";
    let params = [];

    if (senha) {
        query = "UPDATE usuario SET email = ?, senha = ? WHERE id = ?";
        params = [email, senha, id_usuario];
    } else {
        query = "UPDATE usuario SET email = ? WHERE id = ?";
        params = [email, id_usuario];
    }

    connection.query(query, params, (err, results) => {
        if (err) {
            console.error("!!! ERRO PUT /aluno/minha-conta:", err);
            if (err.code === 'ER_DUP_ENTRY') {
                return response.status(409).json({ success: false, message: "Este email já está em uso por outra conta." });
            }
            return response.status(500).json({ success: false, message: "Erro ao atualizar sua conta.", error: err });
        }
        response.status(200).json({ success: true, message: "Dados da conta atualizados com sucesso!" });
    });
});
