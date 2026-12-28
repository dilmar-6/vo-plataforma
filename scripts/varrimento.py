""" ==========================================================================
    VARRIMENTO FINAL (ferramenta de teste, fora do site)
    O que trata: abre todos os ecrãs em vo/paginas/ no telemóvel e no computador, nos
                 dois temas, com a sessão certa para cada área, e verifica: erros de
                 consola, rolagem lateral, ícones sem desenho, logótipos sem imagem e
                 texto de erro no ecrã ("undefined", "NaN", "[object").
    Onde é usado: python3 scripts/varrimento.py (servidor local em :8765).
    ======================================================================== """
import asyncio
import glob
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_teste import lancar, terminar, verificar, PROBLEMAS, BASE, TELEMOVEL, COMPUTADOR  # noqa: E402

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vo', 'paginas')

# Sessão por tipo de acesso declarado em <html data-acesso>
SESSOES = {
    'publico': [None], 'visitante': [None],
    'profissional': [1], 'passos-profissional': [3],
    'recrutador': [13], 'passos-recrutador': [15],
    'admin': [17], 'interno': [1, 13, 17]
}

# Ecrãs com parâmetros: os ids vêm dos próprios dados ao correr
PARAMS = {
    'profissional/vagas/detalhe': lambda d: 'id=' + str(d['vaga'][0]),
    'profissional/vagas/candidatar': lambda d: 'id=' + str(d['vaga'][0]),
    'profissional/candidaturas/detalhe': lambda d: 'id=' + str(d['candidatura_p'][0]),
    'profissional/perfil/publico': lambda d: 'id=' + str(d['perfil'][0]),
    'profissional/empresa': lambda d: 'id=' + str(d['empresa'][0]),
    'recrutador/vagas/detalhe': lambda d: 'id=' + str(d['vaga_r'][0]),
    'recrutador/vagas/nova': lambda d: 'id=' + str(d['vaga_r'][0]),
    'recrutador/candidatos/detalhe': lambda d: 'id=' + str(d['candidatura_r'][0]),
    'recrutador/entrevistas/nova': lambda d: 'candidatura=' + str(d['candidatura_r'][0]),
    'denunciar': lambda d: 'tipo=perfil&id=' + str(d['perfil'][1]),
    'recuperar/codigo': lambda d: 'contacto=ana.domingos@gmail.com',
    'admin': lambda d: None  # as secções do admin são visitadas à parte
}
SECCOES_ADMIN = ['utilizadores', 'empresas', 'vagas', 'denuncias', 'estatisticas', 'pedidos', 'registo']

VERIFICAR = """() => {
  var doc = document.documentElement;
  var semSvg = Array.from(document.querySelectorAll('.vo-icone')).filter(function (e) { return !e.querySelector('svg'); }).length;
  var semImagem = Array.from(document.querySelectorAll('vo-logotipo img')).filter(function (i) { return !i.naturalWidth; }).length;
  var texto = (document.body && document.body.innerText || '');
  var sujos = ['undefined', 'NaN', '[object', 'null'].filter(function (p) { return texto.indexOf(p) !== -1; });
  return {
    largura: doc.scrollWidth - doc.clientWidth,
    semSvg: semSvg, semImagem: semImagem, sujos: sujos,
    mascotesVisiveisSemImagem: Array.from(document.querySelectorAll('vo-mascote')).filter(function (m) { return !m.hidden && (!m.firstElementChild || !m.firstElementChild.naturalWidth); }).length
  };
}"""


def paginas():
    """ Todas as páginas em vo/paginas/, com o acesso declarado em <html data-acesso>. """
    out = []
    for f in sorted(glob.glob(os.path.join(RAIZ, '**', 'index.html'), recursive=True)):
        rota = os.path.relpath(os.path.dirname(f), RAIZ).replace(os.sep, '/')
        if rota == '.':
            continue
        with open(f, encoding='utf-8') as fh:
            head = fh.read(3000)
        i = head.find('data-acesso="')
        acesso = head[i + len('data-acesso="'):].split('"')[0] if i != -1 else 'publico'
        out.append((rota, acesso))
    return out


