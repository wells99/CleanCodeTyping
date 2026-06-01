// Elementos de Tela
const introScreen = document.getElementById('intro-screen');
const appScreen = document.getElementById('app-screen');
const navPagination = document.getElementById('nav-pagination');

// Elementos de Digitação
const typingArea = document.getElementById('typing-area');
const statusDisplay = document.getElementById('status');
const mistakesDisplay = document.getElementById('mistakes');
const statsContainer = document.getElementById('stats');
const titleDisplay = document.getElementById('ex-title');
const descDisplay = document.getElementById('ex-desc');

const TOTAL_EXERCICIOS = 10;
let exercicioAtual = 1;
let codeSnippet = "";
let currentIndex = 0;
let mistakesCount = 0;

// Navegação de Telas
function mostrarIntro() {
    appScreen.classList.add('hidden');
    introScreen.classList.remove('hidden');
    typingArea.blur();
}

function iniciarTreino(numero) {
    introScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    appScreen.classList.add('flex'); // Para o Tailwind manter o layout
    carregarExercicio(numero);
}

// Renderiza a barra de botões com destaque no atual
function renderizarPaginacao() {
    navPagination.innerHTML = '';
    
    for (let i = 1; i <= TOTAL_EXERCICIOS; i++) {
        const btn = document.createElement('button');
        btn.innerText = i;
        btn.onclick = () => carregarExercicio(i);
        
        // Classes base para o botão
        let classes = "w-12 h-12 rounded-xl font-bold text-lg flex items-center justify-center transition-all duration-200 focus:outline-none border-2 ";
        
        if (i === exercicioAtual) {
            // Estilo para o exercício ATUAL (Destacado)
            classes += "bg-blue-600 text-white border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] scale-110 z-10";
        } else {
            // Estilo para os OUTROS exercícios
            classes += "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white";
        }
        
        btn.className = classes;
        navPagination.appendChild(btn);
    }
}

// Lógica Principal de Carregamento
async function carregarExercicio(numero) {
    exercicioAtual = numero;
    renderizarPaginacao(); // Atualiza a cor dos botões no topo

    try {
        const numFormatado = String(numero).padStart(2, '0');
        const response = await fetch(`/exercicios/ex${numFormatado}.json`);
        
        if (!response.ok) throw new Error("Exercício não encontrado");

        const data = await response.json();
        
        titleDisplay.innerText = data.titulo;
        descDisplay.innerText = data.descricao;
        codeSnippet = data.codigo;
        
        currentIndex = 0;
        mistakesCount = 0;
        mistakesDisplay.innerText = '0';
        statsContainer.classList.add('hidden');
        statusDisplay.innerHTML = '';
        
        iniciarDigitacao();
    } catch (error) {
        titleDisplay.innerText = "Em Breve!";
        descDisplay.innerText = `O exercício ${numero} ainda não foi criado ou o arquivo ex${String(numero).padStart(2, '0')}.json está faltando.`;
        codeSnippet = "";
        typingArea.innerHTML = "<span class='text-slate-500'>Aguardando código...</span>";
    }
}

function iniciarDigitacao() {
    typingArea.innerHTML = '';
    for (let i = 0; i < codeSnippet.length; i++) {
        const span = document.createElement('span');
        span.innerText = codeSnippet[i];
        span.classList.add('char', 'pending');
        
        if (i === 0) span.classList.add('cursor');
        
        typingArea.appendChild(span);
    }
    typingArea.focus();
}

// Eventos de Teclado
typingArea.addEventListener('keydown', (e) => {
    if (!codeSnippet) return;
    
    if (e.key.length !== 1 && e.key !== 'Backspace' && e.key !== 'Enter') return;
    if (e.key === ' ') e.preventDefault();

    const chars = document.querySelectorAll('.char');
    if (currentIndex >= codeSnippet.length && e.key !== 'Backspace') return;

    if (e.key === 'Backspace') {
        if (currentIndex > 0) {
            chars[currentIndex]?.classList.remove('cursor');
            currentIndex--;
            chars[currentIndex].className = 'char pending cursor'; 
        }
        return;
    }

    const typedChar = e.key === 'Enter' ? '\n' : e.key;
    const expectedChar = codeSnippet[currentIndex];

    chars[currentIndex].classList.remove('cursor', 'pending', 'incorrect', 'correct');

    if (typedChar === expectedChar) {
        chars[currentIndex].classList.add('correct');
    } else {
        chars[currentIndex].classList.add('incorrect');
        mistakesCount++;
        mistakesDisplay.innerText = mistakesCount;
        statsContainer.classList.remove('hidden');
    }

    currentIndex++;

    if (currentIndex < codeSnippet.length) {
        chars[currentIndex].classList.add('cursor');
    } else {
        concluirExercicio();
    }
});

function concluirExercicio() {
    const accuracy = Math.max(0, 100 - (mistakesCount / codeSnippet.length * 100)).toFixed(1);
    
    let htmlBotaoProximo = '';
    
    // Só mostra o botão "Próximo" se não for o último exercício
    if (exercicioAtual < TOTAL_EXERCICIOS) {
        htmlBotaoProximo = `<button onclick="carregarExercicio(${exercicioAtual + 1})" class="ml-4 bg-green-600 hover:bg-green-500 text-white font-bold px-6 py-2 rounded-lg transition-colors shadow-lg">Avançar ➔</button>`;
    } else {
        htmlBotaoProximo = `<button onclick="mostrarIntro()" class="ml-4 bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2 rounded-lg transition-colors shadow-lg">Finalizar 🎉</button>`;
    }

    statusDisplay.innerHTML = `
        <span class="text-slate-300">Precisão: <span class="${accuracy > 95 ? 'text-green-400' : 'text-yellow-400'}">${accuracy}%</span></span>
        ${htmlBotaoProximo}
    `;
    typingArea.blur(); 
}