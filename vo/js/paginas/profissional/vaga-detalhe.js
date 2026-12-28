/* ==========================================================================
   FICHA DE UMA VAGA (para o profissional)
   O que trata: a ficha de uma vaga — descrição, requisitos (com os que a empresa destaca),
                 condições, a empresa e a candidatura (ou o estado dela).
   Onde é usado: paginas/profissional/vagas/detalhe/index.html (?id=).
   O que se pode mudar: os textos.
   Regras: salário vazio = "A combinar"; "Nunca pague para se candidatar" em cada vaga;
           só se candidata a vaga aberta, uma vez por vaga; o CV nunca é mostrado aqui.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var Fi = VO.ficha;
  var F = VO.formato;
  var E = VO.estados;

  function textoDe(lista, valor) { return C.textoDe(lista, valor); }

  /* Ações da candidatura conforme a vaga e o que já foi feito */
  function acoes(sessao, v) {
    var teste = VO.permissoes.podeCandidatar(sessao, v);
    if (teste.pode) {
      return '<a class="vo-botao vo-botao--principal" href="' + R.url('profissional/vagas/candidatar', { id: v.id }) + '">' + U.icone('enviar') + 'Candidatar-se</a>';
    }
    if (teste.candidatura) {
      return '<a class="vo-botao vo-botao--secundario" href="' + R.url('profissional/candidaturas/detalhe', { id: teste.candidatura.id }) + '">' + U.icone('ficheiros') + 'Ver a sua candidatura</a>';
    }
    return '<p class="vo-texto">' + U.esc(teste.motivo) + '</p>';
  }

  function desenhar(v) {
    var sessao = A.sessao();
    var zona = document.querySelector('[data-zona="vaga"]');
    if (!v) {
      U.vazio(zona, { titulo: 'Vaga não encontrada', texto: 'Pode ter sido retirada. Veja as vagas que estão abertas.', acoes: [{ texto: 'Ver vagas', rota: 'profissional/vagas', icone: 'vaga' }] });
      return;
    }
    var aberta = v.estado === 'aberta';
    var etiquetas = [
      '<span class="vo-etiqueta">' + U.icone('local', 'vo-icone--p') + U.esc(C.localDe(v.local)) + '</span>',
      '<span class="vo-etiqueta">' + U.esc(textoDe('regime', v.regime)) + '</span>',
      '<span class="vo-etiqueta">' + U.esc(textoDe('contrato', v.contrato)) + '</span>',
      '<span class="vo-etiqueta">' + v.numero_vagas + (Number(v.numero_vagas) === 1 ? ' vaga' : ' vagas') + '</span>',
      E.etiqueta('vaga', v.estado)
    ];
    var candidatos = typeof v.candidatos === 'number' ? ' · ' + v.candidatos + (v.candidatos === 1 ? ' candidatura' : ' candidaturas') : '';
    U.mostrar(zona,
      '<article class="vo-ficha">' +
        Fi.cabecalho({
          sobretitulo: v.empresa ? v.empresa.nome : '',
          titulo: v.titulo,
          etiquetas: etiquetas,
          texto: 'Publicada ' + F.haQuanto(v.criada_em) + candidatos,
          acoes: acoes(sessao, v) + Fi.voltar('profissional/vagas', null, 'Voltar às vagas')
        }) +
        (v.empresa ? '<div data-empresa>' + C.empresa(v.empresa, { rota: 'profissional/empresa' }) + '</div>' : '') +
        Fi.grupo('Descrição', Fi.textoLongo(v.descricao), 2) +
        (v.requisitos && v.requisitos.length ? Fi.grupo('Requisitos', Fi.requisitos(v.requisitos, v.destaques), 2) : '') +
        Fi.grupo('Condições', Fi.dados([
          { rotulo: 'Salário', valor: F.dinheiro(v.salario), html: '<strong>' + U.esc(F.dinheiro(v.salario)) + '</strong>' + (v.salario ? '' : ' (a empresa não indicou)') },
          { rotulo: 'Candidaturas', valor: v.prazo ? F.data(v.prazo) + ' (' + F.emQuanto(v.prazo) + ')' : 'Enquanto a vaga estiver aberta' },
          { rotulo: 'Local', valor: v.local ? [v.local.municipio, v.local.provincia].filter(Boolean).join(', ') : '' },
          { rotulo: 'Modalidade', valor: textoDe('regime', v.regime) },
          { rotulo: 'Tipo de contrato', valor: textoDe('contrato', v.contrato) },
          { rotulo: 'Lugares', valor: v.numero_vagas }
        ]), 2) +
        '<p class="vo-aviso-vaga">' + U.icone('aviso', 'vo-icone--p') + 'Nunca pague para se candidatar</p>' +
        '<p><a class="vo-ligacao" href="' + R.url('denunciar', { tipo: 'vaga', id: v.id }) + '">' + U.icone('denunciar', 'vo-icone--p') + 'Denunciar esta vaga</a></p>' +
      '</article>');

    /* Seguir a empresa: aqui é a ação principal se já não puder candidatar-se */
    if (v.empresa) {
      var botao = zona.querySelector('[data-empresa] [data-acao="seguir"]');
      if (botao && !aberta) { botao.setAttribute('data-principal', ''); }
      VO.seguir.ligar(zona);
    }
  }

  A.pronto(function () {
    var sessao = A.sessao();
    if (!sessao) { return; }
    var id = Number(R.atual().parametros.id);
    A.carregar(document.querySelector('[data-zona="vaga"]'), function () { return id ? VO.vagas.obter(id) : null; }, desenhar);
  });
})(window.VO = window.VO || {});
