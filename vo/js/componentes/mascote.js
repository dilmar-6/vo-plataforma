/* ==========================================================================
   COMPONENTE: MASCOTE
   O que trata: um mascote por ecrã, com a mensagem em texto ao lado; imagem decorativa.
   Onde é usado: <vo-mascote tipo="login|boas-vindas|sucesso|assistente|conquista|duvida"
                 tamanho="dica|aviso|boas-vindas">.
   O que se pode mudar: CAMINHOS — os caminhos das seis imagens, num único sítio — e os
                 tamanhos em TAMANHOS.
   Regras: não recolorir, distorcer, cortar, espelhar nem redesenhar; um por ecrã; no
           recrutador só em boas-vindas, sucesso e ecrãs vazios; nunca em candidatura
           não selecionada, conta suspensa, denúncias, eliminação de conta, tabelas,
           listas de candidatos, decisões do recrutador nem admin.
           Enquanto os ficheiros não estiverem em assets/mascote/, o mascote não aparece.
   ========================================================================== */
(function (VO) {
  'use strict';

  /* Tipos de mascote e os seus ficheiros */
  var CAMINHOS = {
    login: 'assets/mascote/friend-robot-welcome-mascot.png',
    'boas-vindas': 'assets/mascote/01_login_boas_vindas.png',
    sucesso: 'assets/mascote/02_sucesso_confirmacao.png',
    assistente: 'assets/mascote/03_assistente_ajuda.png',
    conquista: 'assets/mascote/04_conquista_celebracao.png',
    duvida: 'assets/mascote/05_duvida_ajuda.png'
  };

  /* Lado da imagem em píxeis por tamanho: dica 64, aviso 120, boas-vindas 160/280 */
  var TAMANHOS = { dica: 64, aviso: 120, 'boas-vindas': 280 };

  /* <vo-mascote> */
  class VoMascote extends HTMLElement {
    connectedCallback() {
      var self = this;
      if (self._montado) { return; }
      self._montado = true;
      var tipo = self.getAttribute('tipo') || 'duvida';
      if (!CAMINHOS[tipo]) { self.remove(); return; }
      var tamanho = self.getAttribute('tamanho') || ((tipo === 'login' || tipo === 'boas-vindas') ? 'boas-vindas' : 'aviso');
      if (!TAMANHOS[tamanho]) { tamanho = 'aviso'; }
      self.setAttribute('data-tamanho', tamanho);

      /* Imagem decorativa: largura e altura definidas; some se o ficheiro não existir */
      var img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'eager'; /* há um mascote por ecrã: carrega já, para não saltar o texto */
      img.width = TAMANHOS[tamanho];
      img.height = TAMANHOS[tamanho];
      img.onerror = function () { self.hidden = true; };
      img.onload = function () { self.hidden = false; };
      self.hidden = true;
      self.appendChild(img);
      img.src = VO.rotas.recurso(CAMINHOS[tipo]);
    }
  }

  if (window.customElements) { window.customElements.define('vo-mascote', VoMascote); }

  /* Exportação */
  VO.mascotes = { CAMINHOS: CAMINHOS, TAMANHOS: TAMANHOS, tipos: Object.keys(CAMINHOS) };
})(window.VO = window.VO || {});
