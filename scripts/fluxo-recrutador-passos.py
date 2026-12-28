""" ==========================================================================
    Percurso do registo até ao fim dos passos do recrutador (ferramenta de teste)
    O que trata: registo "Quero recrutar", os 7 passos da empresa, o envio para verificação
                 e a chegada ao Início do recrutador.
    Onde é usado: python3 scripts/fluxo-recrutador-passos.py (servidor local em :8765)
    ======================================================================== """
import asyncio, sys, datetime
sys.path.insert(0, "scripts")
from vo_teste import lancar, terminar, verificar, problema, PROBLEMAS, TELEMOVEL, BASE

import random
TELEFONE = "9" + str(random.randint(10000000, 99999999))


def url(rota):
    return BASE + "/paginas/" + rota + "/"


async def main():
    nb = await lancar(TELEMOVEL, "claro")
    pg = await nb.pagina()
    try:
        # ── Registo por telefone, escolha "Quero recrutar" ──
        await pg.goto(url("registo"), wait_until="networkidle")
        await pg.wait_for_selector("input[name='email']")
        await pg.click("input[name='metodo'][value='telefone']")
        await pg.fill("input[name='telefone']", TELEFONE)
        await pg.fill("input[name='palavra_passe']", "EmpresaNova1")
        await pg.check("input[name='termos']")
        await pg.check("input[name='maior18']")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("registo/confirmar" in pg.url, "registo: " + pg.url)
        await pg.fill("input[name='codigo']", "482913")
        await pg.click("#confirmar-form button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        await pg.check("input[name='tipo'][value='recrutador']")
        await pg.click("#tipo-form button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("recrutador/passos/1" in pg.url, "tipo: " + pg.url)
        await nb.capturar(pg, "rp-1")

        # ── Passo 1: logótipo, salta ──
        await pg.click("[data-passo-saltar]")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/2" in pg.url, "passo 1: " + pg.url)

        # ── Passo 2: nome e NIF (errado e certo) ──
        await pg.fill("input[name='nome']", "Doce Mel, Lda.")
        await pg.fill("input[name='nif']", "12345")
        await pg.click("button[type='submit']")
        await pg.wait_for_selector(".vo-erro-campo")
        await pg.fill("input[name='nif']", "541799000")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/3" in pg.url, "passo 2: " + pg.url)

        # ── Passo 3: área ──
        await pg.click("[data-outra]")
        await pg.click(".vo-seletor__linha[data-valor]:has-text('Hotelaria')")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/4" in pg.url, "passo 3: " + pg.url)

        # ── Passo 4: província e município ──
        await pg.select_option("#provincia", "Benguela")
        await pg.select_option("#municipio", "Benguela")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/5" in pg.url, "passo 4: " + pg.url)

        # ── Passo 5: nome e contacto (e-mail) ──
        await pg.fill("input[name='nome_recrutador']", "Marta Bengui")
        # o sistema lembra a última escolha (telefone, no registo): trocar não apaga nada
        await pg.click("input[name='metodo'][value='email']")
        await pg.fill("input[name='email']", "marta@docemel.ao")
        await nb.capturar(pg, "rp-5")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/6" in pg.url, "passo 5: " + pg.url)

        # ── Passo 6: profissionais (várias) ──
        await pg.click(".vo-seletor__opcao:has-text('Cozinheiro')")
        await pg.click(".vo-seletor__opcao:has-text('Rececionista')")
        await nb.capturar(pg, "rp-6")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("passos/7" in pg.url, "passo 6: " + pg.url)

        # ── Passo 7: resumo e envio ──
        resumo = await pg.inner_text("[data-resumo]")
        for trecho in ("Doce Mel, Lda.", "541799000", "Hotelaria", "Benguela", "Marta Bengui", "Cozinheiro"):
            verificar(trecho in resumo, "resumo sem " + trecho)
        await nb.capturar(pg, "rp-7")
        await pg.click("button[type='submit']")
        await pg.wait_for_load_state("networkidle")
        verificar("recrutador/inicio" in pg.url, "envio: " + pg.url)
        t = await pg.inner_text("main")
        verificar("Verificação em curso" in t, "início do recrutador: verificação em curso")
        await nb.capturar(pg, "rp-inicio")
        await nb.sem_erros(pg, "passos do recrutador")

        # ── Voltar aos passos já concluídos devolve ao Início ──
        await pg.goto(url("recrutador/passos/3"), wait_until="networkidle")
        verificar("recrutador/inicio" in pg.url, "passos depois de pronto: " + pg.url)
        await nb.sem_erros(pg, "guarda")
    finally:
        await terminar(nb)
    if PROBLEMAS:
        print("FALHAS (%d):" % len(PROBLEMAS))
        for p in PROBLEMAS:
            print("   ✗", p)
        sys.exit(1)
    print("Passos do recrutador: tudo passou. Telefone usado:", TELEFONE)


asyncio.run(main())
