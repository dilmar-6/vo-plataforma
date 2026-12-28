""" ==========================================================================
    Percurso do ambiente do profissional (ferramenta de teste)
    O que trata: entrada do site, login real, Início, Vagas, ficha de vaga, candidatura,
                 candidaturas e entrevista, notificações, Perfil, perfil público, empresa,
                 seguir, fim de sessão e o botão de voltar.
    Onde é usado: python3 scripts/fluxo-ambiente.py (servidor local em :8765)
    ======================================================================== """
import asyncio, sys
sys.path.insert(0, "scripts")
from vo_teste import lancar, terminar, verificar, problema, PROBLEMAS, TELEMOVEL, COMPUTADOR, BASE

ANA = ("ana.domingos@gmail.com", "BoasVindas26")


def url(rota, parametro=None):
    return BASE + "/paginas/" + rota + "/" + ("?" + parametro if parametro else "")


async def sem_transbordo(pg, onde):
    largura = await pg.evaluate("document.documentElement.scrollWidth")
    tela = await pg.evaluate("window.innerWidth")
    verificar(largura <= tela + 1, onde + ": a página desliza ao lado (%d > %d)" % (largura, tela))


async def entrar(nb, tema="claro", dispositivo=None):
    nb2 = await lancar(dispositivo or TELEMOVEL, tema)
    pg = await nb2.pagina()
    await pg.goto(url("login"), wait_until="networkidle")
    await pg.fill("input[name='email']", ANA[0])
    await pg.fill("input[name='palavra_passe']", ANA[1])
    await pg.click("button[type='submit']")
    await pg.wait_for_load_state("networkidle")
    verificar("profissional/inicio" in pg.url, "login: foi para " + pg.url)
    return nb2, pg


