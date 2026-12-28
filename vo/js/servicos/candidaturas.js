/* ==========================================================================
   SERVIÇO DE CANDIDATURAS
   O que trata: candidatar-se, acompanhar o estado, mudar de estado e desistir.
   Onde é usado: candidaturas do profissional; candidatos do recrutador.
   O que se pode mudar: os textos dos avisos em TEXTO_AVISO.
   Regras: candidatura por formulário e CV (o CV é facultativo); ninguém é excluído
           automaticamente — a decisão é sempre do recrutador; quem não é selecionado
           recebe sempre um aviso, escrito com respeito; a candidatura guarda o
           formulário e o CV enviados, e o perfil atual também pode ser consultado.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var P = VO.permissoes;

  /* Estados que mantêm a candidatura a decorrer */
  var EM_CURSO = ['enviada', 'em_analise', 'entrevista_proposta', 'contraproposta_enviada', 'entrevista_confirmada'];

  /* Texto do aviso que o profissional recebe em cada mudança feita pela empresa */
  var TEXTO_AVISO = {
    em_analise: 'começou a analisar a sua candidatura',
    aprovada: 'aprovou a sua candidatura. Parabéns!',
    nao_selecionada: 'não selecionou a sua candidatura desta vez. Agradecemos o tempo que dedicou; o seu perfil continua visível para outras empresas.',
    cancelada: 'cancelou a vaga a que se candidatou'
  };

  /* Candidatura com a vaga, a empresa e o perfil atual do candidato */
  function montar(c) {
    if (!c) { return null; }
    var vaga = VO.vagas.obter(c.vaga_id);
    return {
      candidatura: c, vaga: vaga, empresa: vaga ? vaga.empresa : null,
      perfil: VO.perfis.publicoDe(c.utilizador_id), utilizador: D.obter('utilizador', c.utilizador_id)
    };
  }

  /* Por ordem: a mais recente primeiro */
  function maisRecentePrimeiro(a, b) { return new Date(b.criada_em) - new Date(a.criada_em); }

  /* As candidaturas de um profissional */
  function minhas(sessao) {
    return D.listar('candidatura', function (c) { return c.utilizador_id === sessao.id; }).sort(maisRecentePrimeiro).map(montar);
  }

  /* As candidaturas de uma vaga */
  function porVaga(vagaId) {
    return D.listar('candidatura', function (c) { return c.vaga_id === Number(vagaId) || c.vaga_id === vagaId; }).sort(maisRecentePrimeiro).map(montar);
  }

  /* As candidaturas de uma empresa (todas as vagas) */
  function porEmpresa(empresaId) {
    var vagas = D.listar('vaga', function (v) { return v.empresa_id === empresaId; }).map(function (v) { return v.id; });
    return D.listar('candidatura', function (c) { return vagas.indexOf(c.vaga_id) !== -1; }).sort(maisRecentePrimeiro).map(montar);
  }

  /* Uma candidatura */
  function obter(id) { return montar(D.obter('candidatura', id)); }

  /* Nova linha de histórico */
  function linha(estado, por, texto) { return { estado: estado, em: new Date().toISOString(), por: por, texto: texto }; }

  /* Candidatar-se a uma vaga aberta, com o formulário e, se quiser, o CV */
  function candidatar(sessao, vaga, respostas, cv) {
    var teste = P.podeCandidatar(sessao, vaga);
    if (!teste.pode) { return { erro: teste.motivo, candidatura: teste.candidatura ? montar(teste.candidatura) : null }; }
    var c = D.criar('candidatura', {
      vaga_id: vaga.id, utilizador_id: sessao.id, respostas: respostas, cv_enviado: cv || null,
      estado: 'enviada', vista_em: null, historico: [linha('enviada', 'profissional', 'Candidatura enviada.')]
    });
    if (vaga.empresa) {
      VO.avisos.notificar(vaga.empresa.recrutador_id, {
        tipo: 'candidato', titulo: 'Nova candidatura de ' + (respostas.nome || 'um profissional'),
        texto: 'Candidatura recebida para ' + vaga.titulo + '.',
        rota: 'recrutador/candidatos/detalhe', parametros: { id: c.id }
      });
    }
    return { candidatura: montar(c) };
  }

  /* Muda o estado de uma candidatura e avisa a outra parte */
  function mudarEstado(id, estado, opcoes) {
    var o = opcoes || {};
    var c = D.obter('candidatura', id);
    if (!c) { return { erro: 'A candidatura não existe.' }; }
    var vaga = VO.vagas.obter(c.vaga_id);
    var empresa = vaga ? vaga.empresa : null;
    var alteracoes = {
      estado: estado,
      historico: (c.historico || []).concat([linha(estado, o.por || 'recrutador', o.texto || VO.estados.texto('candidatura', estado) + '.')])
    };
    if (o.por === 'recrutador') { alteracoes.vista_em = new Date().toISOString(); }
    var atualizada = D.atualizar('candidatura', id, alteracoes);

    /* O profissional fica a saber (nada de mascote em decisões difíceis: só texto) */
    if (o.por === 'recrutador' || o.por === 'empresa') {
      var frase = TEXTO_AVISO[estado] || 'atualizou o estado da sua candidatura';
      VO.avisos.notificar(c.utilizador_id, {
        tipo: estado === 'aprovada' ? 'aprovada' : 'estado',
        titulo: estado === 'aprovada' ? 'Candidatura aprovada' : 'Atualização da sua candidatura a ' + (vaga ? vaga.titulo : ''),
        texto: (empresa ? empresa.nome : 'A empresa') + ' ' + frase,
        rota: 'profissional/candidaturas/detalhe', parametros: { id: Number(c.id) }
      });
    }
    return { candidatura: montar(atualizada) };
  }

  /* Marcar como em análise (o recrutador abriu e está a ver) */
  function marcarEmAnalise(id) { return mudarEstado(id, 'em_analise', { por: 'recrutador', texto: 'A empresa começou a analisar a candidatura.' }); }

  /* O recrutador desiste por um motivo; a empresa fica a saber */
  function desistir(id, motivo) {
    var texto = motivo && motivo.trim() ? 'Desistiu da candidatura. Motivo: ' + motivo.trim() : 'Desistiu da candidatura.';
    return mudarEstado(id, 'desistida', { por: 'profissional', texto: texto });
  }

  /* Exportação */
  VO.candidaturas = {
    EM_CURSO: EM_CURSO, montar: montar, minhas: minhas, porVaga: porVaga, porEmpresa: porEmpresa, obter: obter,
    candidatar: candidatar, mudarEstado: mudarEstado, marcarEmAnalise: marcarEmAnalise, desistir: desistir
  };
})(window.VO = window.VO || {});
