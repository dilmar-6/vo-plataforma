""" ==========================================================================
    Percurso do registo até ao fim dos passos do profissional (ferramenta de teste)
    O que trata: registo por telefone, código errado e certo, tipo de conta, os 13 passos,
                 "Voltar" sem perder dados, separação de contas e fim de sessão.
    Onde é usado: python3 scripts/fluxo-profissional.py (servidor local em :8765)
    ======================================================================== """
import asyncio, sys
sys.path.insert(0, "scripts")
from vo_teste import lancar, terminar, verificar, problema, PROBLEMAS, TELEMOVEL


async def main():
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina()
    try:
        # ── Login: erro genérico, conta por confirmar, conta suspensa ──
        await pg.goto(nb_url("login"), wait_until="networkidle")
        await pg.click("input[name='metodo'][value='telefone']")
        await pg.fill("input[name='telefone']", "923000111")
        await pg.fill("input[name='palavra_passe']", "errada")
        await pg.click("button[type='submit']")
        await pg.wait_for_selector("[data-alerta] .vo-alerta--erro")
        texto = await pg.inner_text("[data-alerta]")
        verificar("Dados de acesso incorretos" in texto, "login: erro deve ser 'Dados de acesso incorretos': " + texto)
        for telefone, esperado in (("923334455", "confirmar"), ("923445566", "suspensa"), ("923456789", "inicio")):
            await pg.fill("input[name='telefone']", telefone)
            await pg.fill("input[name='palavra_passe']", "BoasVindas26")
            await pg.click("button[type='submit']")
            await pg.wait_for_load_state("networkidle")
            verificar(esperado in pg.url, "login " + telefone + ": foi para " + pg.url)
            if esperado != "inicio":
                await nb.capturar(pg, "fluxo-" + esperado)
                await pg.goto(nb_url("login"), wait_until="networkidle")
                await pg.click("input[name='metodo'][value='telefone']")
        # (Saiu com sucesso como Marta. O teste de "terminar sessão" está em fluxo-ambiente.py.)
        await pg.evaluate("localStorage.removeItem('vo:sessao')")

        # ── Registo por telefone ──
        await pg.goto(nb_url("registo"), wait_until="networkidle")
        await pg.wait_for_selector("[data-outra-conta]")
        await nb.capturar(pg, "fluxo-registo-a-meio")
        await pg.click("[data-outra-conta]")
        await pg.wait_for_selector("input[name='telefone']")
        await pg.click("input[name='metodo'][value='telefone']")
        await pg.fill("input[name='telefone']", "912345678")
        await pg.fill("input[name='palavra_passe']", "PalavraNova1")
        await pg.check("input[name='termos']")
        await pg.check("input[name='maior18']")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("registo/confirmar" in pg.url, "registo: foi para " + pg.url)
        await nb.capturar(pg, "fluxo-confirmar")
        # Trocar de opção não apaga o que foi escrito
        await pg.fill("input[name='codigo']", "000000")
        await pg.click("#confirmar-form button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        await pg.fill("input[name='codigo']", "482913")
        await pg.click("#confirmar-form button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("registo/tipo" in pg.url, "código certo: foi para " + pg.url)
        await nb.capturar(pg, "fluxo-tipo")
        await pg.click("#tipo-form button[type='submit']")  # sem escolher: aviso
        await pg.wait_for_selector("[data-alerta] .vo-alerta--aviso")
        await pg.check("input[name='tipo'][value='profissional']")
        await pg.click("#tipo-form button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("profissional/passos/1" in pg.url, "tipo: foi para " + pg.url)
        await nb.capturar(pg, "fluxo-passo-1")

        # ── Passo 2: nome; nome de utilizador já existente avisa ──
        await pg.click("[data-passo-saltar]")
        await pg.wait_for_load_state("networkidle")
        await pg.fill("input[name='nome']", "Benvindo Quissanga")
        await pg.fill("input[name='nome_utilizador']", "ana_domingos")
        await pg.wait_for_selector("[data-aviso-nome] .vo-alerta--aviso")
        await nb.capturar(pg, "fluxo-passo-2-aviso")
        await pg.fill("input[name='nome_utilizador']", "benvindo_quissanga")
        await pg.wait_for_timeout(500)
        verificar(await pg.is_hidden("[data-aviso-nome]"), "aviso do nome não desapareceu")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/3" in pg.url, "passo 2: foi para " + pg.url)

        # ── Passo 3: menor de 18 não avança ──
        # A véspera dos 18 anos: ainda menor de idade (amanhã faz 18)
        vespera = __import__("datetime").date.today().replace(year=__import__("datetime").date.today().year - 18) + __import__("datetime").timedelta(days=1)
        await pg.select_option("#nascimento-dia", str(vespera.day))
        await pg.select_option("#nascimento-mes", str(vespera.month))
        await pg.select_option("#nascimento-ano", str(vespera.year))
        await pg.click("button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        verificar("18 anos" in await pg.inner_text(".vo-erro-campo"), "menor de idade avançou")
        await pg.select_option("#nascimento-dia", "12"); await pg.select_option("#nascimento-mes", "8"); await pg.select_option("#nascimento-ano", "1999")
        await nb.capturar(pg, "fluxo-passo-3")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/4" in pg.url, "passo 3: foi para " + pg.url)

        # Voltar (4 → 3 → 2) não perde dados
        await pg.click("[data-passo-voltar]")
        await pg.wait_for_load_state("networkidle")
        await pg.click("[data-passo-voltar]")
        await pg.wait_for_load_state("networkidle")
        valor = await pg.input_value("input[name='nome']")
        verificar(valor == "Benvindo Quissanga", "voltar perdeu o nome: " + valor)
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")

        # ── Passo 4: município depende da província ──
        await pg.select_option("#provincia", "Huambo")
        municipios = await pg.eval_on_selector_all("#municipio option", "ops => ops.map(o => o.value)")
        verificar("Caála" in municipios and len(municipios) == 18, "municípios do Huambo errados: " + str(len(municipios)))
        await pg.select_option("#municipio", "Caála")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")

        # ── Passo 5: área (seletor inteligente) ──
        await pg.click(".vo-seletor__opcao:has-text('Tecnologia')")
        await nb.capturar(pg, "fluxo-passo-5")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/6" in pg.url, "passo 5: foi para " + pg.url)

        # ── Passo 6: profissão, com "Outra" e pesquisa ──
        await pg.click("[data-outra]")
        await pg.fill("[data-pesquisa]", "programa")
        await pg.click(".vo-seletor__linha[data-valor]:has-text('Programador')")
        await nb.capturar(pg, "fluxo-passo-6-lista")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/7" in pg.url, "passo 6: foi para " + pg.url)

        # ── Passo 7: formação sim → nível e curso ──
        await pg.click("button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        await pg.check("input[name='tem_formacao'][value='sim']", force=True)
        verificar(await pg.is_visible("#nivel"), "nível não apareceu")
        await pg.select_option("#nivel", "licenciatura")
        await pg.fill("input[name='curso']", "Engenharia Informática")
        await nb.capturar(pg, "fluxo-passo-7")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/8" in pg.url, "passo 7: foi para " + pg.url)

        # ── Passo 8, 10: escolhas simples ──
        await pg.check("input[name='anos_experiencia'][value='1_2']", force=True)
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")

        # ── Passo 9: várias habilidades, e uma escrita à mão ──
        await pg.click(".vo-seletor__opcao:has-text('Redes')")
        await pg.click("[data-outra]")
        await pg.fill("[data-pesquisa]", "kwanzas")
        await pg.wait_for_selector("[data-adicionar-botao]:not([hidden])", state="attached")
        await pg.click("[data-adicionar-botao]")
        verificar("Kwanzas" in await pg.inner_text("[data-escolhidos]"), "habilidade nova não ficou selecionada")
        await nb.capturar(pg, "fluxo-passo-9")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/10" in pg.url, "passo 9: foi para " + pg.url)
        await pg.check("input[name='disponibilidade'][value='freelance']", force=True)
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")

        # ── Passo 11: vagas que quer ver ──
        await pg.click(".vo-seletor__opcao:has-text('Técnico de Suporte Informático')")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/12" in pg.url, "passo 11: foi para " + pg.url)

        # ── Passo 12: empresas a seguir ──
        await nb.capturar(pg, "fluxo-passo-12")
        await pg.click("[data-passo-saltar]")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/13" in pg.url, "passo 12: foi para " + pg.url)
        await nb.capturar(pg, "fluxo-passo-13")
        resumo = await pg.inner_text("[data-resumo]")
        for trecho in ("Benvindo Quissanga", "Programador", "Engenharia Informática", "Caála, Huambo"):
            verificar(trecho in resumo, "resumo sem " + trecho)

        # ── Separação: profissional no endereço do recrutador volta ao seu passo ──
        await pg.goto(nb_url("recrutador/inicio"), wait_until="networkidle")
        verificar("profissional/passos/" in pg.url, "profissional abriu área do recrutador: " + pg.url)
        await pg.goto(nb_url("admin"), wait_until="networkidle")
        verificar("profissional/passos/" in pg.url, "profissional abriu admin: " + pg.url)

        # ── Entrar na VO ──
        await pg.goto(nb_url("profissional/passos/13"), wait_until="networkidle")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("profissional/inicio" in pg.url, "Entrar na VO: foi para " + pg.url)
        await nb.sem_erros(pg, "fim")
    finally:
        await terminar(nb)
    if PROBLEMAS:
        print("FALHAS (%d):" % len(PROBLEMAS))
        sys.exit(1)
    print("Percurso do profissional: tudo passou.")


def nb_url(rota):
    return "http://localhost:8765/paginas/" + rota + "/index.html"


def ano_atual():
    import datetime
    return datetime.date.today().year


asyncio.run(main())
