""" ==========================================================================
    Percurso do ambiente do recrutador (ferramenta de teste)
    O que trata: Início (verificada e por verificar), vagas (lista, criar, ficha), candidatos
                 (lista e ficha, marcar entrevista, decisões), entrevistas (contraproposta),
                 Perfil, notificações e separação de contas.
    Onde é usado: python3 scripts/fluxo-recrutador.py (servidor local em :8765)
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
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina(sessao=13)
    try:
        # ── Início (empresa verificada) ──
        await pg.goto(url("recrutador/inicio"), wait_until="networkidle")
        t = await pg.inner_text("main")
        verificar("Empresa verificada" in t, "início: estado da verificação")
        verificar(await pg.is_visible("[data-zona='sugestoes'] .vo-cartao"), "início: sugestões de profissionais")
        await pg.click("[data-link-nova]")
        await pg.wait_for_load_state("networkidle")
        verificar("vagas/nova" in pg.url, "início: criar vaga foi para " + pg.url)
        await pg.go_back(); await pg.wait_for_load_state("networkidle")
        await nb.capturar(pg, "rec-inicio")
        await nb.sem_erros(pg, "início")

        # ── Vagas: lista e abas ──
        await pg.goto(url("recrutador/vagas"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-cartao").count()
        verificar(n == 4, "vagas: devia haver 4, há %d" % n)
        await pg.goto(url("recrutador/vagas", "filtro=aberta"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-cartao").count()
        verificar(n == 2, "vagas abertas: devia haver 2, há %d" % n)
        await nb.capturar(pg, "rec-vagas")

        # ── Criar vaga: validação e publicação ──
        await pg.goto(url("recrutador/vagas/nova"), wait_until="networkidle")
        await pg.click("#vaga-form button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        await pg.fill("#titulo", "Desenhador Gráfico")
        await pg.fill("#descricao", "Criação de peças visuais para clientes e para as redes da empresa. Trabalho em equipa com a área comercial.")
        await pg.fill("#requisito-1", "Portfólio de trabalhos feitos")
        await pg.check("input[name='importante']")
        await pg.click("[data-requisito-novo]")
        await pg.fill("#requisito-2", "Domínio de ferramentas de desenho digital")
        await pg.fill("#numero_vagas", "1")
        await pg.select_option("#provincia", "Luanda")
        await pg.select_option("#municipio", "Ingombota")
        await pg.select_option("#regime", "hibrido")
        await pg.select_option("#contrato", "efetivo")
        await pg.fill("#salario", "180000")
        await nb.capturar(pg, "rec-vaga-nova")
        await pg.click("#vaga-form button[type='submit']")
        await pg.wait_for_selector("[data-zona='sucesso']:not([hidden]) .vo-estado--sucesso")
        verificar("Vaga publicada" in await pg.inner_text("[data-zona='sucesso']"), "vaga nova: publicada")
        await pg.click("[data-zona='sucesso'] a")
        await pg.wait_for_load_state("networkidle")
        verificar("Desenhador Gráfico" in await pg.inner_text("main h1"), "vaga nova: ficha")
        verificar(await pg.is_visible("[data-cancelar]"), "vaga aberta: cancelar")
        nova = pg.url.split("id=")[1]
        await nb.sem_erros(pg, "vaga nova")

        # ── Editar requisitos dentro das 48 horas ──
        await pg.click("text=Editar vaga")
        await pg.wait_for_load_state("networkidle")
        verificar("editar" not in pg.url, "editar: " + pg.url)
        await pg.fill("#requisito-2", "Domínio de ferramentas de desenho digital e de edição de imagem")
        await pg.click("#vaga-form button[type='submit']")
        await pg.wait_for_selector("[data-zona='sucesso']:not([hidden])")
        verificar("Alterações guardadas" in await pg.inner_text("[data-zona='sucesso']"), "editar: guardado")

        # ── Candidatos: lista, filtros e ficha ──
        await pg.goto(url("recrutador/candidatos"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-item").count()
        verificar(n == 6, "candidatos: devia haver 6, há %d" % n)
        await pg.select_option("#estado", "aprovada")
        await pg.wait_for_timeout(500)
        n = await pg.locator("[data-zona='lista'] .vo-item").count()
        verificar(n == 1, "candidatos aprovados: devia haver 1, há %d" % n)
        await nb.capturar(pg, "rec-candidatos")
        await pg.goto(url("recrutador/candidatos/detalhe", "id=2"), wait_until="networkidle")
        et = await pg.inner_text(".vo-ficha__cabecalho .vo-etiqueta")
        verificar("Em análise" in et, "candidatura: estado em análise, está " + et)
        verificar("Ver CV" not in await pg.inner_text("main"), "candidatura sem CV: não deve haver ver CV")
        await nb.capturar(pg, "rec-candidato")

        # ── Marcar entrevista a partir da ficha ──
        await pg.click("text=Marcar entrevista")
        await pg.wait_for_load_state("networkidle")
        verificar("entrevistas/nova" in pg.url, "marcar entrevista: " + pg.url)
        await pg.click("#entrevista-form button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        await pg.fill("#morada_ou_ligacao", "Rua Rainha Ginga, 12, Ingombota, Luanda")
        await nb.capturar(pg, "rec-entrevista-nova")
        await pg.click("#entrevista-form button[type='submit']")
        await pg.wait_for_selector("[data-zona='sucesso']:not([hidden])")
        verificar("Entrevista marcada" in await pg.inner_text("[data-zona='sucesso']"), "entrevista: marcação")
        await pg.click("[data-zona='sucesso'] a")
        await pg.wait_for_load_state("networkidle")
        verificar("Entrevista proposta" in await pg.inner_text(".vo-ficha__cabecalho .vo-etiqueta"), "entrevista: estado da candidatura")
        await nb.sem_erros(pg, "entrevista")

        # ── Aprovar ──
        await pg.click("[data-aprovar]")
        await pg.wait_for_selector("dialog[open]")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(400)
        verificar("Aprovada" in await pg.inner_text(".vo-ficha__cabecalho .vo-etiqueta"), "aprovar")
        await nb.sem_erros(pg, "aprovar")

        # ── Não selecionar (com motivo) ──
        await pg.goto(url("recrutador/candidatos/detalhe", "id=8"), wait_until="networkidle")
        await nb.capturar(pg, "rec-candidato-cv")
        await pg.goto(url("recrutador/candidatos/detalhe", "id=1"), wait_until="networkidle")
        await pg.click("[data-nao-selecionar]")
        await pg.wait_for_selector("dialog[open]")
        await pg.fill("dialog[open] textarea", "Nesta fase procurávamos mais experiência com redes.")
        await pg.click("dialog[open] button[type='submit']")
        await pg.wait_for_timeout(400)
        verificar("Não selecionada" in await pg.inner_text(".vo-ficha__cabecalho .vo-etiqueta"), "não selecionar")
        await nb.sem_erros(pg, "não selecionar")

        # ── Contraproposta: aceitar (candidatura 7, Adão) ──
        await pg.goto(url("recrutador/candidatos/detalhe", "id=7"), wait_until="networkidle")
        verificar(await pg.is_visible("[data-aceitar-contraproposta]"), "contraproposta: aceitar")
        await nb.capturar(pg, "rec-contraproposta")
        await pg.click("[data-aceitar-contraproposta]")
        await pg.wait_for_timeout(400)
        verificar("Contraproposta aceite" in await pg.inner_text(".vo-entrevista .vo-etiqueta"), "contraproposta aceite: estado da entrevista")
        await nb.sem_erros(pg, "contraproposta")

        # ── Entrevistas: lista e abas ──
        await pg.goto(url("recrutador/entrevistas", "filtro=confirmada"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-item").count()
        verificar(n >= 1, "entrevistas confirmadas: devia haver pelo menos 1, há %d" % n)
        await nb.capturar(pg, "rec-entrevistas")

        # ── Perfil e notificações ──
        await pg.goto(url("recrutador/perfil"), wait_until="networkidle")
        verificar("Kubico" in await pg.inner_text("main h1"), "perfil: nome da empresa")
        await nb.capturar(pg, "rec-perfil")
        await pg.goto(url("recrutador/notificacoes"), wait_until="networkidle")
        n = await pg.locator("[data-zona='lista'] .vo-item").count()
        verificar(n >= 3, "notificações do recrutador: devia haver 3 ou mais, há %d" % n)
        await nb.capturar(pg, "rec-notificacoes")
        await nb.sem_erros(pg, "perfil e notificações")

        # ── Separação de contas ──
        await pg.goto(url("profissional/inicio"), wait_until="networkidle")
        verificar("recrutador/inicio" in pg.url, "recrutador abriu área do profissional: " + pg.url)
        await pg.goto(url("admin"), wait_until="networkidle")
        verificar("recrutador/inicio" in pg.url or "404" in (await pg.title()), "recrutador abriu admin: " + pg.url)
        await sessao(pg, 1)
        await pg.goto(url("recrutador/inicio"), wait_until="networkidle")
        verificar("profissional/inicio" in pg.url, "profissional abriu área do recrutador: " + pg.url)
        await nb.sem_erros(pg, "separação")
    finally:
        await terminar(nb)

    # ── Recrutador por verificar: prepara vagas, mas não publica ──
    nb = await lancar(COMPUTADOR, "escuro")
    pg = await nb.pagina(sessao=15)
    try:
        await pg.goto(url("recrutador/inicio"), wait_until="networkidle")
        t = await pg.inner_text("main")
        verificar("Verificação em curso" in t, "por verificar: estado no Início")
        await pg.goto(url("recrutador/vagas/nova"), wait_until="networkidle")
        verificar("Guardar vaga preparada" in await pg.inner_text("[data-rotulo-enviar]"), "por verificar: botão de guardar preparada")
        await pg.fill("#titulo", "Professor de Inglês")
        await pg.fill("#descricao", "Aulas de inglês para o ensino secundário, com planificação e acompanhamento dos alunos.")
        await pg.fill("#requisito-1", "Formação em inglês ou experiência de ensino")
        await pg.fill("#numero_vagas", "2")
        await pg.select_option("#provincia", "Huambo")
        await pg.select_option("#municipio", "Caála")
        await pg.select_option("#regime", "presencial")
        await pg.select_option("#contrato", "termo_certo")
        await pg.click("#vaga-form button[type='submit']")
        await pg.wait_for_selector("[data-zona='sucesso']:not([hidden])")
        verificar("Vaga preparada" in await pg.inner_text("[data-zona='sucesso']"), "por verificar: vaga preparada")
        await nb.capturar(pg, "rec-vaga-preparada-pc")
        await pg.click("[data-zona='sucesso'] a")
        await pg.wait_for_load_state("networkidle")
        verificar(not await pg.is_visible("[data-publicar]"), "por verificar: não pode publicar")
        await nb.capturar(pg, "rec-vaga-rascunho-pc")
        await nb.sem_erros(pg, "por verificar")
    finally:
        await terminar(nb)

    if PROBLEMAS:
        print("FALHAS (%d):" % len(PROBLEMAS))
        for p in PROBLEMAS:
            print("   ✗", p)
        sys.exit(1)
    print("Percurso do recrutador: tudo passou.")


asyncio.run(main())
