/* ==========================================================================
   AMBIENTE DE EXEMPLO (página de trabalho em ferramentas/ambiente.html)
   O que trata: troca o menu e o cabeçalho entre o ambiente do profissional e o do
                 recrutador (?ambiente=recrutador) e mostra um aviso quando se pede
                 para terminar a sessão.
   Onde é usado: ferramentas/ambiente.html; não é um ecrã do produto.
   Regras: esta página não abre nem fecha sessões; o que aqui aparece é de exemplo.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;

  /* O que muda de um ambiente para o outro nesta página */
  var AMBIENTES = {
    profissional: { utilizador: 'Ana Exemplo', saudacao: 'Olá, Ana' },
    recrutador: { utilizador: 'Rui Exemplo', saudacao: 'Olá, Rui' }
  };

  /* Ambiente pedido no endereço: ?ambiente=recrutador; sem nada, o do profissional */
  function pedido() {
    var v = new URLSearchParams(window.location.search).get('ambiente');
    return AMBIENTES[v] ? v : 'profissional';
  }

  /* Troca o tipo de um componente já montado: recria-o com os mesmos atributos */
  function trocar(seletor, tipo, extra) {
    var antigo = document.querySelector(seletor);
    if (!antigo) { return null; }
    var novo = document.createElement(antigo.tagName.toLowerCase());
    Array.prototype.forEach.call(antigo.attributes, function (a) { novo.setAttribute(a.name, a.value); });
    novo.setAttribute('tipo', tipo);
    Object.keys(extra || {}).forEach(function (n) { novo.setAttribute(n, extra[n]); });
    antigo.replaceWith(novo);
    return novo;
  }

  function iniciar() {
    var tipo = pedido();
    var dados = AMBIENTES[tipo];

    /* As ligações da barra marcam o ambiente em uso */
    document.querySelectorAll('[data-ambiente]').forEach(function (a) {
      if (a.getAttribute('data-ambiente') === tipo) { a.setAttribute('aria-current', 'page'); }
      else { a.removeAttribute('aria-current'); }
    });

    /* Textos da página */
    var contexto = document.querySelector('[data-demo-contexto]');
    var nomes = VO.cabecalho ? VO.cabecalho.CONTEXTOS : {};
    if (contexto) { contexto.textContent = (nomes[tipo] || '') + ' · exemplo'; }
    var saudacao = document.querySelector('[data-demo-saudacao]');
    if (saudacao) { saudacao.textContent = dados.saudacao; }

    /* Cabeçalho e menu do ambiente pedido */
    trocar('vo-cabecalho', tipo, { utilizador: dados.utilizador });
    var menu = trocar('vo-menu', tipo);

    /* "Terminar sessão": nesta página só avisa (captura antes do componente) */
    var aviso = document.querySelector('[data-demo-aviso]');
    if (menu && aviso) {
      menu.addEventListener('click', function (e) {
        if (!e.target.closest || !e.target.closest('[data-menu-sair]')) { return; }
        e.preventDefault();
        e.stopImmediatePropagation();
        aviso.hidden = false;
        aviso.setAttribute('tabindex', '-1');
        aviso.focus();
      }, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }

  /* Exportação */
  VO.ambienteExemplo = { AMBIENTES: AMBIENTES, pedido: pedido };
})(window.VO = window.VO || {});
