""" ==========================================================================
    Auxiliares de teste no navegador (ferramenta de trabalho, fora do site)
    O que trata: contexto do Chromium com tema e dispositivo, semente dos dados,
                 início de sessão direto e capturas de ecrã.
    Onde é usado: importado por scripts/fluxo-*.py (servidor local em :8765).
    ======================================================================== """
import os
from playwright.async_api import async_playwright

BASE = "http://localhost:8765"
SAIDA = "/tmp/render"
os.makedirs(SAIDA, exist_ok=True)

TELEMOVEL = {"viewport": {"width": 375, "height": 812}, "device_scale_factor": 2, "is_mobile": True, "has_touch": True}
COMPUTADOR = {"viewport": {"width": 1366, "height": 860}, "device_scale_factor": 1}

PROBLEMAS = []


def problema(texto):
    PROBLEMAS.append(texto)
    print("   ✗ " + texto)


def verificar(condicao, texto):
    if not condicao:
        problema(texto)
    return condicao


class Navegador:
    def __init__(self, p, dispositivo=None, tema="claro"):
        self.p = p
        self.dispositivo = dispositivo or COMPUTADOR
        self.tema = tema
        self.navegador = None
        self.erros = []

    async def __aenter__(self):
        self.navegador = await self.p.chromium.launch()
        return self

    async def __aexit__(self, *args):
        await self.navegador.close()

    async def pagina(self, sessao=None):
        """ Nova página com tema, erros de consola recolhidos e, se pedido, sessão iniciada. """
        contexto = await self.navegador.new_context(**self.dispositivo)
        pagina = await contexto.new_page()
        pagina.on("pageerror", lambda e: self.erros.append("PÁGINA: " + str(e)))
        pagina.on("console", lambda m: self.erros.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
        await pagina.add_init_script("try{localStorage.setItem('vo:tema','%s')}catch(e){}" % self.tema)
        await pagina.goto(BASE + "/paginas/login/index.html", wait_until="networkidle")
        if sessao:
            await pagina.evaluate("localStorage.setItem('vo:sessao', JSON.stringify({utilizador_id: %d, iniciada_em: new Date().toISOString()}))" % sessao)
        return pagina

    async def ir(self, pagina, rota, parametro=None):
        url = BASE + "/paginas/" + rota + "/" + ("?" + parametro if parametro else "")
        await pagina.goto(url, wait_until="networkidle")
        await pagina.wait_for_timeout(250)
        return pagina.url

    async def capturar(self, pagina, nome):
        await pagina.screenshot(path=os.path.join(SAIDA, nome + ".png"), full_page=True)

    async def sem_erros(self, pagina, onde):
        await pagina.wait_for_timeout(150)
        if self.erros:
            problema(onde + ": erros de consola: " + " | ".join(self.erros[:3]))
            self.erros = []


async def lancar(dispositivo=None, tema="claro"):
    p = await async_playwright().start()
    nb = Navegador(p, dispositivo, tema)
    await nb.__aenter__()
    return nb


async def terminar(nb):
    await nb.__aexit__()
    await nb.p.stop()
