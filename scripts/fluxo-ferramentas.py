""" ==========================================================================
    PÁGINAS DE TRABALHO (ferramenta de teste, fora do site)
    O que trata: o kit de base e o ambiente de exemplo em ferramentas/ — erros de
                 consola, largura sem rolagem lateral, troca de tema, troca de
                 ambiente e o aviso de "Terminar sessão".
    Onde é usado: python3 scripts/fluxo-ferramentas.py (servidor local em :8765).
    ======================================================================== """
import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_teste import lancar, terminar, verificar, TELEMOVEL, COMPUTADOR, PROBLEMAS  # noqa: E402

SEM_MASCOTE = []


async def largura(pagina, onde):
    d = await pagina.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    verificar(d <= 1, onde + ": rolagem lateral de %d px" % d)


async def main():
    PROBLEMAS_INICIAL = len(PROBLEMAS)
    for nome, disp in [("telemovel", TELEMOVEL), ("computador", COMPUTADOR)]:
        for tema in ["claro", "escuro"]:
            nb = await lancar(disp, tema)
            p = await nb.pagina()
            await p.goto("http://localhost:8765/ferramentas/kit.html", wait_until="networkidle")
            await nb.sem_erros(p, "kit %s %s" % (nome, tema))
            await largura(p, "kit %s %s" % (nome, tema))
            verificar(await p.evaluate("document.documentElement.getAttribute('data-tema')") == tema, "kit: tema %s não aplicado" % tema)
            # Os ícones e os mascotes carregaram
            sem_icone = await p.evaluate("Array.from(document.querySelectorAll('.vo-icone')).filter(function(e){return !e.querySelector('svg')}).length")
            verificar(sem_icone == 0, "kit %s %s: %d ícones sem desenho" % (nome, tema, sem_icone))
            # Mascotes: enquanto os ficheiros não chegarem a assets/mascote/, ficam escondidos sem erro
            mascotes = await p.evaluate("Array.from(document.querySelectorAll('vo-mascote')).filter(function(m){return !m.hidden && (!m.firstElementChild || !m.firstElementChild.naturalWidth)}).length")
            verificar(mascotes == 0, "kit %s %s: %d mascotes visíveis sem imagem" % (nome, tema, mascotes))
            SEM_MASCOTE.append(await p.evaluate("document.querySelectorAll('vo-mascote[hidden]').length"))
            logotipos = await p.evaluate("Array.from(document.querySelectorAll('vo-logotipo img')).filter(function(i){return !i.complete || i.naturalWidth === 0}).length")
            verificar(logotipos == 0, "kit %s %s: %d logótipos sem imagem" % (nome, tema, logotipos))
            fonte = await p.evaluate("document.fonts.check('16px \"Space Grotesk\"')")
            verificar(fonte, "kit: fonte Space Grotesk não carregou")
            if nome == "telemovel" or tema == "escuro":
                await nb.capturar(p, "ferramentas-kit-%s-%s" % (nome, tema))

            # Troca de tema na barra: aplica e mantém o cartão "Aparência" em sincronia
            alvo = "escuro" if tema == "claro" else "claro"
            await p.evaluate("document.querySelector('.kit-barra input[value=\"%s\"]').click()" % alvo)
            await p.wait_for_timeout(100)
            verificar(await p.evaluate("document.documentElement.getAttribute('data-tema')") == alvo, "kit: a barra não troca o tema para %s" % alvo)
            verificar(await p.evaluate("document.querySelector('.kit-aparencia input[value=\"%s\"]').checked" % alvo), "kit: o cartão Aparência não acompanha a barra")
            # E pelo cartão: a barra acompanha
            await p.evaluate("document.querySelector('.kit-aparencia input[value=\"%s\"]').click()" % tema)
            await p.wait_for_timeout(100)
            verificar(await p.evaluate("document.querySelector('.kit-barra input[value=\"%s\"]').checked" % tema), "kit: a barra não acompanha o cartão Aparência")
            await nb.sem_erros(p, "kit troca de tema %s %s" % (nome, tema))

            # Formulário de amostra: enviar não navega e diz que nada foi guardado
            await p.evaluate("document.querySelector('[data-formulario-kit] button[type=\"submit\"]').click()")
            await p.wait_for_timeout(150)
            estado = await p.evaluate("document.querySelector('[data-estado-formulario]').textContent")
            verificar("Nada é guardado nem enviado" in estado, "kit: o envio do formulário não explica que nada foi guardado: " + estado)
            verificar("ferramentas/kit.html" in p.url, "kit: o envio do formulário navegou para " + p.url)
            # Olho da palavra-passe
            await p.evaluate("document.querySelector('[data-acao=\"mostrar-senha\"]').click()")
            tipo = await p.evaluate("document.getElementById('kit-senha').type")
            verificar(tipo == "text", "kit: o olho não mostra a palavra-passe (%s)" % tipo)

            # Ambiente de exemplo
            await p.goto("http://localhost:8765/ferramentas/ambiente.html", wait_until="networkidle")
            await nb.sem_erros(p, "ambiente %s %s" % (nome, tema))
            await largura(p, "ambiente %s %s" % (nome, tema))
            itens = await p.evaluate("Array.from(document.querySelectorAll('vo-menu .vo-menu__lista a')).map(function(a){return a.textContent.trim()})")
            verificar(itens[:5] == ["Início", "Vagas", "Candidaturas", "Notificações", "Perfil"], "ambiente: menu do profissional errado: %s" % itens)
            verificar(await p.evaluate("document.querySelector('.vo-cabecalho__contexto').textContent") == "Ambiente do profissional", "ambiente: contexto errado")
            verificar(await p.evaluate("document.querySelector('[data-demo-contexto]').textContent") == "Ambiente do profissional · exemplo", "ambiente: texto de contexto errado")
            verificar(await p.evaluate("document.querySelector('.demo-barra__ligacao[data-ambiente=\"profissional\"]').getAttribute('aria-current')") == "page", "ambiente: ligação do ambiente atual não marcada")
            if nome == "telemovel" or tema == "escuro":
                await nb.capturar(p, "ferramentas-ambiente-%s-%s" % (nome, tema))

            # "Terminar sessão": fica na página e mostra o aviso
            await p.evaluate("document.querySelector('vo-menu [data-menu-sair]').click()")
            await p.wait_for_timeout(200)
            verificar("ferramentas/ambiente.html" in p.url, "ambiente: terminar sessão navegou para " + p.url)
            verificar(await p.evaluate("!document.querySelector('[data-demo-aviso]').hidden"), "ambiente: o aviso de terminar sessão não apareceu")
            await nb.sem_erros(p, "ambiente terminar sessão %s %s" % (nome, tema))

            # Ambiente do recrutador
            await p.goto("http://localhost:8765/ferramentas/ambiente.html?ambiente=recrutador", wait_until="networkidle")
            await nb.sem_erros(p, "ambiente recrutador %s %s" % (nome, tema))
            await largura(p, "ambiente recrutador %s %s" % (nome, tema))
            itens = await p.evaluate("Array.from(document.querySelectorAll('vo-menu .vo-menu__lista a')).map(function(a){return a.textContent.trim()})")
            verificar(itens[:5] == ["Início", "Vagas", "Candidatos", "Entrevistas", "Perfil"], "ambiente: menu do recrutador errado: %s" % itens)
            verificar(await p.evaluate("document.querySelector('.vo-cabecalho__contexto').textContent") == "Ambiente do recrutador", "ambiente recrutador: contexto errado")
            verificar(await p.evaluate("document.querySelector('[data-demo-saudacao]').textContent") == "Olá, Rui", "ambiente recrutador: saudação errada")
            verificar(await p.evaluate("document.querySelector('.vo-cabecalho__nome').textContent") == "Rui Exemplo", "ambiente recrutador: nome do cabeçalho errado")
            if nome == "telemovel":
                await nb.capturar(p, "ferramentas-ambiente-recrutador-%s-%s" % (nome, tema))

            # Ligação para o kit
            await p.click(".demo-barra__controlos a[href='kit.html']")
            await p.wait_for_load_state("networkidle")
            verificar("ferramentas/kit.html" in p.url, "ambiente: não voltou ao kit (" + p.url + ")")
            await nb.sem_erros(p, "voltar ao kit %s %s" % (nome, tema))
            await terminar(nb)
            print("   ✓ %s · %s" % (nome, tema))

    n = len(PROBLEMAS) - PROBLEMAS_INICIAL
    print("\nMascotes escondidos por falta de ficheiro (esperado até o utilizador os enviar): " + str(SEM_MASCOTE))
    print("FERRAMENTAS: %d problemas" % n)
    return n


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
