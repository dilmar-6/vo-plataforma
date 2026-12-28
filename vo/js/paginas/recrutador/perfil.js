/* ==========================================================================
   PERFIL DA EMPRESA (para o recrutador)
   O que trata: a empresa como os profissionais a veem — logótipo, nome, NIF, área, local,
                 recrutador e profissionais que procura —, o estado da verificação, e "Editar"
                 em cada ponto (leva ao passo da criação). Dá também o pedido de transferência
                 do acesso, para quando o recrutador sai da empresa.
   Onde é usado: paginas/recrutador/perfil/index.html.
   O que se pode mudar: os textos.
   Regras: o NIF é verificado pela equipa da VO; um recrutador por empresa; se o recrutador
           sair da empresa, pede-se à equipa a transferência do acesso.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var D = VO.dados;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var F = VO.formato;
  var C = VO.cartoes;
  var E = VO.estados;

  /* Secção que só se vê, com "Editar" a levar a um passo */
  function seccao(id, titulo, pares, passos) {
    return '<section class="vo-seccao vo-seccao--leve" aria-labelledby="rp-' + id + '-titulo">' +
      '<div class="vo-seccao__cabecalho"><div class="vo-fileira vo-fileira--entre">' +
        '<h2 class="vo-titulo-seccao" id="rp-' + id + '-titulo">' + titulo + '</h2>' +
        '<div class="vo-fileira vo-fileira--apertada">' + passos.map(function (p) {
          return '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + R.url('recrutador/passos/' + p.n) + '">' + U.icone('editar') + p.texto + '</a>';
        }).join('') + '</div></div></div>' +
      '<div class="vo-cartao">' + (Fi.dados(pares) || '<p class="vo-texto vo-texto--secundario">Ainda não indicado.</p>') + '</div></div></section>';
  }

  function desenhar() {
    var s = A.sessao();
    var e = VO.empresas.montar(VO.empresas.porRecrutador(s.id));
    if (!e) { throw new Error('Empresa não encontrada.'); }
    var zona = document.querySelector('[data-zona="perfil"]');
    var verificacao = {
      verificada: { tom: 'sucesso', icone: 'verificada', titulo: 'Empresa verificada', texto: 'O NIF foi confirmado pela equipa da VO. A empresa já pode publicar vagas.' },
      em_verificacao: { tom: 'aviso', icone: 'por-verificar', titulo: 'Verificação em curso', texto: 'A equipa da VO está a verificar o NIF. Entretanto prepare vagas: só publica depois da verificação.' },
      recusada: { tom: 'erro', icone: 'alerta', titulo: 'Verificação recusada', texto: 'Confirme o nome e o NIF e envie de novo.', link: { texto: 'Corrigir e enviar de novo', rota: 'recrutador/passos/2' } },
      nao_enviada: { tom: 'aviso', icone: 'por-verificar', titulo: 'Ainda não enviada', texto: 'Para publicar vagas, a empresa tem de ser verificada.', link: { texto: 'Enviar para verificação', rota: 'recrutador/passos/7' } }
    }[e.estado_verificacao] || { tom: 'aviso', icone: 'info', titulo: 'Verificação', texto: '' };
    U.mostrar(zona, '<article class="vo-ficha">' +
      Fi.cabecalho({
        topo: '<div class="vo-perfil-topo">' + U.avatar(e.nome, e.logotipo, 'xg', true) + '<div><p class="vo-legenda">' + U.esc(e.nif ? 'NIF ' + e.nif : '') + '</p></div></div>',
        titulo: e.nome || 'A sua empresa',
        etiquetas: [e.area ? '<span class="vo-etiqueta">' + U.esc(e.area) + '</span>' : '', E.etiqueta('verificacao', e.estado_verificacao)].filter(Boolean),
        texto: C.localDe(e.localizacao),
        acoes: '<a class="vo-botao vo-botao--secundario" href="' + R.url('recrutador/vagas/nova') + '">' + U.icone('adicionar') + 'Criar vaga</a>' +
          '<a class="vo-botao vo-botao--fantasma" href="' + R.url('definicoes') + '#acesso">' + U.icone('partilhar') + 'Transferir o acesso</a>'
      }) +
      '<div class="vo-cartao vo-verificacao-nota"><span class="vo-estado__icone">' + U.icone(verificacao.icone) + '</span><div>' +
        '<p class="vo-titulo-cartao">' + U.esc(verificacao.titulo) + '</p><p class="vo-texto vo-texto--secundario">' + U.esc(verificacao.texto) + '</p>' +
        (verificacao.link ? '<div class="vo-estado__acoes"><a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + R.url(verificacao.link.rota) + '">' + U.icone('avancar') + U.esc(verificacao.link.texto) + '</a></div>' : '') +
      '</div></div>' +
      (e.apresentacao ? Fi.grupo('Quem é', Fi.textoLongo(e.apresentacao), 2) : '') +
      '</article>' +
      seccao('nome', 'Nome da empresa e NIF', [{ rotulo: 'Nome', valor: e.nome }, { rotulo: 'NIF', valor: e.nif ? '<span class="vo-numeros">' + U.esc(e.nif) + '</span>' : '', html: '<span class="vo-numeros">' + U.esc(e.nif) + '</span>' }], [{ n: 2, texto: 'Editar' }]) +
      seccao('logo', 'Logótipo', [{ rotulo: 'Logótipo', valor: e.logotipo ? 'Escolhido' : 'Sem logótipo' }], [{ n: 1, texto: 'Trocar' }]) +
      seccao('area', 'Área de atividade', [{ rotulo: 'Área', valor: e.area }], [{ n: 3, texto: 'Editar' }]) +
      seccao('local', 'Província e município', [{ rotulo: 'Província', valor: e.localizacao ? e.localizacao.provincia : '' }, { rotulo: 'Município', valor: e.localizacao ? e.localizacao.municipio : '' }], [{ n: 4, texto: 'Editar' }]) +
      seccao('recrutador', 'Quem recruta', [{ rotulo: 'Nome', valor: e.nome_recrutador }, { rotulo: 'Contacto', valor: e.contacto_recrutador ? '<span class="vo-numeros">' + U.esc(e.contacto_recrutador) + '</span>' : '', html: U.esc(e.contacto_recrutador) }], [{ n: 5, texto: 'Editar' }]) +
      seccao('procura', 'Que profissionais procura', [{ rotulo: 'Profissões', valor: e.profissionais_procura && e.profissionais_procura.length ? 'sim' : '', html: (e.profissionais_procura || []).map(function (p) { return '<span class="vo-etiqueta">' + U.esc(p) + '</span>'; }).join(' ') || 'Ainda não indicado.' }], [{ n: 6, texto: 'Editar' }]) +
      '<p class="vo-texto vo-texto--secundario">' + U.esc('Perfil na VO desde ' + F.data(e.criada_em) + ' · ' + (e.totalSeguidores || 0) + (e.totalSeguidores === 1 ? ' seguidor' : ' seguidores')) + '</p>');
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    try { desenhar(); } catch (erro) { if (window.console && console.error) { console.error(erro); } A.alerta('erro', 'Não foi possível montar o perfil', 'Verifique a ligação e recarregue a página.'); }
  });
})(window.VO = window.VO || {});
