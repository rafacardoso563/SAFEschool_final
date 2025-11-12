const usuario = JSON.parse(localStorage.getItem('usuario'));

const turmasListaEl = document.getElementById('turmas-lista');
const loadingEl = document.getElementById('loading-turmas');
const modalEl = document.getElementById('turma-modal');
const modalErroEl = document.getElementById('modal-erro');

if (!usuario || usuario.tipo !== 'adm') {
    window.location.href = 'login.html';
} else {
    const welcomeH2 = document.querySelector('.page-header h2');
    if (welcomeH2) {
        welcomeH2.innerText = 'Gerenciar Turmas';
    }
}

function logout() {
    localStorage.removeItem('usuario');
    window.location.href = 'login.html';
}

async function carregarTurmas() {
    loadingEl.innerText = "Carregando turmas...";
    turmasListaEl.innerHTML = '';

    try {
        const response = await fetch('http://localhost:3500/adm/turmas', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const results = await response.json();

        if (results.success) {
            loadingEl.style.display = 'none';
            
            if (results.data.length === 0) {
                turmasListaEl.innerHTML = '<p>Nenhuma turma cadastrada ainda.</p>';
                return;
            }

            results.data.forEach(turma => {
                const card = document.createElement('div');
                card.className = 'turma-card';
                const nomeTurma = `${turma.ano} - ${turma.turno}`;
                const urlNomeTurma = encodeURIComponent(nomeTurma);
                card.innerHTML = `
                    <span>${nomeTurma}</span>
                    <a href="adm_turma_detalhe.html?id=${turma.id}&nome=${urlNomeTurma}">Ver Alunos</a>
                `;
                turmasListaEl.appendChild(card);
            });

        } else {
            loadingEl.innerText = 'Erro ao carregar turmas.';
        }
    } catch (error) {
        loadingEl.innerText = 'Erro de conexão com o servidor.';
        console.error(error);
    }
}

function abrirModal() {
    document.getElementById('turma-ano').value = '';
    document.getElementById('turma-turno').value = '';
    modalErroEl.innerText = '';
    modalEl.style.display = 'flex';
}

function fecharModal() {
    modalEl.style.display = 'none';
}

async function cadastrarTurma() {
    const ano = document.getElementById('turma-ano').value;
    const turno = document.getElementById('turma-turno').value;

    if (!ano || !turno) {
        modalErroEl.innerText = 'Preencha todos os campos.';
        return;
    }

    try {
        const response = await fetch('http://localhost:3500/adm/turmas', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ano, turno })
        });

        const results = await response.json();

        if (results.success) {
            fecharModal();
            carregarTurmas();
        } else {
            modalErroEl.innerText = results.message;
        }

    } catch (error) {
        modalErroEl.innerText = 'Erro de conexão.';
    }
}

document.addEventListener('DOMContentLoaded', carregarTurmas);
