/* ==========================================================================
   SERVIÇO DE ENTREVISTAS
   O que trata: marcar, aceitar, recusar, contrapropor, propor outra data e cancelar.
   Onde é usado: candidaturas do profissional; entrevistas do recrutador.
   O que se pode mudar: os textos dos avisos.
   Regras: o recrutador marca data, hora e modalidade — presencial (morada) ou online
           (ligação); o profissional aceita, recusa ou faz uma contraproposta de data,
           hora e disponibilidade; a empresa aceita a contraproposta, propõe outra
           data ou cancela; cancelar pede confirmação e motivo; salário não se negoceia
           na plataforma; SMS também para quem só tem telefone.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var C = VO.candidaturas;

  /* Entrevista com a candidatura e os dados de cada lado */
  function montar(e) {
    if (!e) { return null; }
    var c = C.obter(e.candidatura_id);
    return Object.assign({}, e, { candidatura: c });
  }

  /* Nova linha de histórico */
  function linha(estado, por, texto) { return { estado: estado, em: new Date().toISOString(), por: por, texto: texto }; }

  /* Muda o estado da entrevista e o da candidatura; avisa a outra parte */
  function mudar(e, estado, texto, por, estadoCandidatura) {
    var atualizada = D.atualizar('entrevista', e.id, {
      estado: estado, historico: (e.historico || []).concat([linha(estado, por, texto)])
    });
    var c = D.obter('candidatura', e.candidatura_id);
    if (c && estadoCandidatura && c.estado !== estadoCandidatura) {
      D.atualizar('candidatura', e.candidatura_id, {
        estado: estadoCandidatura,
        historico: (c.historico || []).concat([linha(estadoCandidatura, por, texto)])
      });
    }
    return atualizada;
  }

  /* Avisa o profissional */
  function avisarProfissional(e, titulo, texto) {
    var c = D.obter('candidatura', e.candidatura_id);
    if (!c) { return; }
    var u = D.obter('utilizador', c.utilizador_id);
    var canais = u && u.telefone && !u.email ? ['plataforma', 'sms'] : ['plataforma', 'email'];
    VO.avisos.notificar(c.utilizador_id, { tipo: 'entrevista', titulo: titulo, texto: texto, rota: 'profissional/candidaturas/detalhe', parametros: { id: Number(c.id) }, canais: canais });
  }

  /* Avisa o recrutador */
  function avisarRecrutador(e, titulo, texto) {
    var c = D.obter('candidatura', e.candidatura_id);
    var vaga = c ? VO.vagas.obter(c.vaga_id) : null;
    if (vaga && vaga.empresa) {
      VO.avisos.notificar(vaga.empresa.recrutador_id, { tipo: 'entrevista', titulo: titulo, texto: texto, rota: 'recrutador/entrevistas' });
    }
  }

  /* As entrevistas das candidaturas de um profissional */
  function porProfissional(sessao) {
    var minhas = D.listar('candidatura', function (c) { return c.utilizador_id === sessao.id; }).map(function (c) { return c.id; });
    return D.listar('entrevista', function (e) { return minhas.indexOf(e.candidatura_id) !== -1; }).map(montar);
  }

  /* As entrevistas das vagas de uma empresa */
  function porEmpresa(empresaId) {
    var vagas = D.listar('vaga', function (v) { return v.empresa_id === empresaId; }).map(function (v) { return v.id; });
    var candidaturas = D.listar('candidatura', function (c) { return vagas.indexOf(c.vaga_id) !== -1; }).map(function (c) { return c.id; });
    return D.listar('entrevista', function (e) { return candidaturas.indexOf(e.candidatura_id) !== -1; })
      .sort(function (a, b) { return new Date(a.data_hora) - new Date(b.data_hora); }).map(montar);
  }

  /* Uma entrevista */
  function obter(id) { return montar(D.obter('entrevista', id)); }

  /* Valida os dados de uma marcação ou de uma alteração de data */
  function validar(d) {
    var V = VO.validacao;
    if (!V.dataValida(d.data)) { return { erro: 'Escolha a data da entrevista.', campo: 'data' }; }
    if (!/^\d{2}:\d{2}$/.test(d.hora || '')) { return { erro: 'Escolha a hora da entrevista.', campo: 'hora' }; }
    var quando = new Date(d.data + 'T' + d.hora + ':00');
    if (isNaN(quando.getTime()) || quando.getTime() < Date.now() + 3600000) { return { erro: 'A entrevista tem de ser marcada para o futuro, pelo menos com uma hora de antecedência.', campo: 'data' }; }
    if (!d.modalidade) { return { erro: 'Escolha se a entrevista é presencial ou online.', campo: 'modalidade' }; }
    if (d.modalidade === 'presencial' && V.vazia(d.morada_ou_ligacao)) { return { erro: 'Escreva a morada da entrevista.', campo: 'morada_ou_ligacao' }; }
    if (d.modalidade === 'online' && !V.url(d.morada_ou_ligacao)) { return { erro: 'Escreva a ligação da entrevista online (começa por https://).', campo: 'morada_ou_ligacao' }; }
    return { data_hora: quando.toISOString() };
  }

  /* O recrutador marca uma entrevista; a candidatura passa a "Entrevista proposta" */
  function marcar(candidaturaId, d) {
    var v = validar(d);
    if (v.erro) { return v; }
    var c = D.obter('candidatura', candidaturaId);
    if (!c) { return { erro: 'A candidatura não existe.' }; }
    var vaga = VO.vagas.obter(c.vaga_id);
    var e = D.criar('entrevista', {
      candidatura_id: Number(candidaturaId), data_hora: v.data_hora, modalidade: d.modalidade,
      morada_ou_ligacao: d.morada_ou_ligacao.trim(), estado: 'proposta', contraproposta: null,
      motivo_cancelamento: null, historico: [linha('proposta', 'recrutador', 'Entrevista proposta por ' + (vaga.empresa ? vaga.empresa.nome : 'a empresa') + '.')]
    });
    D.atualizar('candidatura', c.id, { estado: 'entrevista_proposta', historico: (c.historico || []).concat([linha('entrevista_proposta', 'recrutador', 'Entrevista proposta pela empresa.')]) });
    avisarProfissional(e, 'Entrevista proposta', (vaga.empresa ? vaga.empresa.nome : 'A empresa') + ' propôs uma entrevista para a vaga ' + vaga.titulo + '. Aceite, recuse ou proponha outra data.');
    return { entrevista: montar(e) };
  }

  /* O profissional aceita */
  function aceitar(e) {
    var r = mudar(e, 'aceite', 'Entrevista aceite pelo candidato.', 'profissional', 'entrevista_confirmada');
    avisarRecrutador(e, 'Entrevista aceite', 'O candidato aceitou a data proposta.');
    return { entrevista: montar(r) };
  }

  /* O profissional recusa: a candidatura volta à análise */
  function recusar(e, motivo) {
    var texto = motivo && motivo.trim() ? 'Entrevista recusada pelo candidato. Motivo: ' + motivo.trim() : 'Entrevista recusada pelo candidato.';
    var r = mudar(e, 'recusada', texto, 'profissional', 'em_analise');
    avisarRecrutador(e, 'Entrevista recusada', texto);
    return { entrevista: montar(r) };
  }

  /* O profissional propõe outra data, hora e disponibilidade */
  function contrapropor(e, d) {
    var v = validar(d);
    if (v.erro) { return v; }
    var r = D.atualizar('entrevista', e.id, {
      estado: 'contraproposta',
      contraproposta: { data_hora: v.data_hora, mensagem: (d.mensagem || '').trim() },
      historico: (e.historico || []).concat([linha('contraproposta', 'profissional', 'O candidato propôs outra data e hora.')])
    });
    D.atualizar('candidatura', e.candidatura_id, { estado: 'contraproposta_enviada' });
    avisarRecrutador(e, 'Contraproposta de data recebida', 'O candidato propôs outra data e hora para a entrevista.');
    return { entrevista: montar(r) };
  }

  /* A empresa aceita a contraproposta */
  function aceitarContraproposta(e) {
    var nova = e.contraproposta ? e.contraproposta.data_hora : e.data_hora;
    var r = D.atualizar('entrevista', e.id, { data_hora: nova });
    r = D.atualizar('entrevista', e.id, {
      estado: 'contraproposta_aceite',
      historico: (r.historico || []).concat([linha('contraproposta_aceite', 'recrutador', 'A empresa aceitou a data proposta pelo candidato.')])
    });
    var c = D.obter('candidatura', e.candidatura_id);
    D.atualizar('candidatura', e.candidatura_id, { estado: 'entrevista_confirmada', historico: (c.historico || []).concat([linha('entrevista_confirmada', 'recrutador', 'Entrevista confirmada.')]) });
    avisarProfissional(r, 'Entrevista confirmada', 'A empresa aceitou a data que propôs. A entrevista está confirmada.');
    return { entrevista: montar(r) };
  }

  /* A empresa propõe outra data: a entrevista volta a ficar "à espera de resposta" */
  function proporOutraData(e, d) {
    var v = validar(d);
    if (v.erro) { return v; }
    var r = D.atualizar('entrevista', e.id, {
      data_hora: v.data_hora, modalidade: d.modalidade, morada_ou_ligacao: d.morada_ou_ligacao.trim(),
      contraproposta: null,
      estado: 'proposta',
      historico: (e.historico || []).concat([linha('proposta', 'recrutador', 'A empresa propôs outra data. À espera de resposta do candidato.')])
    });
    var c = D.obter('candidatura', e.candidatura_id);
    D.atualizar('candidatura', e.candidatura_id, { estado: 'entrevista_proposta' });
    avisarProfissional(r, 'Nova data de entrevista', 'A empresa propôs outra data para a entrevista. Aceite, recuse ou proponha outra.');
    return { entrevista: montar(r) };
  }

  /* Cancelar (com motivo): a candidatura volta à análise */
  function cancelar(e, motivo, por) {
    if (!motivo || !motivo.trim()) { return { erro: 'Escreva o motivo do cancelamento.', campo: 'motivo' }; }
    var texto = (por === 'empresa' ? 'Entrevista cancelada pela empresa' : 'Entrevista cancelada') + '. Motivo: ' + motivo.trim();
    var r = mudar(e, 'cancelada', texto, por || 'empresa', 'em_analise');
    if (por === 'empresa' || por === 'recrutador') { avisarProfissional(r, 'Entrevista cancelada', texto); }
    else { avisarRecrutador(r, 'Entrevista cancelada', texto); }
    return { entrevista: montar(r) };
  }

  /* Exportação */
  VO.entrevistas = {
    montar: montar, porProfissional: porProfissional, porEmpresa: porEmpresa, obter: obter, validar: validar,
    marcar: marcar, aceitar: aceitar, recusar: recusar, contrapropor: contrapropor,
    aceitarContraproposta: aceitarContraproposta, proporOutraData: proporOutraData, cancelar: cancelar
  };
})(window.VO = window.VO || {});
