""" ==========================================================================
    VARRIMENTO DOS PASSOS (ferramenta de teste, fora do site)
    O que trata: abre cada passo de criação (13 do profissional, 7 do recrutador) com a
                 conta colocada nesse passo, no telemóvel e no computador, nos dois temas,
                 e verifica erros de consola, rolagem lateral, ícones e texto suspeito.
    Onde é usado: python3 scripts/varrimento-passos.py (servidor local em :8765).
    ======================================================================== """
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_teste import lancar, terminar, verificar, PROBLEMAS, BASE, TELEMOVEL, COMPUTADOR  # noqa: E402
from varrimento import VERIFICAR  # noqa: E402

# (tipo de conta, sessão, coleção do registo, id do registo, número de passos)
AREAS = [
    ('profissional', 3, 'perfil', 3, 13),
    ('recrutador', 15, 'empresa', 3, 7)
]


async def passo(nb, tipo, sessao, colecao, registo, n, onde):
    p = await nb.pagina(sessao=sessao)
    await p.goto(BASE + '/paginas/' + tipo + '/inicio/index.html', wait_until='networkidle')
    # Coloca a conta neste passo, como se tivesse parado ali
    await p.evaluate("""(o) => { VO.dados.atualizar(o.colecao, o.id, { pronto: false, passo_atual: o.n }); }""",
                     {'colecao': colecao, 'id': registo, 'n': n})
    await p.goto(BASE + '/paginas/' + tipo + '/passos/' + str(n) + '/index.html', wait_until='networkidle')
    await p.wait_for_timeout(150)
    ficou = p.url.endswith('/passos/' + str(n) + '/index.html')
    etiqueta = '%s %s/passos/%d' % (onde, tipo, n)
    await nb.sem_erros(p, etiqueta)
    if not ficou:
        verificar(False, etiqueta + ': não ficou no passo, foi para ' + p.url.split('/paginas/')[1])
        await p.close()
        return
    r = await p.evaluate(VERIFICAR)
    verificar(r['largura'] <= 1, etiqueta + ': rolagem lateral de %d px' % r['largura'])
    verificar(r['semSvg'] == 0, etiqueta + ': %d ícones sem desenho' % r['semSvg'])
    verificar(not r['sujos'], etiqueta + ': texto suspeito ' + str(r['sujos']))
    if nb.tema == 'escuro' or n in (1, 7, 13):
        await nb.capturar(p, 'passo-%s-%d-%s-%s' % (tipo, n, ONDE[0], nb.tema))
    await p.close()


ONDE = ['']


async def main():
    antes = len(PROBLEMAS)
    for nome, disp in [('telemovel', TELEMOVEL), ('tablet', {"viewport": {"width": 768, "height": 1024}}), ('computador', COMPUTADOR)]:
        for tema in ['claro', 'escuro']:
            nb = await lancar(disp, tema)
            ONDE[0] = nome
            try:
                for tipo, sessao, colecao, registo, total in AREAS:
                    for n in range(1, total + 1):
                        await passo(nb, tipo, sessao, colecao, registo, n, nome + ' ' + tema)
                print('   ✓ %s · %s (%d problemas até aqui)' % (nome, tema, len(PROBLEMAS) - antes))
            finally:
                await terminar(nb)
    print('\nVARRIMENTO DOS PASSOS: %d problemas' % (len(PROBLEMAS) - antes))
    return len(PROBLEMAS) - antes


if __name__ == '__main__':
    sys.exit(1 if asyncio.run(main()) else 0)
