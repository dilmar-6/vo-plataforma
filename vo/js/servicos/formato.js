/* ==========================================================================
   SERVIÇO DE FORMATO
   O que trata: escrever datas, horas, dinheiro e nomes em português, e proteger texto
                 que vem dos utilizadores antes de o pôr numa página.
   Onde é usado: todos os ecrãs que mostram dados.
   O que se pode mudar: os nomes dos meses e o formato do dinheiro (kwanzas).
   ========================================================================== */
(function (VO) {
  'use strict';

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  /* Transforma <, >, & e " em texto seguro para HTML */
  function escapar(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Objeto Date a partir de AAAA-MM-DD ou de uma data ISO */
  function dataDe(v) {
    if (!v) { return null; }
    var d = new Date(v.length === 10 ? v + 'T12:00:00' : v);
    return isNaN(d.getTime()) ? null : d;
  }

  /* 12 de março de 2026 */
  function data(v) {
    var d = dataDe(v);
    return d ? d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear() : '';
  }

  /* 12/03/2026 */
  function dataCurta(v) {
    var d = dataDe(v);
    if (!d) { return ''; }
    var dois = function (n) { return (n < 10 ? '0' : '') + n; };
    return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* 14:30 */
  function hora(v) {
    var d = dataDe(v);
    if (!d) { return ''; }
    var dois = function (n) { return (n < 10 ? '0' : '') + n; };
    return dois(d.getHours()) + ':' + dois(d.getMinutes());
  }

  /* quinta-feira, 12 de março, 14:30 */
  function dataHora(v) {
    var d = dataDe(v);
    return d ? DIAS[d.getDay()] + ', ' + data(v) + ', ' + hora(v) : '';
  }

  /* "hoje", "ontem", "há 3 dias", "há 2 semanas", "há 5 meses" */
  function haQuanto(v) {
    var d = dataDe(v);
    if (!d) { return ''; }
    var dias = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (dias < 0) { return 'em ' + data(v); }
    if (dias === 0) { return 'hoje'; }
    if (dias === 1) { return 'ontem'; }
    if (dias < 7) { return 'há ' + dias + ' dias'; }
    if (dias < 30) { var s = Math.round(dias / 7); return 'há ' + s + (s === 1 ? ' semana' : ' semanas'); }
    var m = Math.round(dias / 30);
    return 'há ' + m + (m === 1 ? ' mês' : ' meses');
  }

  /* Daqui a quanto tempo (para prazos): "em 5 dias", "hoje" */
  function emQuanto(v) {
    var d = dataDe(v);
    if (!d) { return ''; }
    var dias = Math.round((d.getTime() - Date.now()) / 86400000);
    if (dias < 0) { return 'prazo terminado'; }
    if (dias === 0) { return 'termina hoje'; }
    if (dias === 1) { return 'termina amanhã'; }
    return 'termina em ' + dias + ' dias';
  }

  /* 250 000 Kz (kwanzas, sem cêntimos) */
  function dinheiro(n) {
    if (n === null || n === undefined || n === '') { return 'A combinar'; }
    var s = String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return s + ' Kz';
  }

  /* Iniciais de um nome: "Ana Domingos" → "AD" */
  function iniciais(nome) {
    var partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) { return 'VO'; }
    return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }

  /* Lista em texto: "Redes, Windows e Excel" */
  function lista(valores) {
    var v = (valores || []).filter(Boolean);
    if (v.length === 0) { return ''; }
    if (v.length === 1) { return v[0]; }
    return v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
  }

  /* Exportação */
  VO.formato = {
    escapar: escapar, dataDe: dataDe, data: data, dataCurta: dataCurta, hora: hora, dataHora: dataHora,
    haQuanto: haQuanto, emQuanto: emQuanto, dinheiro: dinheiro, iniciais: iniciais, lista: lista
  };
})(window.VO = window.VO || {});
