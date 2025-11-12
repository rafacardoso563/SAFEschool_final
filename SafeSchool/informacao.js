const quizData = {
    'saber-voce': {
        titulo: 'Quiz: Você tem que saber',
        perguntas: [
            {
                pergunta: "Uma pessoa te faz o 'sinal universal' (mãos no pescoço) e não consegue tossir. O que isso significa?",
                opcoes: ["Engasgo Parcial", "Engasgo Total", "Um ataque cardíaco", "A pessoa está bem"],
                resposta: "Engasgo Total"
            },
            {
                pergunta: "Na Manobra de Heimlich em um adulto, o movimento de compressão é:",
                opcoes: ["Para dentro e para baixo", "Apenas para dentro", "Para dentro e para cima (em 'J')", "Apenas tapas nas costas"],
                resposta: "Para dentro e para cima (em 'J')"
            },
            {
                pergunta: "Se a vítima de engasgo desmaiar durante a manobra, o que você deve fazer IMEDIATAMENTE?",
                opcoes: ["Continuar as compressões abdominais", "Tentar dar água", "Iniciar compressões torácicas (RCP)", "Elevar as pernas da vítima"],
                resposta: "Iniciar compressões torácicas (RCP)"
            }
        ]
    },
    'autoajuda': {
        titulo: 'Quiz: Autoajuda',
        perguntas: [
            {
                pergunta: "Se você se engasgar SOZINHO (engasgo total), qual a melhor ação?",
                opcoes: ["Beber água rapidamente", "Tentar se acalmar e respirar fundo", "Usar o encosto de uma cadeira contra a barriga", "Dar tapas no próprio peito"],
                resposta: "Usar o encosto de uma cadeira contra a barriga"
            },
            {
                pergunta: "Como a manobra de autoajuda muda para uma grávida?",
                opcoes: ["É a mesma coisa", "Não se pode fazer nada", "As compressões são feitas no peito", "As compressões são feitas mais abaixo, perto da pélvis"],
                resposta: "As compressões são feitas no peito"
            }
        ]
    },
    'bebes': {
        titulo: 'Quiz: Apenas para bebês',
        perguntas: [
            {
                pergunta: "Qual o sinal de um ENGASGO TOTAL em um bebê?",
                opcoes: ["Tosse forte e choro alto", "Silêncio (não chora, não tosse) e pele azulada", "Vômito", "Bebê fica agitado, mas rosado"],
                resposta: "Silêncio (não chora, não tosse) e pele azulada"
            },
            {
                pergunta: "Qual a manobra correta de desengasgo em um bebê consciente?",
                opcoes: ["Apertar a barriga (Heimlich)", "5 tapas nas costas e 5 compressões no peito", "Sacudir o bebê", "Apenas 5 tapas nas costas"],
                resposta: "5 tapas nas costas e 5 compressões no peito"
            },
            {
                pergunta: "Se o bebê ficar inconsciente durante a manobra, o que você faz?",
                opcoes: ["Continuar alternando tapas e compressões", "Parar e esperar o SAMU", "Inciar RCP de bebê (30 compressões + 2 ventilações)", "Tentar puxar o objeto com o dedo"],
                resposta: "Inciar RCP de bebê (30 compressões + 2 ventilações)"
            }
        ]
    },
    'cortes': {
        titulo: 'Quiz: Cortes e Sangramentos',
        perguntas: [
            {
                pergunta: "Qual a primeira coisa a fazer em um corte pequeno e superficial?",
                opcoes: ["Passar pó de café", "Lavar com água e sabão", "Assoprar", "Passar álcool"],
                resposta: "Lavar com água e sabão"
            },
            {
                pergunta: "Em um sangramento intenso (hemorragia), qual a ação MAIS importante?",
                opcoes: ["Fazer um torniquete", "Elevar o membro", "Aplicar pressão direta sobre o corte", "Dar água para a vítima"],
                resposta: "Aplicar pressão direta sobre o corte"
            },
            {
                pergunta: "Qual a posição correta da cabeça para estancar um sangramento nasal?",
                opcoes: ["Inclinada para trás", "Inclinada para frente", "Deitada de lado", "Não importa"],
                resposta: "Inclinada para frente"
            },
            {
                pergunta: "Qual a regra de ouro se alguém tem um objeto grande (faca, vidro) encravado no corpo?",
                opcoes: ["Puxar o objeto rapidamente", "NÃO remover o objeto", "Empurrar o objeto para dentro", "Lavar o objeto com água"],
                resposta: "NÃO remover o objeto"
            }
        ]
    }
};

