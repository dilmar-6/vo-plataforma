""" ==========================================================================
    Percurso das páginas comuns (ferramenta de teste)
    O que trata: Definições (tema, avisos, contacto, palavra-passe, sugestões, transferência do
                 acesso, eliminar conta), Denunciar, e o acesso às páginas comuns por cada tipo.
    Onde é usado: python3 scripts/fluxo-comuns.py (servidor local em :8765)
    ======================================================================== """
import asyncio, sys, random
sys.path.insert(0, "scripts")
from vo_teste import lancar, terminar, verificar, problema, PROBLEMAS, TELEMOVEL, BASE


def url(rota, parametro=None):
    return BASE + "/paginas/" + rota + "/" + ("?" + parametro if parametro else "")


async def sessao(pg, uid):
    await pg.evaluate("localStorage.setItem('vo:sessao', JSON.stringify({utilizador_id: %d, iniciada_em: new Date().toISOString()}))" % uid)


async def main():
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina(sessao=1)
    try:
        await pg.goto(url("definicoes"), wait_until="networkidle")
        # Tema
        await pg.check("input[name='tema'][value='escuro']", force=True)
        await pg.wait_for_timeout(200)
        verificar(await pg.evaluate("document.documentElement.getAttribute('data-tema')") == "escuro", "definições: tema escuro não aplicado")
        verificar(await pg.evaluate("VO.conta.preferenciasDe(VO.dados.obter('utilizador',1)).tema") == "escuro", "definições: tema não guardado na conta")
        await pg.check("input[name='tema'][value='dispositivo']", force=True)
        await nb.capturar(pg, "com-definicoes")
        # Avisos
        cb = pg.locator("[data-avisos-opcoes] input[value='email']")
        await cb.uncheck(force=True)
        await pg.wait_for_timeout(150)
        verificar(await pg.evaluate("VO.conta.preferenciasDe(VO.dados.obter('utilizador',1)).avisos.email") is False, "definições: aviso por e-mail não guardado")
        await cb.check(force=True)
        verificar(await pg.is_hidden("[data-atalho='acesso']"), "definições: profissional não deve ver transferir o acesso")
        # Contacto: sem nada dá erro; com telefone guarda
        await pg.click("[data-editar='contacto']")
        await pg.fill("#email", "")
        await pg.click("#contacto-form button[type='submit']")
        await pg.wait_for_selector("#contacto-form .vo-erro-campo")
        await pg.fill("#email", "ana.domingos@gmail.com")
        await pg.fill("#telefone", "912345679")
        await pg.click("#contacto-form button[type='submit']")
        await pg.wait_for_selector("[data-alerta]:not([hidden]) .vo-alerta--sucesso")
        verificar("912345679" in await pg.inner_text("[data-zona='dados']"), "definições: telefone não aparece nos dados")
        verificar(await pg.is_visible("[data-avisos-opcoes] input[value='sms']:checked"), "definições: com telefone, SMS fica disponível e ligado")
        # Palavra-passe
        await pg.click("[data-editar='passe']")
        await pg.fill("#atual", "errada")
        await pg.fill("#nova", "OutraPalavra1")
        await pg.fill("#confirmar", "OutraPalavra1")
        await pg.click("#passe-form button[type='submit']")
        await pg.wait_for_selector("#passe-form .vo-erro-campo")
        await pg.fill("#atual", "BoasVindas26")
        await pg.click("#passe-form button[type='submit']")
        await pg.wait_for_selector("[data-alerta]:not([hidden]) .vo-alerta--sucesso")
        verificar(await pg.evaluate("VO.dados.obter('utilizador',1).palavra_passe") == "OutraPalavra1", "definições: palavra-passe não mudou")
        # Só um botão principal de cada vez
        n = await pg.locator("button.vo-botao--principal:visible").count()
        verificar(n <= 1, "definições: nunca mais do que 1 botão principal, há %d" % n)
        # Sugestão
        await pg.click("[data-editar='sugestao']")
        await pg.fill("#sugestao", "Gostava de filtrar vagas por salário.")
        await pg.click("#sugestao-form button[type='submit']")
        await pg.wait_for_timeout(300)
        verificar(await pg.is_hidden("#sugestao-form"), "definições: sugestão não foi enviada")
        await nb.sem_erros(pg, "definições")

        # ── Denunciar a partir de uma vaga ──
        await pg.goto(url("profissional/vagas/detalhe", "id=6"), wait_until="networkidle")
        await pg.click("text=Denunciar esta vaga")
        await pg.wait_for_load_state("networkidle")
        verificar("denunciar?tipo=vaga&id=6" in pg.url or "tipo=vaga" in pg.url, "denunciar: " + pg.url)
        verificar("Rececionista" in await pg.inner_text("[data-alvo]"), "denunciar: alvo")
        await pg.click("#denuncia-form button[type='submit']")
        await pg.wait_for_selector("#denuncia-form .vo-erro-campo")
        await pg.select_option("#motivo", "pedido_pagamento")
        await pg.fill("#descricao", "Pediu 5 000 Kz para garantir a entrevista.")
        await pg.click("#denuncia-form button[type='submit']")
        await pg.wait_for_selector("[data-zona='sucesso']:not([hidden])")
        verificar(await pg.locator("[data-zona='sucesso'] vo-mascote").count() == 0, "denunciar: não deve ter mascote")
        n = await pg.evaluate("VO.denuncias.listar(['pendente']).filter(function(d){ return d.tipo === 'vaga' && d.alvo_id === 6; }).length")
        verificar(n >= 1, "denunciar: não ficou registada")
        await nb.capturar(pg, "com-denunciar")
        await pg.goto(url("denunciar"), wait_until="networkidle")
        verificar("Nada a denunciar" in await pg.inner_text("main") or "nada a denunciar" in await pg.inner_text("main"), "denunciar sem alvo")
        await nb.sem_erros(pg, "denunciar")
    finally:
        await terminar(nb)

    # ── Recrutador: transferir o acesso ──
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina(sessao=13)
    try:
        await pg.goto(url("definicoes"), wait_until="networkidle")
        verificar(await pg.is_visible("[data-atalho='acesso']"), "definições do recrutador: ver transferir o acesso")
        await pg.click("[data-atalho='acesso']")
        await pg.click("[data-editar='acesso']")
        await pg.fill("#contacto_novo", "novo.rh@kubico.ao")
        await pg.fill("#motivo", "Deixei de trabalhar na empresa.")
        await pg.click("#acesso-form button[type='submit']")
        await pg.wait_for_selector("[data-alerta]:not([hidden]) .vo-alerta--sucesso")
        n = await pg.evaluate("VO.admin.pedidos('pendente').filter(function(p){ return p.tipo === 'transferencia'; }).length")
        verificar(n >= 1, "transferência: pedido não registado")
        await sessao(pg, 17)
        await pg.goto(url("definicoes"), wait_until="networkidle")
        itens = await pg.eval_on_selector_all("vo-menu .vo-menu__lista a", "els => els.map(e => e.textContent.trim())")
        verificar("Utilizadores" in itens, "definições do admin: menu do admin")
        await pg.goto(url("denunciar", "tipo=empresa&id=1"), wait_until="networkidle")
        verificar("Kubico" in await pg.inner_text("[data-alvo]"), "denunciar empresa (admin)")
        await nb.sem_erros(pg, "recrutador e admin nas páginas comuns")
    finally:
        await terminar(nb)

    # ── Terminar sessão e voltar: não reabre ──
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina(sessao=1)
    try:
        await pg.goto(url("definicoes"), wait_until="networkidle")
        await pg.click("[data-sair]")
        await pg.wait_for_load_state("networkidle")
        verificar("login" in pg.url, "terminar sessão nas definições: " + pg.url)
        await pg.go_back()
        await pg.wait_for_load_state("networkidle")
        verificar("login" in pg.url, "voltar reabriu as definições: " + pg.url)
        await nb.sem_erros(pg, "fim de sessão nas definições")
    finally:
        await terminar(nb)

    if PROBLEMAS:
        print("FALHAS (%d):" % len(PROBLEMAS))
        for p in PROBLEMAS:
            print("   ✗", p)
        sys.exit(1)
    print("Páginas comuns: tudo passou.")


asyncio.run(main())
