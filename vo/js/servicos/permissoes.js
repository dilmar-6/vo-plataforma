/* ==========================================================================
   SERVIÇO DE PERMISSÕES
   O que trata: o que cada tipo de conta pode fazer e ver.
   Onde é usado: vagas, candidaturas, entrevistas, perfil, admin.
   O que se pode mudar: as regras em baixo (são as do documento).
   Regras: o recrutador só publica com a empresa verificada; os requisitos de uma vaga
           editam-se nas primeiras 48 horas; o CV só é visto pelas empresas a que o
           profissional se candidatou; ninguém é excluído automaticamente.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var QUARENTA_OITO_HORAS = 48 * 60 * 60 * 1000;

  /* Duração desde a criação de uma vaga */
  function idadeDe(data) { return Date.now() - new Date(data).getTime(); }

  /* O recrutador pode publicar vagas: só com a empresa verificada */
  function podePublicar(empresa) { return !!empresa && empresa.verificada === true; }

  /* Os requisitos ainda se editam: só nas primeiras 48 horas */
  function podeEditarRequisitos(vaga) {
    return !!vaga && vaga.estado !== 'cancelada' && idadeDe(vaga.criada_em) < QUARENTA_OITO_HORAS;
  }

  /* O profissional pode candidatar-se: a qualquer vaga aberta, uma vez por vaga */
  function podeCandidatar(sessao, vaga) {
    var emCurso = ['enviada', 'em_analise', 'entrevista_proposta', 'contraproposta_enviada', 'entrevista_confirmada'];
    if (!vaga || vaga.estado !== 'aberta') { return { pode: false, motivo: 'Esta vaga já não está aberta a candidaturas.' }; }
    var ja = D.listar('candidatura', function (c) {
      return c.vaga_id === vaga.id && c.utilizador_id === sessao.id && emCurso.indexOf(c.estado) !== -1;
    })[0];
    if (ja) { return { pode: false, motivo: 'Já se candidatou a esta vaga.', candidatura: ja }; }
    return { pode: true };
  }

  /* Quem pediu é o recrutador da empresa dona da candidatura */
  function eRecrutadorDa(sessao, empresa) { return !!empresa && empresa.recrutador_id === sessao.id; }

  /* Quem pediu é o profissional dona da candidatura */
  function eDono(sessao, candidatura) { return !!candidatura && candidatura.utilizador_id === sessao.id; }

  /* O CV enviado só é visto pela empresa a que o profissional se candidatou */
  function podeVerCV(sessao, candidatura) {
    var vaga = D.obter('vaga', candidatura.vaga_id);
    var empresa = vaga ? D.obter('empresa', vaga.empresa_id) : null;
    return eRecrutadorDa(sessao, empresa);
  }

  /* Acesso ao painel do admin */
  function eAdmin(sessao) { return !!sessao && sessao.tipo === 'admin' && sessao.estado === 'ativa'; }

  /* Perfil público de outra pessoa: nunca abre a conta dela */
  function perfilPublico(perfil) {
    return {
      nome: perfil.nome, nome_utilizador: perfil.nome_utilizador,
      provincia: perfil.provincia, municipio: perfil.municipio, area: perfil.area, profissao: perfil.profissao,
      habilidades: perfil.habilidades, disponibilidade: perfil.disponibilidade, biografia: perfil.biografia,
      anos_experiencia: perfil.anos_experiencia, foto: perfil.foto
    };
  }

  /* Exportação */
  VO.permissoes = {
    podePublicar: podePublicar, podeEditarRequisitos: podeEditarRequisitos, podeCandidatar: podeCandidatar,
    eRecrutadorDa: eRecrutadorDa, eDono: eDono, podeVerCV: podeVerCV, eAdmin: eAdmin,
    perfilPublico: perfilPublico, QUARENTA_OITO_HORAS: QUARENTA_OITO_HORAS
  };
})(window.VO = window.VO || {});
