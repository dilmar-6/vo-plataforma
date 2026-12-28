/* ==========================================================================
   SERVIÇO DE VAGAS
   O que trata: criar, editar, publicar, cancelar e pesquisar vagas; sugestões.
   Onde é usado: Vagas e Início do profissional, Vagas do recrutador, admin.
   O que se pode mudar: a ordem das sugestões em pontuar(); o texto dos avisos.
   Regras: salário vazio = "A combinar"; requisitos editáveis só nas primeiras 48 horas
           (depois só descrição e prazo), com os candidatos avisados; cancelar pede
           confirmação e motivo; "Nunca pague para se candidatar".
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var P = VO.permissoes;
  var F = VO.formato;

  /* Vaga com a empresa e o número de candidaturas */
  function montar(vaga) {
    if (!vaga) { return null; }
    return Object.assign({}, vaga, {
      empresa: D.obter('empresa', vaga.empresa_id),
      candidatos: D.listar('candidatura', function (c) { return c.vaga_id === vaga.id; }).length
    });
  }

  /* Todas as vagas de um estado (ou todas) com a empresa */
  function listar(estados, empresaId) {
    return D.listar('vaga', function (v) {
      if (empresaId && v.empresa_id !== empresaId) { return false; }
      return !estados || estados.indexOf(v.estado) !== -1;
    }).sort(function (a, b) { return new Date(b.criada_em) - new Date(a.criada_em); }).map(montar);
  }

  /* Vagas abertas: as que aceitam candidaturas */
  function abertas() { return listar(['aberta']); }

  /* Uma vaga */
  function obter(id) { return montar(D.obter('vaga', id)); }

  /* Pontuação de uma vaga para um perfil (maior = mais adequada) */
  function pontuar(v, perfil) {
    var p = 0;
    if (perfil) {
      if (perfil.profissao && v.titulo.toLowerCase().indexOf(perfil.profissao.toLowerCase()) !== -1) { p += 6; }
      if ((perfil.vagas_de_interesse || []).some(function (i) { return v.titulo.toLowerCase().indexOf(i.toLowerCase()) !== -1; })) { p += 4; }
      if (perfil.area && v.empresa && v.empresa.area === perfil.area) { p += 3; }
      if (perfil.municipio && v.local && v.local.municipio === perfil.municipio) { p += 2; }
    }
    return p;
  }

  /* Vagas sugeridas para um perfil; se não houver de acordo com as escolhas,
     devolve outras e explica porquê */
  function sugeridas(perfil, limite) {
    var todas = abertas();
    var ordenadas = todas.slice().sort(function (a, b) {
      var d = pontuar(b, perfil) - pontuar(a, perfil);
      return d !== 0 ? d : new Date(b.criada_em) - new Date(a.criada_em);
    });
    var deAcordo = ordenadas.filter(function (v) { return pontuar(v, perfil) > 0; });
    var lista = deAcordo.length ? deAcordo : ordenadas;
    return { vagas: lista.slice(0, limite || 6), deAcordo: deAcordo.length > 0, total: todas.length };
  }

  /* Pesquisa por texto nas vagas abertas (título, empresa, profissão, local) */
  function pesquisar(termo, filtros) {
    var t = (termo || '').trim().toLowerCase();
    return abertas().filter(function (v) {
      if (filtros && filtros.regime && v.regime !== filtros.regime) { return false; }
      if (filtros && filtros.contrato && v.contrato !== filtros.contrato) { return false; }
      if (filtros && filtros.provincia && (!v.local || v.local.provincia !== filtros.provincia)) { return false; }
      if (!t) { return true; }
      var alvo = [v.titulo, v.empresa ? v.empresa.nome : '', v.local ? v.local.provincia : '', v.local ? v.local.municipio : ''].concat(v.requisitos || []).join(' ').toLowerCase();
      return alvo.indexOf(t) !== -1;
    });
  }

  /* Tempo que falta para deixar de poder editar os requisitos */
  function horasRestantes(vaga) {
    var restante = P.QUARENTA_OITO_HORAS - (Date.now() - new Date(vaga.criada_em).getTime());
    return Math.max(0, Math.round((restante / 3600000) * 10) / 10);
  }

  /* Valida os campos de uma vaga */
  function validar(d) {
    var V = VO.validacao;
    if (V.vazia(d.titulo)) { return { erro: 'Escreva o título da vaga.', campo: 'titulo' }; }
    if (V.vazia(d.descricao)) { return { erro: 'Descreva a vaga.', campo: 'descricao' }; }
    var requisitos = (d.requisitos || []).filter(function (r) { return r && r.trim(); });
    if (!requisitos.length) { return { erro: 'Indique pelo menos um requisito.', campo: 'requisitos' }; }
    if (!(Number(d.numero_vagas) >= 1)) { return { erro: 'Indique o número de vagas (pelo menos 1).', campo: 'numero_vagas' }; }
    if (!d.local || !d.local.provincia || !d.local.municipio) { return { erro: 'Escolha a província e o município da vaga.', campo: 'local' }; }
    if (!d.regime) { return { erro: 'Escolha se é presencial, remoto ou híbrido.', campo: 'regime' }; }
    if (!d.contrato) { return { erro: 'Escolha o tipo de contrato.', campo: 'contrato' }; }
    if (d.prazo && !V.dataValida(d.prazo)) { return { erro: 'Escolha uma data de prazo válida.', campo: 'prazo' }; }
    if (d.salario !== null && d.salario !== '' && !(Number(String(d.salario).replace(/\s/g, '')) > 0)) { return { erro: 'O salário tem de ser um número maior que zero, ou deixe vazio para "A combinar".', campo: 'salario' }; }
    return { requisitos: requisitos, salario: d.salario === '' || d.salario === undefined ? null : Number(String(d.salario).replace(/\s/g, '')) };
  }

  /* Cria uma vaga: publicada se a empresa for verificada, senão preparada (rascunho) */
  function criar(empresa, d) {
    var v = validar(d);
    if (v.erro) { return v; }
    var agora = new Date().toISOString();
    var nova = D.criar('vaga', {
      empresa_id: empresa.id, titulo: d.titulo.trim(), descricao: d.descricao.trim(),
      requisitos: v.requisitos, destaques: (d.destaques || []).filter(function (i) { return i >= 0 && i < v.requisitos.length; }),
      numero_vagas: Number(d.numero_vagas), local: { provincia: d.local.provincia, municipio: d.local.municipio },
      regime: d.regime, contrato: d.contrato, salario: v.salario, prazo: d.prazo || null,
      estado: P.podePublicar(empresa) ? 'aberta' : 'rascunho',
      criada_em: agora, editada_em: agora, alteracoes: [], cancelada_em: null, motivo_cancelamento: null
    });
    return { vaga: nova, publicada: nova.estado === 'aberta' };
  }

  /* Altera uma vaga: requisitos e destaques só nas primeiras 48 horas */
  function atualizar(id, d) {
    var vaga = D.obter('vaga', id);
    if (!vaga) { return { erro: 'A vaga não existe.' }; }
    var v = validar(Object.assign({}, vaga, d));
    if (v.erro) { return v; }
    var agora = new Date().toISOString();
    var podeRequisitos = P.podeEditarRequisitos(vaga);
    if (!podeRequisitos && JSON.stringify(d.requisitos) !== JSON.stringify(vaga.requisitos)) {
      return { erro: 'Os requisitos só podem ser alterados nas primeiras 48 horas. Ainda pode mudar a descrição e o prazo.', campo: 'requisitos' };
    }
    var alteracoes = {
      titulo: d.titulo.trim(), descricao: d.descricao.trim(), numero_vagas: Number(d.numero_vagas),
      local: { provincia: d.local.provincia, municipio: d.local.municipio }, regime: d.regime, contrato: d.contrato,
      salario: v.salario, prazo: d.prazo || null, editada_em: agora
    };
    if (podeRequisitos) { alteracoes.requisitos = v.requisitos; alteracoes.destaques = (d.destaques || []).filter(function (i) { return i >= 0 && i < v.requisitos.length; }); }
    var mudou = alteracoes.descricao !== vaga.descricao || alteracoes.prazo !== vaga.prazo || alteracoes.titulo !== vaga.titulo;
    alteracoes.alteracoes = (vaga.alteracoes || []).concat(mudou ? [{ em: agora, resumo: 'A empresa alterou a vaga. Veja a descrição e o prazo atualizados.' }] : []);
    var atualizada = D.atualizar('vaga', id, alteracoes);

    /* Candidatos avisados das alterações */
    if (mudou) {
      D.listar('candidatura', function (c) { return c.vaga_id === id; }).forEach(function (c) {
        VO.avisos.notificar(c.utilizador_id, {
          tipo: 'vaga', titulo: 'A vaga ' + atualizada.titulo + ' foi alterada',
          texto: 'A empresa ' + (D.obter('empresa', atualizada.empresa_id) || {}).nome + ' alterou a descrição ou o prazo.',
          rota: 'profissional/candidaturas/detalhe', parametros: { id: c.id }
        });
      });
    }
    return { vaga: montar(atualizada) };
  }

  /* Publica uma vaga preparada */
  function publicar(id) {
    var vaga = D.obter('vaga', id);
    var empresa = vaga ? D.obter('empresa', vaga.empresa_id) : null;
    if (!P.podePublicar(empresa)) { return { erro: 'A sua empresa ainda não está verificada. Assim que a equipa da VO verificar o NIF, já pode publicar vagas.' }; }
    if (vaga.estado !== 'rascunho') { return { erro: 'Só se publicam vagas ainda não publicadas.' }; }
    return { vaga: montar(D.atualizar('vaga', id, { estado: 'aberta', criada_em: new Date().toISOString(), editada_em: new Date().toISOString() })) };
  }

  /* Fecha uma vaga: deixa de aceitar candidaturas */
  function fechar(id) { return { vaga: montar(D.atualizar('vaga', id, { estado: 'fechada' })) }; }

  /* Cancela uma vaga com motivo; candidaturas e entrevistas em curso são avisadas */
  function cancelar(id, motivo) {
    var vaga = D.obter('vaga', id);
    if (!vaga) { return { erro: 'A vaga não existe.' }; }
    if (!motivo || !motivo.trim()) { return { erro: 'Escreva o motivo do cancelamento.', campo: 'motivo' }; }
    var agora = new Date().toISOString();
    D.atualizar('vaga', id, { estado: 'cancelada', cancelada_em: agora, motivo_cancelamento: motivo.trim() });
    D.listar('candidatura', function (c) { return c.vaga_id === id; }).forEach(function (c) {
      VO.candidaturas.mudarEstado(c.id, 'cancelada', { por: 'empresa', texto: 'A vaga foi cancelada pela empresa.' });
      D.listar('entrevista', function (e) { return e.candidatura_id === c.id; }).forEach(function (e) {
        VO.entrevistas.cancelar(e, 'A vaga foi cancelada pela empresa.', 'empresa');
      });
    });
    return { vaga: montar(D.obter('vaga', id)) };
  }

  /* Texto de local e regime de uma vaga para cartões */
  function resumoDe(v) {
    var partes = [];
    if (v.local) { partes.push(v.local.municipio + ', ' + v.local.provincia); }
    if (v.empresa && v.empresa.nome) { partes.unshift(v.empresa.nome); }
    return partes.filter(Boolean).join(' · ');
  }

  /* Exportação */
  VO.vagas = {
    montar: montar, listar: listar, abertas: abertas, obter: obter, sugeridas: sugeridas, pesquisar: pesquisar,
    horasRestantes: horasRestantes, validar: validar, criar: criar, atualizar: atualizar, publicar: publicar,
    fechar: fechar, cancelar: cancelar, resumoDe: resumoDe, dinheiro: F.dinheiro
  };
})(window.VO = window.VO || {});
