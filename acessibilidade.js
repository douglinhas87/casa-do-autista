(function () {
    const CHAVE = 'casa-do-autista:acessibilidade';
    const TAMANHOS = [100, 112.5, 125, 137.5];
    const PADRAO = { calmo: false, contraste: false, fonte: 0 };
    const raiz = document.documentElement;

    function carregar() {
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {};
            return {
                calmo: salvo.calmo === true,
                contraste: salvo.contraste === true,
                fonte: TAMANHOS[salvo.fonte] ? salvo.fonte : 0
            };
        } catch (erro) {
            return { ...PADRAO };
        }
    }

    function salvar() {
        try {
            localStorage.setItem(CHAVE, JSON.stringify(estado));
        } catch (erro) {
            // Sem armazenamento (ex.: navegação privada), vale só para esta visita.
        }
    }

    let estado = carregar();

    function aplicar() {
        raiz.classList.toggle('modo-calmo', estado.calmo);
        raiz.classList.toggle('alto-contraste', estado.contraste);
        raiz.style.fontSize = estado.fonte ? `${TAMANHOS[estado.fonte]}%` : '';
    }

    // Roda no <head>, antes de a página aparecer, para não piscar no estilo padrão.
    aplicar();

    document.addEventListener('DOMContentLoaded', () => {
        const botao = document.getElementById('a11y-botao');
        const painel = document.getElementById('a11y-painel');
        if (!botao || !painel) return;

        const valorFonte = document.getElementById('a11y-fonte-valor');
        const opcoes = painel.querySelectorAll('[data-a11y]');
        const botoesFonte = painel.querySelectorAll('[data-a11y-fonte]');

        function atualizarPainel() {
            opcoes.forEach(opcao => {
                opcao.setAttribute('aria-pressed', String(estado[opcao.dataset.a11y]));
            });
            valorFonte.textContent = `${Math.round(TAMANHOS[estado.fonte])}%`;
            botoesFonte.forEach(b => {
                const proximo = estado.fonte + Number(b.dataset.a11yFonte);
                b.setAttribute('aria-disabled', String(!TAMANHOS[proximo]));
            });
        }

        function mudar(novo) {
            estado = { ...estado, ...novo };
            aplicar();
            atualizarPainel();
            salvar();
        }

        function alternarPainel(abrir) {
            painel.hidden = !abrir;
            botao.setAttribute('aria-expanded', String(abrir));
        }

        botao.addEventListener('click', () => alternarPainel(painel.hidden));

        opcoes.forEach(opcao => {
            opcao.addEventListener('click', () => {
                const nome = opcao.dataset.a11y;
                mudar({ [nome]: !estado[nome] });
            });
        });

        botoesFonte.forEach(b => {
            b.addEventListener('click', () => {
                const proximo = estado.fonte + Number(b.dataset.a11yFonte);
                if (TAMANHOS[proximo]) mudar({ fonte: proximo });
            });
        });

        document.getElementById('a11y-restaurar').addEventListener('click', () => mudar(PADRAO));

        document.addEventListener('click', (e) => {
            if (!painel.hidden && !painel.contains(e.target) && !botao.contains(e.target)) alternarPainel(false);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !painel.hidden) {
                alternarPainel(false);
                botao.focus();
            }
        });

        atualizarPainel();
    });
})();
