/* ==========================================================================
   INÍCIO DO PROFISSIONAL
   O que trata: o primeiro Início e os seguintes — boas-vindas com o nome, barra
                 "Perfil X% completo" com o próximo passo e dicas, vagas de acordo com as
                 escolhas, empresas sugeridas e as últimas candidaturas.
   Onde é usado: paginas/profissional/inicio/index.html.
   O que se pode mudar: os textos; quantos itens aparecem em LIMITE.
   Regras: se não houver vagas de acordo com as escolhas, mostrar outras e dizer porquê;
           sem notas nem posições; uma só ação principal por ecrã.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var D = VO.dados;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var P = VO.perfis;
  var E = VO.estados;

  /* Quantos itens por secção */
  var LIMITE = { vagas: 3, empresas: 3, candidaturas: 3 };

  /* Ligação de uma secção do Início */
  function ligar(seletor, rota) {
    var a = document.querySelector(seletor);
    if (a) { a.href = R.url(rota); a.classList.add('vo-botao', 'vo-botao--fantasma', 'vo-botao--pequeno'); }
  }

  /* Para onde leva o próximo ponto do perfil: um passo ou uma secção do Perfil */
  function destinoDe(ponto) {
    if (!ponto) { return R.url('profissional/perfil'); }
    if (ponto.id === 'passos') { return R.url(ponto.rota); }
    return R.url('profissional/perfil') + '#seccao-' + ponto.id;
  }

  /* Cartão do perfil: barra, próximo passo e dicas */
  function cartaoPerfil(perfil) {
    var pct = P.percentagem(perfil);
    var proximo = P.proximoPasso(perfil);
    /* Dicas: até três pontos por fazer, a seguir ao próximo */
    var pendentes = (P.EXTRAS || []).filter(function (x) { return !P.temExtra(perfil, x.id); })
      .filter(function (x) { return !proximo || x.id !== proximo.id; }).slice(0, 3);
    return '<div class="vo-cartao vo-cartao-perfil-inicio">' +
      '<div data-zona="perfil-barra">' +
        U.progresso(pct, 'Perfil ' + pct + '% completo') +
        '<p class="vo-texto">' + (proximo
          ? 'Próximo passo: <strong>' + U.esc(proximo.titulo) + '</strong>'
          : 'O seu perfil está completo. Bom trabalho.') + '</p>' +
      '</div>' +
      '<div data-zona="perfil-acao">' + (proximo
        ? '<a class="vo-botao vo-botao--principal" data-acao-principal href="' + destinoDe(proximo) + '">' + U.icone('avancar') + 'Continuar o perfil</a>'
        : '<a class="vo-botao vo-botao--secundario" href="' + R.url('profissional/perfil') + '">' + U.icone('utilizador') + 'Ver o meu perfil</a>') +
      '</div>' +
      (pendentes.length ? '<div data-zona="perfil-dicas"><p class="vo-rotulo">Dicas para melhorar o seu perfil</p><ul class="vo-dicas">' + pendentes.map(function (x) {
        return '<li>' + U.icone('dica') + '<span>' + U.esc(x.titulo) + '</span><a class="vo-ligacao" href="' + destinoDe(x) + '">Fazer</a></li>';
      }).join('') + '</ul></div>' : '') +
    '</div>';
  }

  /* Vagas de acordo com as escolhas; sem elas, outras com a explicação */
  function vagasPara(perfil) {
    var s = VO.vagas.sugeridas(perfil, LIMITE.vagas);
    var zona = document.querySelector('[data-zona="vagas"]');
    if (!s.total) {
      /* Lançamento sem vagas: o que fazer entretanto */
      U.vazio(zona, { titulo: 'Ainda não há vagas abertas', texto: 'Entretanto, complete o seu perfil e siga empresas: recebe um aviso assim que publicarem vagas.', acoes: [
        { texto: 'Completar o perfil', rota: 'profissional/perfil', icone: 'editar' },
        { texto: 'Ver empresas', rota: 'profissional/vagas', parametros: { filtro: 'empresas' }, icone: 'empresa' }
      ] });
      return { vazio: true, semVagas: true };
    }
    var nota = s.deAcordo ? '' :
      '<div class="vo-nota" role="note">' + U.icone('info') + '<p class="vo-texto">Ainda não há vagas abertas de <strong>' + U.esc(perfil.profissao || perfil.area || 'área escolhida') +
      '</strong> nem das que disse querer ver. Mostramos outras que também podem interessar.</p></div>';
    U.mostrar(zona, nota + '<div class="vo-pilha">' + s.vagas.map(function (v) { return C.vaga(v); }).join('') + '</div>');
    return { vazio: false, semVagas: false };
  }

  /* Empresas sugeridas (da mesma área, verificadas, ainda não seguidas) */
  function empresasSugeridas(perfil) {
    var lista = VO.empresas.sugestoes(perfil, LIMITE.empresas);
    var seccao = document.querySelector('[data-zona="empresas"]');
    if (!seccao) { return; }
    var cartao = seccao.closest('.vo-seccao');
    if (!lista.length) { cartao.hidden = true; return; }
    cartao.hidden = false;
    U.mostrar(seccao, '<div class="vo-pilha">' + lista.map(function (e) { return C.empresa(e); }).join('') + '</div>');
    VO.seguir.ligar(seccao);
  }

  /* As últimas candidaturas; sem nenhuma, "Explorar vagas" */
  function candidaturas(sessao, principal) {
    var zona = document.querySelector('[data-zona="candidaturas"]');
    var lista = VO.candidaturas.minhas(sessao);
    var link = document.querySelector('[data-link-candidaturas]');
    if (link) { link.hidden = !lista.length; }
    if (!lista.length) {
      U.vazio(zona, { titulo: 'Ainda não se candidatou', texto: 'Quando se candidatar a uma vaga, é aqui que acompanha o estado.', acoes: [
        { texto: 'Explorar vagas', rota: 'profissional/vagas', icone: 'vaga', classes: principal ? 'vo-botao--principal' : 'vo-botao--secundario' }
      ] });
      return;
    }
    var entrevistas = VO.entrevistas.porProfissional(sessao);
    U.mostrar(zona, '<div class="vo-lista">' + lista.slice(0, LIMITE.candidaturas).map(function (m) {
      return C.candidatura(m, { entrevista: entrevistas.filter(function (e) { return e.candidatura_id === m.candidatura.id; })[0] });
    }).join('') + '</div>');
  }

  /* Escreve tudo */
  function desenhar() {
    var sessao = A.sessao();
    var perfil = P.porUtilizador(sessao.id);
    if (!perfil) { throw new Error('Perfil não encontrado.'); }

    /* Primeira vez: boas-vindas com o mascote; das outras, só a saudação */
    var primeira = !(Number(perfil.boas_vindas_vistas) > 0);
    D.atualizar('perfil', perfil.id, { boas_vindas_vistas: (Number(perfil.boas_vindas_vistas) || 0) + 1 });
    var nome = U.esc(A.primeiroNome(perfil.nome));
    var cab = document.querySelector('[data-pagina-cabecalho="inicio"]');
    cab.innerHTML = primeira
      ? '<div class="vo-boas-vindas"><vo-mascote tipo="boas-vindas" tamanho="boas-vindas"></vo-mascote><div>' +
          '<p class="vo-sobretitulo">Boas-vindas à VO</p><h1 class="vo-titulo-pagina">' + nome + ', o seu perfil está criado</h1>' +
          '<p class="vo-texto vo-texto--secundario">A partir daqui vê vagas de acordo com as suas escolhas, segue empresas e acompanha as candidaturas.</p></div></div>'
      : '<h1 class="vo-titulo-pagina">Olá, ' + nome + '</h1>' +
        '<p class="vo-texto vo-texto--secundario">Vagas para si, empresas a seguir e as suas candidaturas, tudo num só sítio.</p>';

    U.mostrar(document.querySelector('[data-zona="perfil"]'), cartaoPerfil(perfil));
    var vagas = vagasPara(perfil);
    empresasSugeridas(perfil);
    var proximo = P.proximoPasso(perfil);
    candidaturas(sessao, !proximo);

    /* Ligações das secções */
    ligar('[data-link-vagas]', 'profissional/vagas');
    var todas = document.querySelector('[data-link-vagas]');
    if (todas) { todas.hidden = vagas.semVagas; }
  }

  A.pronto(function () {
    var sessao = A.sessao();
    if (!sessao) { return; }
    try { desenhar(); } catch (erro) { if (window.console && console.error) { console.error(erro); } A.alerta('erro', 'Não foi possível montar o Início', 'Verifique a ligação e recarregue a página.'); }
  });
})(window.VO = window.VO || {});
