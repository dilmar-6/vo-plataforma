/* ==========================================================================
   SERVIÇO DE TEMA
   O que trata: a preferência de aparência ("Igual ao dispositivo", "Claro", "Escuro")
                 e a aplicação do tema antes de a página aparecer.
   Onde é usado: todas as páginas, no <head>, de forma síncrona; Definições > Aparência
                 liga os campos data-tema-opcao.
   O que se pode mudar: a chave de armazenamento e os valores possíveis em NOMES.
   Regras: por omissão segue o dispositivo (prefers-color-scheme), incluindo no login;
           só se muda em Definições > Aparência.
   ========================================================================== */
(function (VO) {
  'use strict';

  var CHAVE = 'vo:tema';
  var NOMES = { dispositivo: 'Igual ao dispositivo', claro: 'Claro', escuro: 'Escuro' };
  var ESCUTADORES = [];

  /* O que está guardado; sem escolha vale "dispositivo" */
  function preferida() {
    try {
      var v = localStorage.getItem(CHAVE);
      return NOMES[v] ? v : 'dispositivo';
    } catch (e) { return 'dispositivo'; }
  }

  /* O tema que o dispositivo está a usar neste momento */
  function doDispositivo() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }

  /* O tema realmente aplicado */
  function atual() {
    var p = preferida();
    return p === 'dispositivo' ? doDispositivo() : p;
  }

  /* Aplica o tema ao <html> e avisa os componentes (logótipo, mascotes) */
  function aplicar() {
    var tema = atual();
    document.documentElement.setAttribute('data-tema', tema);
    refletir();
    ESCUTADORES.forEach(function (fn) { fn(tema); });
  }

  /* Regista quem quer saber quando o tema muda */
  function aoMudar(fn) { ESCUTADORES.push(fn); }

  /* Guarda a escolha; "dispositivo" apaga a escolha */
  function definir(preferencia) {
    try {
      if (preferencia === 'dispositivo' || !NOMES[preferencia]) { localStorage.removeItem(CHAVE); }
      else { localStorage.setItem(CHAVE, preferencia); }
    } catch (e) { /* sem armazenamento: vale só para esta página */ }
    aplicar();
  }

  /* Escreve a preferência e o tema em uso nos textos da página */
  function refletir() {
    var p = document.querySelectorAll('[data-tema-preferencia-atual]');
    var t = document.querySelectorAll('[data-tema-atual]');
    var i;
    for (i = 0; i < p.length; i += 1) { p[i].textContent = NOMES[preferida()]; }
    for (i = 0; i < t.length; i += 1) { t[i].textContent = NOMES[atual()]; }
  }

  /* Liga os grupos de escolha de tema que existem na página */
  function ligarCampos() {
    var campos = document.querySelectorAll('[data-tema-opcao]');
    var escolha = preferida();
    campos.forEach(function (campo) {
      campo.checked = campo.value === escolha;
      campo.addEventListener('change', function () {
        if (campo.checked) { definir(campo.value); }
      });
    });
    refletir();
  }

  /* Segue o dispositivo enquanto não houver escolha */
  if (window.matchMedia) {
    var media = window.matchMedia('(prefers-color-scheme: dark)');
    var seguindo = function () { if (preferida() === 'dispositivo') { aplicar(); } };
    if (media.addEventListener) { media.addEventListener('change', seguindo); }
    else if (media.addListener) { media.addListener(seguindo); }
  }

  aplicar();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ligarCampos);
  } else {
    ligarCampos();
  }

  /* Exportação */
  VO.tema = { preferida: preferida, atual: atual, definir: definir, aoMudar: aoMudar, nomes: NOMES };
})(window.VO = window.VO || {});