async def ids(nb, sessao):
    """ Primeiros ids de cada coleção, lidos dos dados dentro de uma página com sessão. """
    p = await nb.pagina(sessao=sessao)
    await p.goto(BASE + '/paginas/recrutador/inicio/index.html', wait_until='networkidle')
    d = await p.evaluate("""() => {
      var L = function (col, f) { return VO.dados.listar(col, f).map(function (r) { return r.id; }); };
      return {
        vaga: L('vaga'), vaga_r: L('vaga', function (v) { return v.empresa_id === 1; }),
        candidatura_p: L('candidatura', function (c) { return c.utilizador_id === 1; }),
        candidatura_r: L('candidatura', function (c) { return [1, 2, 3].indexOf(VO.dados.obter('vaga', c.vaga_id).empresa_id) !== -1; }),
        perfil: L('perfil'), empresa: L('empresa')
      };
    }""")
    await p.close()
    return d


async def visitar(nb, rota, sessao, param, onde, capturas):
    p = await nb.pagina(sessao=sessao)
    url = BASE + '/paginas/' + rota + '/index.html' + ('?' + param if param else '')
    await p.goto(url, wait_until='networkidle')
    await p.wait_for_timeout(120)
    final = p.url
    redirecionado = final.split('/paginas/')[1].split('?')[0] != rota + '/index.html'
    r = await p.evaluate(VERIFICAR)
    etiqueta = onde + ' ' + rota + (('?' + param) if param else '') + (' (sessão %s)' % sessao if sessao else '')
    await nb.sem_erros(p, etiqueta)
    if not redirecionado:
        verificar(r['largura'] <= 1, etiqueta + ': rolagem lateral de %d px' % r['largura'])
        verificar(r['semSvg'] == 0, etiqueta + ': %d ícones sem desenho' % r['semSvg'])
        verificar(r['semImagem'] == 0, etiqueta + ': %d logótipos sem imagem' % r['semImagem'])
        verificar(not r['sujos'], etiqueta + ': texto suspeito ' + str(r['sujos']))
        verificar(r['mascotesVisiveisSemImagem'] == 0, etiqueta + ': mascote visível sem imagem')
    else:
        REDIRECIONADOS.append(etiqueta + ' → ' + final.split('/paginas/')[1])
    if rota in capturas:
        await nb.capturar(p, capturas[rota].format(**{'n': nome_dispositivo, 't': nb.tema}))
    await p.close()


REDIRECIONADOS = []
nome_dispositivo = ''

CAPTURAS = {
    'login': 'v-login-{n}-{t}',
    'profissional/inicio': 'v-p-inicio-{n}-{t}',
    'profissional/perfil': 'v-p-perfil-{n}-{t}',
    'recrutador/inicio': 'v-r-inicio-{n}-{t}',
    'admin': 'v-admin-{n}-{t}',
    'definicoes': 'v-definicoes-{n}-{t}',
}


async def main():
    antes = len(PROBLEMAS)
    d = None
    lista = paginas()
    for nome, disp in [('telemovel', TELEMOVEL), ('computador', COMPUTADOR)]:
        for tema in ['claro', 'escuro']:
            nb = await lancar(disp, tema)
            globals()['nome_dispositivo'] = nome
            try:
                if d is None:
                    d = await ids(nb, 1)
                for rota, acesso in lista:
                    if rota == 'admin':
                        continue
                    for sessao in SESSOES.get(acesso, [None]):
                        param = PARAMS[rota](d) if rota in PARAMS and d else None
                        if param is not None or rota not in PARAMS:
                            await visitar(nb, rota, sessao, param, nome + ' ' + tema, CAPTURAS)
                        if rota in PARAMS and param is not None:
                            await visitar(nb, rota, sessao, None, nome + ' ' + tema, CAPTURAS)
                for secao in SECCOES_ADMIN:
                    await visitar(nb, 'admin', 17, 'secao=' + secao, nome + ' ' + tema, CAPTURAS)
                await visitar(nb, 'nao-encontrada', None, None, nome + ' ' + tema, {})
                print('   ✓ %s · %s (%d problemas até aqui)' % (nome, tema, len(PROBLEMAS) - antes))
            finally:
                await terminar(nb)
    print('\nEcrãs encaminhados para outro (esperado em passos e ecrãs sem parâmetro): %d' % len(REDIRECIONADOS))
    for r in REDIRECIONADOS[:40]:
        print('   → ' + r)
    print('\nVARRIMENTO: %d problemas' % (len(PROBLEMAS) - antes))
    return len(PROBLEMAS) - antes


if __name__ == '__main__':
    sys.exit(1 if asyncio.run(main()) else 0)