let topicoAtual = '';
let indicePerguntaAtual = 0;
let pontuacao = 0;
let perguntasDoTopico = [];

const quizOverlay = document.getElementById('quiz-overlay');
const quizContent = document.getElementById('quiz-content');
const quizResult = document.getElementById('quiz-result');

const tituloTopicoEl = document.getElementById('quiz-topic-title');
const perguntaEl = document.getElementById('quiz-question');
const opcoesContainerEl = document.getElementById('quiz-options-container');
const placarEl = document.getElementById('quiz-score-text');

function abrirQuiz(topico) {
    if (!quizData[topico]) {
        console.error(`Erro: Quiz para o tópico "${topico}" não foi encontrado.`);
        return;
    }
    
    topicoAtual = topico;
    perguntasDoTopico = quizData[topicoAtual].perguntas;
    indicePerguntaAtual = 0;
    pontuacao = 0;

    quizContent.style.display = 'block';
    quizResult.style.display = 'none';
    
    tituloTopicoEl.innerText = quizData[topicoAtual].titulo;
    carregarPergunta();
    quizOverlay.style.display = 'flex';
}

function fecharQuiz() {
    quizOverlay.style.display = 'none';
}

function carregarPergunta() {
    opcoesContainerEl.innerHTML = ''; 

    if (indicePerguntaAtual < perguntasDoTopico.length) {
        const perguntaAtual = perguntasDoTopico[indicePerguntaAtual];
        perguntaEl.innerText = perguntaAtual.pergunta;

        perguntaAtual.opcoes.forEach(opcao => {
            const button = document.createElement('button');
            button.innerText = opcao;
            button.classList.add('quiz-option-btn');
            button.onclick = () => selecionarResposta(opcao, perguntaAtual.resposta);
            opcoesContainerEl.appendChild(button);
        });
    } else {
        mostrarResultado();
    }
}

function selecionarResposta(opcaoSelecionada, respostaCorreta) {
    if (opcaoSelecionada === respostaCorreta) {
        pontuacao++;
    }
    indicePerguntaAtual++;
    carregarPergunta();
}

function mostrarResultado() {
    quizContent.style.display = 'none';
    quizResult.style.display = 'block';
    
    const totalPerguntas = perguntasDoTopico.length;
    const porcentagem = Math.round((pontuacao / totalPerguntas) * 100);
    placarEl.innerText = `Você acertou ${pontuacao} de ${totalPerguntas} (${porcentagem}%)`;
}

function reiniciarQuiz() {
    abrirQuiz(topicoAtual);
}

document.addEventListener('DOMContentLoaded', () => {
    const menuUsuarioEl = document.getElementById('menu-usuario');
    if (!menuUsuarioEl) {
        console.error("Erro: Elemento 'menu-usuario' não encontrado no HTML.");
        return;
    }

    const usuarioString = localStorage.getItem('usuario');
    let usuario = null;
    if (usuarioString) {
        usuario = JSON.parse(usuarioString);
    }

    let htmlMenu = '';

    if (usuario) {
        const primeiroNome = usuario.nome.split(' ')[0];
        htmlMenu += `<span class="saudacao">Olá, ${primeiroNome}</span>`;

        if (usuario.tipo === 'aluno') {
            htmlMenu += `<a href="aluno_perfil.html" class="menu-button">Minha Conta</a>`;
        } else if (usuario.tipo === 'adm') {
            htmlMenu += `<a href="adm_turmas.html" class="menu-button">Painel ADM</a>`;
        }

        htmlMenu += `<a href="#" onclick="fazerLogout()" class="menu-button-sair">Sair</a>`;
    } else {
        htmlMenu = `<a href="login.html" class="menu-button">Login</a>`;
    }

    menuUsuarioEl.innerHTML = htmlMenu;
});

function fazerLogout() {
    localStorage.removeItem('usuario');
    window.location.href = 'login.html';
}