async def main():
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina()
    try:
        # ── Entrada do site: sem sessão vai para o login; com sessão, para o Início ──
        await pg.goto(BASE + "/index.html", wait_until="networkidle")
        verificar("login" in pg.url, "entrada sem sessão: foi para " + pg.url)
        await pg.evaluate("localStorage.setItem('vo:sessao', JSON.stringify({utilizador_id: 1, iniciada_em: new Date().toISOString()}))")
        await pg.goto(BASE + "/index.html", wait_until="networkidle")
        verificar("profissional/inicio" in pg.url, "entrada com sessão: foi para " + pg.url)
        await nb.sem_erros(pg, "entrada")
    finally:
        await terminar(nb)

    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina(sessao=1)
    try:
        # ── Início ──
        await pg.goto(url("profissional/inicio"), wait_until="networkidle")
        verificar(await pg.is_visible("[data-zona='perfil'] .vo-progresso"), "início: barra do perfil")
        por = await pg.inner_text("[data-zona='perfil'] .vo-progresso__valor")
        verificar(por.strip() == "90%", "início: perfil devia estar 90% (sem foto nem CV), está " + por)
        verificar(await pg.is_visible("[data-zona='vagas'] .vo-cartao"), "início: vagas sugeridas")
        verificar(await pg.is_visible("[data-zona='candidaturas'] .vo-item"), "início: candidaturas")
        verificar("Olá, Ana" in await pg.inner_text("main h1"), "início: saudação com o nome")
        await sem_transbordo(pg, "início")
        await nb.capturar(pg, "amb-inicio")
        await nb.sem_erros(pg, "início")

        # ── Vagas: pesquisa, filtro e abas ──
        await pg.goto(url("profissional/vagas"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-cartao").count()
        verificar(n == 4, "vagas: devia haver 4 abertas, há %d" % n)
        await pg.fill("#termo", "hotel")
        await pg.wait_for_timeout(700)
        n = await pg.locator("[data-zona='lista'] .vo-cartao").count()
        verificar(n == 1, "vagas: 'hotel' devia dar 1, deu %d" % n)
        await pg.fill("#termo", "zzzz")
        await pg.wait_for_timeout(700)
        verificar("Não encontrámos nada" in await pg.inner_text("[data-zona='lista']"), "vagas: sem resultados")
        await pg.goto(url("profissional/vagas", "filtro=empresas"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-cartao").count()
        verificar(n == 2, "empresas: devia haver 2 verificadas, há %d" % n)
        await pg.goto(url("profissional/vagas", "filtro=profissionais"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-cartao").count()
        verificar(n >= 7, "profissionais: devia haver 7 ou mais, há %d" % n)
        await nb.sem_erros(pg, "vagas")

        # ── Ficha de vaga e candidatura ──
        await pg.goto(url("profissional/vagas/detalhe", "id=6"), wait_until="networkidle")
        verificar("Rececionista" in await pg.inner_text("main h1"), "vaga: título")
        verificar("Nunca pague para se candidatar" in await pg.inner_text("main"), "vaga: aviso de nunca pagar")
        await nb.capturar(pg, "amb-vaga")
        await sem_transbordo(pg, "vaga")
        await pg.click("text=Candidatar-se")
        await pg.wait_for_load_state("networkidle")
        verificar("candidatar" in pg.url, "candidatar: foi para " + pg.url)
        await pg.click("#candidatura-form button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        verificar(await pg.is_visible("#candidatura-form button[type='submit']"), "candidatar: formulário continua")
        await pg.fill("textarea[name='apresentacao']", "Trabalho há três anos na receção de um hotel em Luanda e gosto de receber bem quem chega.")
        await pg.fill("input[name='inicio']", "2027-02-01")
        await pg.click("#candidatura-form button[type='submit']")
        await pg.wait_for_selector("[data-zona='sucesso']:not([hidden]) .vo-estado--sucesso")
        verificar("Candidatura enviada" in await pg.inner_text("[data-zona='sucesso']"), "candidatar: confirmação")
        await nb.capturar(pg, "amb-candidatura-enviada")
        await pg.click("[data-zona='sucesso'] a")
        await pg.wait_for_load_state("networkidle")
        verificar("candidaturas" in pg.url and "?" not in pg.url, "após enviar: foi para " + pg.url)
        n = await pg.locator("[data-zona='lista'] .vo-item").count()
        verificar(n == 5, "candidaturas: devia haver 5, há %d" % n)
        await nb.capturar(pg, "amb-candidaturas")
        await nb.sem_erros(pg, "candidatura")

        # ── Entrevista: aceitar ──
        await pg.goto(url("profissional/candidaturas/detalhe", "id=1"), wait_until="networkidle")
        verificar(await pg.is_visible("[data-entrevista-aceitar]"), "entrevista: botão de aceitar")
        await nb.capturar(pg, "amb-candidatura-detalhe")
        await pg.click("[data-entrevista-aceitar]")
        await pg.wait_for_timeout(400)
        etiqueta = await pg.inner_text(".vo-entrevista .vo-etiqueta")
        verificar("Aceite" in etiqueta, "entrevista: devia ficar aceite, está " + etiqueta)
        verificar(await pg.is_visible("[data-entrevista-cancelar]"), "entrevista confirmada: falta cancelar")
        await nb.sem_erros(pg, "entrevista")

        # ── Entrevista: propor outra data (Adão, sessão 5) ──
        await pg.evaluate("localStorage.setItem('vo:sessao', JSON.stringify({utilizador_id: 5, iniciada_em: new Date().toISOString()}))")
        await pg.goto(url("profissional/candidaturas/detalhe", "id=7"), wait_until="networkidle")
        await nb.capturar(pg, "amb-contraproposta")

        # ── Notificações ──
        await pg.evaluate("localStorage.setItem('vo:sessao', JSON.stringify({utilizador_id: 1, iniciada_em: new Date().toISOString()}))")
        await pg.goto(url("profissional/notificacoes"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-item").count()
        verificar(n >= 4, "notificações: devia haver 4 ou mais, há %d" % n)
        await nb.capturar(pg, "amb-notificacoes")
        await pg.click("[data-marcar-todas]")
        await pg.wait_for_timeout(300)
        verificar(await pg.is_hidden("[data-marcar-todas]"), "notificações: marcar todas")
        await nb.sem_erros(pg, "notificações")

        # ── Perfil: ver, editar a apresentação, acrescentar experiência ──
        await pg.goto(url("profissional/perfil"), wait_until="networkidle")
        verificar("Ana Domingos" in await pg.inner_text("[data-zona='perfil']"), "perfil: topo")
        await nb.capturar(pg, "amb-perfil")
        await pg.click("[data-editar='experiencia']")
        await pg.fill("#experiencia-funcao", "Técnico de Redes")
        await pg.click("[data-formulario='experiencia'] button[type='submit']")
        await pg.wait_for_selector("[data-formulario='experiencia'] .vo-erro-campo")
        await pg.select_option("#experiencia-tipo", "freelance")
        await pg.fill("#experiencia-inicio", "2024-03")
        await pg.click("[data-formulario='experiencia'] button[type='submit']")
        await pg.wait_for_timeout(400)
        verificar("Técnico de Redes" in await pg.inner_text("[data-vista='experiencia']"), "perfil: experiência guardada")
        await nb.capturar(pg, "amb-perfil-edicao")
        await nb.sem_erros(pg, "perfil")

        # ── Perfil público e empresa ──
        await pg.goto(url("profissional/perfil/publico", "id=1"), wait_until="networkidle")
        verificar("Técnico de Redes" in await pg.inner_text("[data-zona='perfil']"), "perfil público: experiência")
        verificar("ana.domingos@gmail.com" not in await pg.inner_text("main"), "perfil público: e-mail não pode aparecer")
        await pg.goto(url("profissional/perfil/publico", "id=5"), wait_until="networkidle")
        verificar("Adão Kamulete" in await pg.inner_text("main h1"), "perfil público de outra pessoa")
        await nb.capturar(pg, "amb-perfil-publico")
        await pg.goto(url("profissional/empresa", "id=1"), wait_until="networkidle")
        verificar("Kubico" in await pg.inner_text("main h1"), "empresa: nome")
        seguir = pg.locator("[data-zona='empresa'] [data-acao='seguir'], [data-zona='empresa'] [data-acao='deixar-seguir']")
        antes = await seguir.inner_text()
        await seguir.click()
        await pg.wait_for_timeout(200)
        depois = await seguir.inner_text()
        verificar(antes != depois, "empresa: seguir (%s → %s)" % (antes, depois))
        await nb.capturar(pg, "amb-empresa")
        await nb.sem_erros(pg, "empresa e perfil público")

        await nb.sem_erros(pg, "empresa e perfil público")
    finally:
        await terminar(nb)

    # ── Tema escuro e computador ──
    nb, pg = await entrar(nb, "escuro", COMPUTADOR)
    try:
        await nb.capturar(pg, "amb-inicio-escuro-pc")
        await pg.goto(url("profissional/vagas"), wait_until="networkidle")
        await sem_transbordo(pg, "vagas no computador")
        await nb.capturar(pg, "amb-vagas-escuro-pc")
        await pg.goto(url("profissional/perfil"), wait_until="networkidle")
        await nb.capturar(pg, "amb-perfil-escuro-pc")
        await nb.sem_erros(pg, "escuro no computador")

        # ── Fim de sessão: o botão de voltar não reabre a área ──
        await pg.click("[data-menu-sair]")
        await pg.wait_for_load_state("networkidle")
        verificar("login" in pg.url, "terminar sessão: foi para " + pg.url)
        await pg.go_back()
        await pg.wait_for_load_state("networkidle")
        verificar("login" in pg.url, "voltar depois de sair reabriu a área: " + pg.url)
        await nb.sem_erros(pg, "fim de sessão")
    finally:
        await terminar(nb)

    if PROBLEMAS:
        print("FALHAS (%d):" % len(PROBLEMAS))
        for p in PROBLEMAS:
            print("   ✗", p)
        sys.exit(1)
    print("Percurso do ambiente do profissional: tudo passou.")


asyncio.run(main())
