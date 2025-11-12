const usuario = JSON.parse(localStorage.getItem('usuario'));

const formFicha = document.getElementById('form-ficha');
const inputAlergia = document.getElementById('ficha-alergia');
const inputRemedio = document.getElementById('ficha-remedio');
const inputCronica = document.getElementById('ficha-cronica');
const inputBloco = document.getElementById('ficha-bloco');
const msgFicha = document.getElementById('ficha-mensagem');
const btnLimparFicha = document.getElementById('btn-limpar-ficha');

const formConta = document.getElementById('form-conta');
const inputEmail = document.getElementById('conta-email');
const inputSenha = document.getElementById('conta-senha');
const inputSenhaConfirma = document.getElementById('conta-senha-confirma');
const msgConta = document.getElementById('conta-mensagem');

document.addEventListener('DOMContentLoaded', () => {
    if (!usuario || usuario.tipo !== 'aluno') {
        localStorage.removeItem('usuario');
        window.location.href = 'login.html';
        return;
    }
    carregarDadosAluno();
});

async function carregarDadosAluno() {
    try {
        const response = await fetch(`http://localhost:3500/aluno/minha-ficha/${usuario.id}`);
        const results = await response.json();

        if (results.success) {
            const dados = results.data;
            inputAlergia.value = dados.alergia || '';
            inputRemedio.value = dados.remedio || '';
            inputCronica.value = dados.cronica || '';
            inputBloco.value = dados.bloco || '';
            inputEmail.value = usuario.email;
        } else {
            console.warn(results.message);
            inputEmail.value = usuario.email;
        }
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        inputEmail.value = usuario.email;
        exibirMensagem(msgFicha, 'Não foi possível carregar sua ficha. Verifique a conexão.', false);
    }
}

formFicha.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dadosFicha = {
        alergia: inputAlergia.value,
        remedio: inputRemedio.value,
        cronica: inputCronica.value,
        bloco: inputBloco.value
    };
    try {
        const response = await fetch(`http://localhost:3500/aluno/minha-ficha/${usuario.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosFicha)
        });
        const results = await response.json();
        exibirMensagem(msgFicha, results.message, results.success);
    } catch (error) {
        console.error('Erro ao salvar ficha:', error);
        exibirMensagem(msgFicha, 'Erro de conexão ao salvar a ficha.', false);
    }
});

btnLimparFicha.addEventListener('click', () => {
    inputAlergia.value = '';
    inputRemedio.value = '';
    inputCronica.value = '';
    inputBloco.value = '';
    formFicha.dispatchEvent(new Event('submit'));
});

formConta.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (inputSenha.value !== inputSenhaConfirma.value) {
        exibirMensagem(msgConta, 'As senhas não coincidem.', false);
        return;
    }
    const dadosConta = {
        email: inputEmail.value,
        senha: inputSenha.value ? inputSenha.value : null
    };
    try {
        const response = await fetch(`http://localhost:3500/aluno/minha-conta/${usuario.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosConta)
        });
        const results = await response.json();
        if (results.success) {
            if (usuario.email !== dadosConta.email) {
                const usuarioAtualizado = { ...usuario, email: dadosConta.email };
                localStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
                results.message += " O email no header será atualizado na próxima página.";
            }
        }
        inputSenha.value = '';
        inputSenhaConfirma.value = '';
        exibirMensagem(msgConta, results.message, results.success);
    } catch (error) {
        console.error('Erro ao salvar conta:', error);
        exibirMensagem(msgConta, 'Erro de conexão ao salvar a conta.', false);
    }
});

function exibirMensagem(elemento, texto, sucesso) {
    elemento.textContent = texto;
    elemento.className = `message ${sucesso ? 'success' : 'error'}`;
    elemento.style.display = 'block';
    setTimeout(() => {
        elemento.style.display = 'none';
    }, 3000);
}
