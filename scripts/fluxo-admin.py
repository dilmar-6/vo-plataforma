""" ==========================================================================
    Percurso do painel do admin (ferramenta de teste)
    O que trata: cada secção do painel, as ações com motivo (bloquear, desbloquear, verificar,
                 recusar, retirar, repor, atender, arquivar, tratar pedido), o registo e a
                 separação de contas.
    Onde é usado: python3 scripts/fluxo-admin.py (servidor local em :8765)
    ======================================================================== """
import asyncio, sys
sys.path.insert(0, "scripts")
from vo_teste import lancar, terminar, verificar, problema, PROBLEMAS, TELEMOVEL, COMPUTADOR, BASE


def url(rota, parametro=None):
    return BASE + "/paginas/" + rota + "/" + ("?" + parametro if parametro else "")


async def sem_transbordo(pg, onde):
    largura = await pg.evaluate("document.documentElement.scrollWidth")
    tela = await pg.evaluate("window.innerWidth")
    verificar(largura <= tela + 1, onde + ": a página desliza ao lado (%d > %d)" % (largura, tela))


async def sessao(pg, uid):
    await pg.evaluate("localStorage.setItem('vo:sessao', JSON.stringify({utilizador_id: %d, iniciada_em: new Date().toISOString()}))" % uid)


async def main():
    nb = await lancar(COMPUTADOR, "claro")
    pg = await nb.pagina(sessao=17)
    try:
        # ── Utilizadores: bloquear com motivo, desbloquear ──
        await pg.goto(url("admin"), wait_until="networkidle")
        verificar(await pg.is_visible("[data-zona='utilizadores'] table"), "admin: tabela de utilizadores")
        await pg.click("[data-acao-admin='bloquear'][data-id='3']")
        await pg.wait_for_selector("dialog[open]")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_selector("dialog[open] .vo-erro-campo")
        await pg.fill("dialog[open] textarea", "Perfil com dados falsos.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        verificar(await pg.is_visible("[data-acao-admin='desbloquear'][data-id='3']"), "admin: bloquear")
        verificar(await pg.evaluate("VO.dados.obter('utilizador',3).estado") == "suspensa", "admin: conta suspensa")
        await pg.click("[data-acao-admin='desbloquear'][data-id='3']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Corrigiu os dados.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        verificar(await pg.evaluate("VO.dados.obter('utilizador',3).estado") == "ativa", "admin: desbloquear")
        await nb.capturar(pg, "adm-utilizadores")
        n = await pg.locator("vo-menu .vo-menu__lista a").count()
        verificar(n == 5, "admin: menu com 5 itens, há %d" % n)
        await nb.sem_erros(pg, "utilizadores")

        # ── Empresas: verificar e recusar ──
        await pg.click("[data-aba='empresas']")
        await pg.wait_for_timeout(300)
        verificar("Massangue" in await pg.inner_text("[data-zona='empresas']"), "admin: empresas")
        await pg.click("[data-acao-admin='verificar'][data-id='3']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "NIF confirmado.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        verificar(await pg.evaluate("VO.dados.obter('empresa',3).verificada") is True, "admin: empresa verificada")
        await nb.capturar(pg, "adm-empresas")

        # ── Vagas: retirar e repor ──
        await pg.click("[data-aba='vagas']")
        await pg.wait_for_timeout(300)
        await pg.click("[data-sub-abas='vagas'] [data-sub='aberta']")
        await pg.wait_for_timeout(300)
        await pg.click("[data-acao-admin='retirar'][data-id='6']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Pede pagamento para candidatar.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        verificar(await pg.evaluate("VO.dados.obter('vaga',6).estado") == "cancelada", "admin: vaga retirada")
        await pg.click("[data-sub-abas='vagas'] [data-sub='cancelada']")
        await pg.wait_for_timeout(300)
        await pg.click("[data-acao-admin='repor'][data-id='6']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Erro nosso.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        verificar(await pg.evaluate("VO.dados.obter('vaga',6).estado") == "aberta", "admin: vaga reposta")
        await nb.capturar(pg, "adm-vagas")

        # ── Denúncias: arquivar e atender ──
        await pg.click("[data-aba='denuncias']")
        await pg.wait_for_timeout(300)
        n = await pg.locator("[data-acao-admin='atender']").count()
        verificar(n >= 2, "admin: devia haver 2 denúncias por tratar, há %d" % n)
        await pg.click("[data-acao-admin='atender']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Vaga retirada e empresa avisada.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        await pg.click("[data-acao-admin='arquivar']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Sem razão aparente.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        await nb.capturar(pg, "adm-denuncias")
        await nb.sem_erros(pg, "empresas, vagas e denúncias")

        # ── Estatísticas, Pedidos e Registo ──
        for secao in ("estatisticas", "pedidos", "registo"):
            await pg.click("[data-aba='%s']" % secao)
            await pg.wait_for_timeout(300)
            verificar(await pg.is_visible("[data-zona='%s'] .vo-cartao, [data-zona='%s'] table" % (secao, secao)), "admin: secção " + secao)
        await nb.capturar(pg, "adm-estatisticas")
        await pg.click("[data-aba='pedidos']")
        await pg.wait_for_timeout(300)
        await pg.click("[data-acao-admin='fechar']")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Acesso passado ao novo recrutador.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(500)
        await pg.click("[data-aba='registo']")
        await pg.wait_for_timeout(300)
        t = await pg.inner_text("[data-zona='registo']")
        for trecho in ("Bloqueou", "Verificou", "Retirou", "Atendeu"):
            verificar(trecho in t, "registo sem " + trecho)
        await nb.sem_erros(pg, "estatísticas, pedidos e registo")

        # ── Separação de contas ──
        await sessao(pg, 1)
        await pg.goto(url("admin"), wait_until="networkidle")
        verificar("profissional/inicio" in pg.url, "profissional abriu o admin: " + pg.url)
        await sessao(pg, 13)
        await pg.goto(url("admin"), wait_until="networkidle")
        verificar("recrutador/inicio" in pg.url, "recrutador abriu o admin: " + pg.url)
        await sessao(pg, 17)
        await pg.goto(url("profissional/inicio"), wait_until="networkidle")
        verificar("/admin" in pg.url and "?" not in pg.url, "admin abriu o profissional: " + pg.url)
        await pg.goto(url("definicoes"), wait_until="networkidle")
        verificar("definicoes" in pg.url, "admin nas Definições")
        await nb.sem_erros(pg, "separação")
    finally:
        await terminar(nb)

    nb = await lancar(TELEMOVEL, "escuro")
    pg = await nb.pagina(sessao=17)
    try:
        await pg.goto(url("admin", "secao=empresas"), wait_until="networkidle")
        await sem_transbordo(pg, "admin no telemóvel")
        await nb.capturar(pg, "adm-empresas-movel")
        await nb.sem_erros(pg, "admin no telemóvel")
    finally:
        await terminar(nb)

    if PROBLEMAS:
        print("FALHAS (%d):" % len(PROBLEMAS))
        for p in PROBLEMAS:
            print("   ✗", p)
        sys.exit(1)
    print("Painel do admin: tudo passou.")


asyncio.run(main())
