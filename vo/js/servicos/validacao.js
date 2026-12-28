/* ==========================================================================
   SERVIÇO DE VALIDAÇÃO
   O que trata: as regras de validação dos campos (e-mail, telefone, datas, códigos).
   Onde é usado: login, registo, recuperação, passos, formulários de vaga e Definições.
   O que se pode mudar: as regras em baixo. Regras ainda por confirmar com a UX:
                 palavra-passe (mínimo 8 caracteres), nome de utilizador e NIF
                 (9 ou 10 dígitos).
   ========================================================================== */
(function (VO) {
  'use strict';

  /* Texto sem espaços à volta; vazio conta como inválido */
  function vazia(v) { return typeof v !== 'string' || v.trim() === ''; }

  /* E-mail: algo@algo.dominio */
  function email(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim()); }

  /* Só os algarismos de um texto */
  function digitos(v) { return (v || '').replace(/\D/g, ''); }

  /* Telefone angolano: 9 algarismos começados por 9 (aceita o prefixo 244) */
  function telefone(v) {
    var d = digitos(v);
    if (d.length === 12 && d.indexOf('244') === 0) { d = d.slice(3); }
    return /^[9]\d{8}$/.test(d);
  }

  /* Telefone já sem o prefixo, pronto a guardar */
  function telefoneLimpo(v) {
    var d = digitos(v);
    if (d.length === 12 && d.indexOf('244') === 0) { d = d.slice(3); }
    return d;
  }

  /* Palavra-passe: obrigatória com pelo menos 8 caracteres */
  function palavraPasse(v) { return typeof v === 'string' && v.length >= 8; }

  /* Código de confirmação: 6 algarismos */
  function codigo(v) { return /^\d{6}$/.test((v || '').trim()); }

  /* NIF: 9 ou 10 algarismos */
  function nif(v) { return /^\d{9,10}$/.test(digitos(v)); }

  /* Nome de utilizador: 3 a 30 letras, números, ponto, hífen ou sublinhado */
  function nomeUtilizador(v) { return /^[a-zA-Z0-9._-]{3,30}$/.test(v) && /^[a-zA-Z0-9]/.test(v); }

  /* Nome próprio: pelo menos duas letras */
  function nome(v) { return (v || '').replace(/[^a-zA-ZÀ-ÿ]/g, '').length >= 2; }

  /* Ano e mês (AAAA-MM), usados em experiências */
  function anoMes(v) { return /^\d{4}-\d{2}$/.test(v) && Number(v.slice(5)) >= 1 && Number(v.slice(5)) <= 12; }

  /* Ligação (URL) */
  function url(v) { return /^https?:\/\/[^\s]+$/i.test((v || '').trim()); }

  /* Data AAAA-MM-DD válida no calendário */
  function dataValida(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { return false; }
    var d = new Date(v + 'T12:00:00');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }

  /* Idade em anos numa data; null se a data for inválida */
  function idade(dataNascimento, hoje) {
    if (!dataValida(dataNascimento)) { return null; }
    var n = new Date(dataNascimento + 'T00:00:00');
    var h = hoje || new Date();
    var anos = h.getFullYear() - n.getFullYear();
    var m = h.getMonth() - n.getMonth();
    if (m < 0 || (m === 0 && h.getDate() < n.getDate())) { anos -= 1; }
    return anos;
  }

  /* Data de nascimento: tem de dar 18 anos ou mais hoje */
  function maiorDeIdade(dataNascimento) {
    var anos = idade(dataNascimento);
    return anos !== null && anos >= 18 && anos < 130;
  }

  /* Exportação */
  VO.validacao = {
    vazia: vazia, email: email, digitos: digitos, telefone: telefone, telefoneLimpo: telefoneLimpo,
    palavraPasse: palavraPasse, codigo: codigo, nif: nif, nomeUtilizador: nomeUtilizador, nome: nome,
    anoMes: anoMes, url: url, dataValida: dataValida, idade: idade, maiorDeIdade: maiorDeIdade
  };
})(window.VO = window.VO || {});
