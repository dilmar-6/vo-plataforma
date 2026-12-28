/* ==========================================================================
   PÁGINA DE UMA EMPRESA
   O que trata: a página de uma empresa — quem é, seguidores, seguir (para receber aviso de
                 vagas novas) e as vagas que tem abertas.
   Onde é usado: paginas/profissional/empresa/index.html (?id=).
   O que se pode mudar: os textos.
   Regras: só empresas verificadas têm página; "Nunca pague para se candidatar" em cada vaga;
           dá para denunciar a empresa.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var Fi = VO.ficha;

  /* "2 seguidores" */
  function seguidores(n) { return n + (Number(n) === 1 ? ' seguidor' : ' seguidores'); }

  /* A ficha da empresa e as suas vagas abertas */
  function desenhar(e) {
    var zona = document.querySelector('[data-zona="empresa"]');
    var vagasZona = document.querySelector('[data-zona="vagas"]');
    U.mostrar(zona, '<article class="vo-ficha">' +
      Fi.cabecalho({
        topo: '<div class="vo-perfil-topo">' + U.avatar(e.nome, e.logotipo, 'xg', true) +
          '<div><p class="vo-legenda">Empresa · ' + U.icone('verificada', 'vo-icone--p') + ' verificada</p></div></div>',
        titulo: e.nome,
        etiquetas: [
          e.area ? '<span class="vo-etiqueta">' + U.esc(e.area) + '</span>' : '',
          '<span class="vo-etiqueta">' + U.icone('vaga', 'vo-icone--p') + U.esc(e.vagasAbertas + (Number(e.vagasAbertas) === 1 ? ' vaga aberta' : ' vagas abertas')) + '</span>',
          '<span class="vo-etiqueta" data-seguidores>' + U.esc(seguidores(e.totalSeguidores)) + '</span>'
        ].filter(Boolean),
        texto: C.localDe(e.localizacao),
        acoes: '<button type="button" class="vo-botao vo-botao--principal" data-acao="seguir" data-empresa="' + e.id + '" data-principal>' + U.icone('seguir') + 'Seguir</button>' +
          '<a class="vo-botao vo-botao--fantasma vo-botao--pequeno" href="' + R.url('denunciar', { tipo: 'empresa', id: e.id }) + '">' + U.icone('denunciar') + 'Denunciar esta empresa</a>' +
          Fi.voltar('profissional/vagas', { filtro: 'empresas' }, 'Voltar às empresas')
      }) +
      (e.apresentacao ? Fi.grupo('Quem é', Fi.textoLongo(e.apresentacao), 2) : '') +
      (e.profissionais_procura && e.profissionais_procura.length
        ? Fi.grupo('Profissionais que procura', '<div class="vo-etiquetas">' + e.profissionais_procura.map(function (p) { return '<span class="vo-etiqueta">' + U.esc(p) + '</span>'; }).join('') + '</div>', 2)
        : '') +
      '</article>');

    /* Seguir: atualiza o número de seguidores */
    zona.addEventListener('vo:seguir', function () {
      var montada = VO.empresas.montar(VO.empresas.obter(e.id));
      var contador = zona.querySelector('[data-seguidores]');
      if (contador) { contador.textContent = seguidores(montada.totalSeguidores); }
    });
    VO.seguir.ligar(zona);

    var vagas = VO.vagas.listar(['aberta'], e.id);
    if (!vagas.length) {
      U.vazio(vagasZona, { titulo: 'Sem vagas abertas por agora', texto: 'Siga a empresa: recebe um aviso assim que publicar uma vaga nova.' });
      return;
    }
    U.mostrar(vagasZona, '<div class="vo-pilha">' + vagas.map(function (v) { return C.vaga(v); }).join('') + '</div>');
  }

  /* Empresa não encontrada (ou ainda não verificada): não tem página */
  function naoEncontrada() {
    var zona = document.querySelector('[data-zona="empresa"]');
    document.querySelector('[data-zona="vagas"]').closest('.vo-seccao').hidden = true;
    U.vazio(zona, { titulo: 'Empresa não encontrada', texto: 'Só as empresas verificadas têm página. Procure em Vagas.', acoes: [
      { texto: 'Ver empresas', rota: 'profissional/vagas', parametros: { filtro: 'empresas' }, icone: 'empresa' }
    ] });
  }

  A.pronto(function () {
    var sessao = A.sessao();
    if (!sessao) { return; }
    var id = Number(R.atual().parametros.id);
    A.carregar(document.querySelector('[data-zona="empresa"]'),
      function () { var e = id ? VO.empresas.montar(VO.empresas.obter(id)) : null; return e && e.verificada === true ? e : null; },
      function (e) { if (e) { desenhar(e); } else { naoEncontrada(); } });
  });
})(window.VO = window.VO || {});
