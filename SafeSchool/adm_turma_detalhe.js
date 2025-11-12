
const usuario = JSON.parse(localStorage.getItem('usuario'));
if (!usuario || usuario.tipo !== 'adm') {
    window.location.href = 'login.html';
}


const pageTitleEl = document.getElementById('page-title');
const studentListContainerEl = document.getElementById('student-list-container');
const loadingEl = document.getElementById('loading-alunos');
const modalEl = document.getElementById('student-modal');
const modalErroEl = document.getElementById('modal-erro-aluno');

const urlParams = new URLSearchParams(window.location.search);
const idTurma = urlParams.get('id');
const nomeTurma = urlParams.get('nome'); 


function logout() {
    localStorage.removeItem('usuario');
    window.location.href = 'login.html';
}


function abrirModalAluno() {
    // Limpa os campos e erros
    document.getElementById('aluno-nome').value = '';
    document.getElementById('aluno-email').value = '';
    document.getElementById('aluno-senha').value = '';
    modalErroEl.innerText = '';
    modalErroEl.style.display = 'none';
    modalEl.style.display = 'flex';
}

function fecharModalAluno() {
    modalEl.style.display = 'none';
}


async function carregarAlunos() {
    if (!idTurma) {
        loadingEl.innerText = "Erro: ID da turma não encontrado.";
        return;
    }

    loadingEl.style.display = 'block';
    studentListContainerEl.innerHTML = '';

    try {

        const response = await fetch(`http://localhost:3500/adm/turmas/${idTurma}/alunos`, {
            method: 'GET'
        });

        const results = await response.json();

        if (results.success) {
            loadingEl.style.display = 'none';

            if (results.data.length === 0) {
                studentListContainerEl.innerHTML = '<p>Nenhum aluno cadastrado nesta turma ainda.</p>';
                return;
            }


            let tableHtml = `
                <table class="student-table">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Email</th>
                            <th>Alergias</th>
                            <th>Remédios</th>
                            <th>Crônicas</th>
                            <th>Bloco/Sala</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            results.data.forEach(aluno => {
                // 2. Adicionamos os novos dados (<td>)
                // (aluno.alergia || '—') é um truque: se o dado for 'null' ou '', ele mostra '—'
                tableHtml += `
                    <tr>
                        <td>${aluno.nome}</td>
                        <td>${aluno.email}</td>
                        <td>${aluno.alergia || '—'}</td>
                        <td>${aluno.remedio || '—'}</td>
                        <td>${aluno.cronica || '—'}</td>
                        <td>${aluno.bloco || '—'}</td>
                        <td>
                            <button class="btn-delete" onclick="deletarAluno(${aluno.id}, '${aluno.nome}')">Excluir</button>
                        </td>
                    </tr>
                `;
            });
            // *** FIM DA MUDANÇA ***

            tableHtml += `</tbody></table>`;
            studentListContainerEl.innerHTML = tableHtml;

        } else {
            loadingEl.innerText = `Erro ao carregar alunos: ${results.message}`;
        }
    } catch (error) {
        loadingEl.innerText = 'Erro de conexão com o servidor.';
        console.error(error);
    }
}


async function cadastrarAluno() {
    const nome = document.getElementById('aluno-nome').value;
    const email = document.getElementById('aluno-email').value;
    const senha = document.getElementById('aluno-senha').value;

    if (!nome || !email || !senha) {
        modalErroEl.innerText = 'Todos os campos são obrigatórios.';
        modalErroEl.style.display = 'block';
        return;
    }

    try {
        const response = await fetch('http://localhost:3500/adm/alunos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome: nome,
                email: email,
                senha: senha,
                id_turma: idTurma
            })
        });

        const results = await response.json();

        if (results.success) {
            fecharModalAluno();
            carregarAlunos(); // Recarrega a lista
        } else {
            modalErroEl.innerText = results.message;
            modalErroEl.style.display = 'block';
        }
    } catch (error) {
        modalErroEl.innerText = 'Erro de conexão ao salvar aluno.';
        modalErroEl.style.display = 'block';
    }
}


async function deletarAluno(idAluno, nomeAluno) {
    try {
        const response = await fetch(`http://localhost:3500/adm/alunos/${idAluno}`, {
            method: 'DELETE'
        });

        const results = await response.json();

        if (results.success) {
            carregarAlunos(); 
        } else {
            modalErroEl.innerText = `Erro ao excluir: ${results.message}`;
            modalErroEl.style.display = 'block';
        }
    } catch (error) {
        modalErroEl.innerText = 'Erro de conexão ao excluir aluno.';
        modalErroEl.style.display = 'block';
    }
}



document.addEventListener('DOMContentLoaded', () => {
    if (nomeTurma) {
        pageTitleEl.innerText = `Alunos: ${decodeURIComponent(nomeTurma)}`;
    } else {
        pageTitleEl.innerText = 'Detalhe da Turma';
    }
    carregarAlunos();
});