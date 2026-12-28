""" Capturas de secções do kit e do ambiente de exemplo (ferramenta de trabalho). """
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_teste import lancar, terminar, TELEMOVEL, COMPUTADOR

async def seccao(nb, p, seletor, nome):
    el = await p.query_selector(seletor)
    if el:
        await el.screenshot(path="/tmp/render/%s.png" % nome)

async def main():
    nb = await lancar(TELEMOVEL, "claro")
    p = await nb.pagina()
    await p.goto("http://localhost:8765/ferramentas/kit.html", wait_until="networkidle")
    await p.screenshot(path="/tmp/render/kit-m-topo.png")
    for s, n in [("#temas", "kit-m-temas"), ("#etiquetas", "kit-m-etiquetas"), ("#mascotes", "kit-m-mascotes"), ("#botoes", "kit-m-botoes")]:
        await seccao(nb, p, s, n)
    await p.goto("http://localhost:8765/ferramentas/ambiente.html", wait_until="networkidle")
    await p.screenshot(path="/tmp/render/ambiente-m-topo.png")
    await p.goto("http://localhost:8765/ferramentas/ambiente.html?ambiente=recrutador", wait_until="networkidle")
    await p.screenshot(path="/tmp/render/ambiente-m-recrutador.png")
    await terminar(nb)
    nb = await lancar(COMPUTADOR, "escuro")
    p = await nb.pagina()
    await p.goto("http://localhost:8765/ferramentas/kit.html", wait_until="networkidle")
    await p.screenshot(path="/tmp/render/kit-d-topo.png")
    for s, n in [("#temas", "kit-d-temas"), ("#etiquetas", "kit-d-etiquetas"), ("#mascotes", "kit-d-mascotes"), ("#formularios", "kit-d-formularios")]:
        await seccao(nb, p, s, n)
    await p.goto("http://localhost:8765/ferramentas/ambiente.html?ambiente=recrutador", wait_until="networkidle")
    await p.screenshot(path="/tmp/render/ambiente-d-recrutador.png")
    await terminar(nb)

asyncio.run(main())
