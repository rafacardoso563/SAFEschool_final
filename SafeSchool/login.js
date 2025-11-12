async function logar() {
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const mensagemErro = document.getElementById('mensagem-erro');

    if (mensagemErro) {
        mensagemErro.innerText = '';
        mensagemErro.style.display = 'none';
    }

    if (!email || !senha) {
        if (mensagemErro) {
            mensagemErro.innerText = 'Por favor, preencha ambos os campos.';
            mensagemErro.style.display = 'block';
        }
        return;
    }

    try {
        const response = await fetch('http://localhost:3500/logar', {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, senha })
        });

        const results = await response.json();

        if (results.success) {
            localStorage.setItem('usuario', JSON.stringify(results.usuario));

            if (results.usuario.tipo === 'adm') {
                window.location.href = "adm_turmas.html";
            } else if (results.usuario.tipo === 'aluno') {
                window.location.href = "informacao.html";
            } else {
                if (mensagemErro) {
                    mensagemErro.innerText = 'Tipo de usuário desconhecido.';
                    mensagemErro.style.display = 'block';
                }
            }
        } else {
            if (mensagemErro) {
                mensagemErro.innerText = results.message;
                mensagemErro.style.display = 'block';
            }
            console.error(results.message);
        }
    } catch (error) {
        if (mensagemErro) {
            mensagemErro.innerText = 'Erro de conexão. Tente novamente.';
            mensagemErro.style.display = 'block';
        }
        console.error('Erro na requisição fetch:', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const emailInput = document.getElementById('email');
    const senhaInput = document.getElementById('senha');
    const msgErro = document.getElementById('mensagem-erro');

    if (emailInput) {
        emailInput.addEventListener('input', () => {
            if (msgErro) msgErro.style.display = 'none';
        });
    }
    
    if (senhaInput) {
        senhaInput.addEventListener('input', () => {
            if (msgErro) msgErro.style.display = 'none';
        });
    }
});
