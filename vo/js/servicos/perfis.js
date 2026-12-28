/* ==========================================================================
   SERVIÇO DE PERFIS
   O que trata: o perfil do profissional: passos concluídos, "Perfil X% completo",
                 próximo passo a completar, nome de utilizador e perfil público.
   Onde é usado: passos do profissional, Início, Perfil, pesquisa de profissionais,
                 candidatos do recrutador.
   O que se pode mudar: a lista de pontos que contam para a percentagem (PONTOS).
   Regras: a percentagem não dá notas nem posições; o perfil não pode ser escondido
           das pesquisas; telefone, e-mail, data de nascimento, candidaturas e CV
           são privados.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var C = VO.dadosTemporarios.catalogo;

  /* Passos da criação do perfil: número, título e se aceita "Saltar" */
  var PASSOS = [
    { n: 1, titulo: 'Foto de perfil', salto: true },
    { n: 2, titulo: 'Quem é' },
    { n: 3, titulo: 'Data de nascimento' },
    { n: 4, titulo: 'Província e município' },
    { n: 5, titulo: 'Área profissional' },
    { n: 6, titulo: 'Profissão' },
    { n: 7, titulo: 'Formação' },
    { n: 8, titulo: 'Anos de profissão' },
    { n: 9, titulo: 'Habilidades' },
    { n: 10, titulo: 'Disponibilidade' },
    { n: 11, titulo: 'Que vagas quer ver' },
    { n: 12, titulo: 'Empresas a seguir', salto: true },
    { n: 13, titulo: 'Resumo' }
  ];

  /* O que conta para "Perfil X% completo" depois dos passos */
  var EXTRAS = [
    { id: 'foto', titulo: 'Adicionar uma foto de perfil', rotulo: 'Foto de perfil', passo: 1 },
    { id: 'biografia', titulo: 'Escrever uma biografia', rotulo: 'Biografia', seccao: 'apresentacao' },
    { id: 'experiencia', titulo: 'Acrescentar a sua experiência', rotulo: 'Experiência', seccao: 'experiencia' },
    { id: 'formacao', titulo: 'Indicar a sua formação', rotulo: 'Formação', seccao: 'formacao' },
    { id: 'idiomas', titulo: 'Indicar os idiomas que fala', rotulo: 'Idiomas', seccao: 'idiomas' },
    { id: 'projetos', titulo: 'Mostrar os seus projetos', rotulo: 'Projetos', seccao: 'projetos' },
    { id: 'cv', titulo: 'Carregar o seu CV', rotulo: 'CV', seccao: 'cv' }
  ];

  /* Perfil de um utilizador */
  function porUtilizador(id) {
    return D.listar('perfil', function (p) { return p.utilizador_id === Number(id) || p.utilizador_id === id; })[0] || null;
  }

  /* Marca um passo como concluído e avança para o seguinte */
  function concluirPasso(perfil, n) {
    var feitos = perfil.passos_concluidos || [];
    if (feitos.indexOf(n) === -1) { feitos.push(n); }
    var alteracoes = { passos_concluidos: feitos.slice().sort(function (a, b) { return a - b; }) };
    if (n >= (perfil.passo_atual || 1) && n < PASSOS.length) { alteracoes.passo_atual = n + 1; }
    return D.atualizar('perfil', perfil.id, alteracoes);
  }

  /* "Entrar na VO": o perfil fica pronto */
  function concluir(perfil) {
    var feitos = (perfil.passos_concluidos || []).slice();
    if (feitos.indexOf(PASSOS.length) === -1) { feitos.push(PASSOS.length); }
    return D.atualizar('perfil', perfil.id, {
      pronto: true, passos_concluidos: feitos, passo_atual: PASSOS.length, perfil_completo_em: new Date().toISOString()
    });
  }

  /* Se um ponto extra está feito */
  function temExtra(perfil, extra) {
    if (!perfil) { return false; }
    switch (extra) {
      case 'foto': return !!perfil.foto;
      case 'biografia': return !!(perfil.biografia && perfil.biografia.trim());
      case 'experiencia': return D.listar('experiencia', function (x) { return x.perfil_id === perfil.id; }).length > 0;
      case 'formacao': return D.listar('formacao', function (x) { return x.perfil_id === perfil.id; }).length > 0;
      case 'idiomas': return D.listar('idioma', function (x) { return x.perfil_id === perfil.id; }).length > 0;
      case 'projetos': return D.listar('projeto', function (x) { return x.perfil_id === perfil.id; }).length > 0;
      case 'cv': return !!perfil.cv;
      default: return false;
    }
  }

  /* Percentagem: cada passo e cada ponto extra valem o mesmo peso */
  function percentagem(perfil) {
    if (!perfil) { return 0; }
    var feitos = (perfil.passos_concluidos || []).length;
    var extras = EXTRAS.filter(function (e) { return temExtra(perfil, e.id); }).length;
    return Math.round(((feitos + extras) / (PASSOS.length + EXTRAS.length)) * 100);
  }

  /* O próximo ponto por completar, por ordem; null se já está completo */
  function proximoPasso(perfil) {
    if (!perfil) { return { id: 'passos', titulo: 'Começar a criar o seu perfil', rota: 'profissional/passos/1' }; }
    if (!perfil.pronto) { return { id: 'passos', titulo: 'Terminar de criar o seu perfil', rota: 'profissional/passos/' + (perfil.passo_atual || 1) }; }
    for (var i = 0; i < EXTRAS.length; i += 1) {
      if (!temExtra(perfil, EXTRAS[i].id)) { return EXTRAS[i]; }
    }
    return null;
  }

  /* Já tem tudo feito (para celebrar a primeira vez) */
  function estaCompleto(perfil) { return proximoPasso(perfil) === null; }

  /* Nome de utilizador já existente noutra conta */
  function nomeUtilizadorExistente(nome, proprioId) {
    var n = (nome || '').trim().toLowerCase();
    if (!n) { return false; }
    return D.listar('perfil').some(function (p) { return p.id !== proprioId && (p.nome_utilizador || '').toLowerCase() === n; });
  }

  /* Sugestões de nome de utilizador a partir do nome */
  function sugerirNomes(nome) {
    var base = (nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    if (!base) { return []; }
    return [base, base + '_ao'];
  }

  /* Perfil público (sem nada privado) com as suas listas */
  function publicoDe(utilizadorId) {
    var perfil = porUtilizador(utilizadorId);
    if (!perfil) { return null; }
    var porPerfil = function (col) { return D.listar(col, function (x) { return x.perfil_id === perfil.id; }); };
    return {
      utilizador_id: perfil.utilizador_id,
      nome: perfil.nome, nome_utilizador: perfil.nome_utilizador,
      provincia: perfil.provincia, municipio: perfil.municipio, area: perfil.area, profissao: perfil.profissao,
      habilidades: perfil.habilidades, disponibilidade: perfil.disponibilidade, biografia: perfil.biografia,
      anos_experiencia: perfil.anos_experiencia, tem_formacao: perfil.tem_formacao, foto: perfil.foto,
      experiencia: porPerfil('experiencia'), formacao: porPerfil('formacao'), idiomas: porPerfil('idioma'), projetos: porPerfil('projeto'),
      percentagem: percentagem(perfil)
    };
  }

  /* Pesquisa de profissionais por nome, profissão ou habilidade */
  function pesquisar(termo, filtro) {
    var t = (termo || '').trim().toLowerCase();
    return D.listar('perfil', function (p) {
      if (!p.pronto) { return false; }
      if (filtro && !filtro(p)) { return false; }
      if (!t) { return true; }
      var alvo = [p.nome, p.nome_utilizador, p.profissao, p.area].concat(p.habilidades || []).join(' ').toLowerCase();
      return alvo.indexOf(t) !== -1;
    });
  }

  /* Exportação */
  VO.perfis = {
    PASSOS: PASSOS, EXTRAS: EXTRAS, porUtilizador: porUtilizador, concluirPasso: concluirPasso, concluir: concluir,
    temExtra: temExtra, percentagem: percentagem, proximoPasso: proximoPasso, estaCompleto: estaCompleto,
    nomeUtilizadorExistente: nomeUtilizadorExistente, sugerirNomes: sugerirNomes,
    publicoDe: publicoDe, pesquisar: pesquisar
  };
})(window.VO = window.VO || {});
