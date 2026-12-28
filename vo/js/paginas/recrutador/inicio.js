/* ==========================================================================
   INÍCIO DO RECRUTADOR
   O que trata: o primeiro Início e os seguintes — boas-vindas, o estado da verificação da
                 empresa, "Criar vaga", os números (vagas abertas, candidaturas por ver,
                 entrevistas por responder, com explicação quando estão a zero), os últimos
                 candidatos e sugestões de profissionais da área da empresa.
   Onde é usado: paginas/recrutador/inicio/index.html.
   O que se pode mudar: os textos; quantos itens aparecem em LIMITE.
   Regras: sem a empresa verificada prepara vagas, mas não publica; a decisão é do recrutador.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var D = VO.dados;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var F = VO.formato;

  var LIMITE = { candidatos: 3, sugestoes: 4 };

  /* Cartão com o estado da verificação */
  function verificacao(e) {
    var zona = document.querySelector('[data-zona="verificacao"]');
    var bloco = {
      verificada: { tom: 'sucesso', icone: 'verificada', titulo: 'Empresa verificada', texto: 'O NIF foi confirmado pela equipa da VO. Já pode publicar vagas.' },
      em_verificacao: { tom: 'aviso', icone: 'por-verificar', titulo: 'Verificação em curso', texto: 'A equipa da VO está a verificar o NIF de ' + (e.nif || 'a empresa') + '. Entretanto pode preparar vagas, mas só as publica depois da verificação.' },
      recusada: { tom: 'erro', icone: 'alerta', titulo: 'Verificação recusada', texto: 'Confirme o nome e o NIF da empresa e envie de novo.', acao: true },
      nao_enviada: { tom: 'aviso', icone: 'por-verificar', titulo: 'Ainda não enviada', texto: 'Para publicar vagas, a empresa tem de ser verificada.', acao: true }
    }[e.estado_verificacao] || { tom: 'aviso', icone: 'info', titulo: 'Verificação', texto: '' };
    var acoes = '';
    if (bloco.acao) {
      acoes = '<div class="vo-estado__acoes">' +
        (e.estado_verificacao === 'recusada' ? '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + R.url('recrutador/passos/2') + '">' + U.icone('editar') + 'Corrigir os dados</a>' : '') +
        '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + R.url('recrutador/passos/7') + '">' + U.icone('avancar') + 'Enviar para verificação</a></div>';
    }
    U.mostrar(zona, '<div class="vo-cartao vo-verificacao-nota"><span class="vo-estado__icone">' + U.icone(bloco.icone) + '</span>' +
      '<div><p class="vo-titulo-cartao">' + U.esc(bloco.titulo) + '</p><p class="vo-texto vo-texto--secundario">' + U.esc(bloco.texto) + '</p>' + acoes + '</div></div>');
  }

  /* Números, com explicação quando estão a zero */
  function numeros(e) {
    var vagas = e.vagasAbertas;
    var candidaturas = VO.candidaturas.porEmpresa(e.id);
    var porVer = candidaturas.filter(function (m) { return !m.candidatura.vista_em; }).length;
    var entrevistas = VO.entrevistas.porEmpresa(e.id);
    var porResponder = entrevistas.filter(function (x) { return x.estado === 'contraproposta'; }).length;
    var texto = vagas ? '' : 'Ainda não tem vagas abertas. Crie a primeira vaga para receber candidaturas.';
    if (vagas && !porVer && !porResponder) { texto = 'Tudo em dia: não há candidaturas por ver nem entrevistas por responder.'; }
    U.mostrar(document.querySelector('[data-zona="numeros"]'),
      '<div class="vo-numeros-inicio">' +
        C.estatistica(vagas === 1 ? 'vaga aberta' : 'vagas abertas', vagas) +
        C.estatistica('candidaturas por ver', porVer) +
        C.estatistica('contrapropostas de entrevista por responder', porResponder) +
      '</div>' + (texto ? '<p class="vo-texto vo-texto--secundario">' + U.esc(texto) + '</p>' : ''));
  }

  /* Os últimos candidatos */
  function ultimos(e) {
    var zona = document.querySelector('[data-zona="candidatos"]');
    var lista = VO.candidaturas.porEmpresa(e.id).sort(function (a, b) { return new Date(b.candidatura.criada_em) - new Date(a.candidatura.criada_em); });
    if (!lista.length) {
      U.vazio(zona, { titulo: 'Ainda não há candidatos', texto: 'Quando alguém se candidatar a uma vaga da empresa, aparece aqui.', acoes: [
        { texto: 'Ver vagas', rota: 'recrutador/vagas', icone: 'vaga' }
      ] });
      return;
    }
    var entrevistas = VO.entrevistas.porEmpresa(e.id);
    U.mostrar(zona, '<div class="vo-lista">' + lista.slice(0, LIMITE.candidatos).map(function (m) {
      return C.candidato(m, { entrevista: entrevistas.filter(function (x) { return x.candidatura_id === m.candidatura.id; })[0] });
    }).join('') + '</div>');
  }

  /* Sugestão de profissionais por área: da área da empresa e das profissões que procura */
  function sugestoes(e) {
    var zona = document.querySelector('[data-zona="sugestoes"]');
    var procura = e.profissionais_procura || [];
    var lista = VO.perfis.pesquisar('').filter(function (p) {
      return p.area === e.area || procura.some(function (n) { return n && p.profissao && p.profissao.toLowerCase() === n.toLowerCase(); });
    }).slice(0, LIMITE.sugestoes);
    var seccao = zona.closest('.vo-seccao');
    if (!lista.length) {
      if (!e.area) { seccao.hidden = true; return; }
      U.vazio(zona, { titulo: 'Ainda não há perfis nessa área', texto: 'Assim que houver profissionais de ' + e.area + ' com o perfil criado, aparecem aqui.' });
      return;
    }
    seccao.hidden = false;
    U.mostrar(zona, '<div class="vo-pilha">' + lista.map(function (p) { return C.perfil(p, { rota: null }); }).join('') + '</div>');
  }

  function desenhar() {
    var s = A.sessao();
    var e = VO.empresas.porRecrutador(s.id);
    if (!e) { throw new Error('Empresa não encontrada.'); }
    e = VO.empresas.montar(e);
    var primeira = !(Number(e.boas_vindas_vistas) > 0);
    D.atualizar('empresa', e.id, { boas_vindas_vistas: (Number(e.boas_vindas_vistas) || 0) + 1 });
    var nome = U.esc(A.primeiroNome(e.nome_recrutador || (VO.sessao.nomeDe ? VO.sessao.nomeDe(D.obter('utilizador', s.id)) : 'Recrutador')));
    document.querySelector('[data-pagina-cabecalho="inicio"]').innerHTML = primeira
      ? '<div class="vo-boas-vindas"><vo-mascote tipo="boas-vindas" tamanho="boas-vindas"></vo-mascote><div>' +
        '<p class="vo-sobretitulo">Boas-vindas à VO</p><h1 class="vo-titulo-pagina">' + nome + ', a empresa está criada</h1>' +
        '<p class="vo-texto vo-texto--secundario">Crie a primeira vaga e acompanhe os candidatos aqui.</p></div></div>'
      : '<h1 class="vo-titulo-pagina">Olá, ' + nome + '</h1><p class="vo-texto vo-texto--secundario">' + U.esc(e.nome) + ' · ' + F.haQuanto(e.criada_em ? e.criada_em : new Date().toISOString()).replace('há ', 'na VO há ') + '</p>';
    verificacao(e);
    numeros(e);
    ultimos(e);
    sugestoes(e);
    document.querySelector('[data-link-nova]').href = R.url('recrutador/vagas/nova');
    document.querySelectorAll('[data-link-candidatos]').forEach(function (a) { a.href = R.url('recrutador/candidatos'); });
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }
    try { desenhar(); } catch (erro) { if (window.console && console.error) { console.error(erro); } A.alerta('erro', 'Não foi possível montar o Início', 'Verifique a ligação e recarregue a página.'); }
  });
})(window.VO = window.VO || {});
