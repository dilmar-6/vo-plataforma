""" ==========================================================================
    ABRIR A PARTIR DO FICHEIRO (ferramenta de teste, fora do site)
    O que trata: verifica que o site funciona sem servidor (file://), como quem abre
                 vo/index.html com um duplo clique: entrada, login, Início e um ecrã interno.
    Onde é usado: python3 scripts/fluxo-ficheiro.py (não precisa do servidor em :8765).
    ======================================================================== """
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_teste import lancar, terminar, verificar, TELEMOVEL, PROBLEMAS  # noqa: E402

RAIZ = 'file://' + os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vo'))


async def main():
    antes = len(PROBLEMAS)
    nb = await lancar(TELEMOVEL, 'claro')
    p = await nb.pagina()
    falhas = []
    p.on('requestfailed', lambda r: falhas.append(r.url))
    try:
        # A entrada encaminha para o login
        await p.goto(RAIZ + '/index.html', wait_until='load')
        await p.wait_for_timeout(400)
        verificar('paginas/login' in p.url, 'ficheiro: a entrada não encaminhou para o login (' + p.url + ')')
        # Entrar com uma conta de demonstração
        await p.fill('#login-email', 'ana.domingos@gmail.com')
        await p.fill('#palavra_passe', 'BoasVindas26')
        await p.click('button[type="submit"]')
        await p.wait_for_timeout(700)
        verificar('profissional/inicio' in p.url, 'ficheiro: o login não chegou ao Início (' + p.url + ')')
        await p.wait_for_load_state('load')
        await p.wait_for_timeout(400)
        verificar(await p.evaluate("document.querySelectorAll('.vo-cartao').length") > 0, 'ficheiro: o Início ficou sem conteúdo')
        verificar(await p.evaluate("document.querySelectorAll('vo-menu a').length") >= 6, 'ficheiro: o menu não apareceu')
        # Um ecrã com dados: as vagas
        await p.goto(RAIZ + '/paginas/profissional/vagas/index.html', wait_until='load')
        await p.wait_for_timeout(500)
        verificar(await p.evaluate("document.querySelectorAll('.vo-cartao').length") > 0, 'ficheiro: a lista de vagas ficou vazia')
        verificar('profissional/vagas' in p.url, 'ficheiro: as vagas não abriram (' + p.url + ')')
        await nb.capturar(p, 'ficheiro-vagas')
        verificar(await p.evaluate("document.fonts.check('16px \"Space Grotesk\"') && document.fonts.status === 'loaded'"), 'ficheiro: a Space Grotesk não carregou sem servidor')
        # Os mascotes ainda não têm ficheiro: é a única falha de recurso admitida
        outras = [u for u in falhas if '/assets/mascote/' not in u]
        verificar(not outras, 'ficheiro: recursos em falta: ' + str(outras[:3]))
        nb.erros = [e for e in nb.erros if 'ERR_FILE_NOT_FOUND' not in e]
        await nb.sem_erros(p, 'ficheiro')
    finally:
        await terminar(nb)
    print('\nFICHEIRO: %d problemas' % (len(PROBLEMAS) - antes))
    return len(PROBLEMAS) - antes


if __name__ == '__main__':
    sys.exit(1 if asyncio.run(main()) else 0)
