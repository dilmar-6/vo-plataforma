/* ==========================================================================
   COMPONENTE: LOGÓTIPO
   O que trata: apresentar o logótipo da VO e trocá-lo automaticamente com o tema.
   Onde é usado: <vo-logotipo tamanho="compacto|grande"> em todas as páginas.
   O que se pode mudar: CAMINHOS (único sítio com os ficheiros).
   Regras: não recolorir, esticar, rodar nem acrescentar sombra; manter espaço livre.
           Tema claro (branco) → logótipo "black" (logo_vo_black.svg, "V" a preto);
           tema escuro (preto) → logótipo normal (logo_vo.svg, "V" branco).
   ========================================================================== */
(function (VO) {
  'use strict';

  /* Caminhos dos logótipos, por tema: num único sítio */
  var CAMINHOS = { claro: 'assets/logotipos/logo_vo_black.svg', escuro: 'assets/logotipos/logo_vo.svg' };

  /* O ícone do separador acompanha o tema */
  function atualizarSeparador(tema) {
    var link = document.querySelector('link[rel="icon"][data-logotipo]');
    if (link) { link.href = VO.rotas.recurso(CAMINHOS[tema]); }
  }

  /* <vo-logotipo>: a imagem muda quando o tema muda */
  class VoLogotipo extends HTMLElement {
    connectedCallback() {
      var self = this;
      if (!self.querySelector('img')) {
        self.innerHTML = '<img class="vo-logotipo__imagem" alt="VO" width="148" height="36" src="' + VO.rotas.recurso(CAMINHOS[VO.tema.atual()]) + '">';
      }
      self._aoTrocar = function (tema) { self.querySelector('img').src = VO.rotas.recurso(CAMINHOS[tema]); };
      VO.tema.aoMudar(self._aoTrocar);
    }
    disconnectedCallback() { this._aoTrocar = null; }
  }

  if (window.customElements) { window.customElements.define('vo-logotipo', VoLogotipo); }
  VO.tema.aoMudar(atualizarSeparador);
  atualizarSeparador(VO.tema.atual());

  /* Exportação */
  VO.logotipos = { CAMINHOS: CAMINHOS, porTema: function (tema) { return CAMINHOS[tema]; } };
})(window.VO = window.VO || {});
