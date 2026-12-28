/* ==========================================================================
   COMPONENTE: MENU
   O que trata: o menu de cada ambiente — barra inferior no telemóvel e tablet, menu
                 lateral no computador — com a marca, os itens, o contador de notificações,
                 Definições e "Terminar sessão".
   Onde é usado: <vo-menu tipo="profissional|recrutador|admin" ativo="id do item">.
   O que se pode mudar: ITENS (os itens de cada ambiente).
   Regras: profissional → Início, Vagas, Candidaturas, Notificações, Perfil;
           recrutador → Início, Vagas, Candidatos, Entrevistas, Perfil;
           admin → Utilizadores, Empresas, Vagas, Denúncias, Estatísticas.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var S = VO.sessao;
  var U = VO.dom;

  /* Itens de cada ambiente */
  var ITENS = {
    profissional: [
      { id: 'inicio', texto: 'Início', icone: 'inicio', rota: 'profissional/inicio' },
      { id: 'vagas', texto: 'Vagas', icone: 'vaga', rota: 'profissional/vagas' },
      { id: 'candidaturas', texto: 'Candidaturas', icone: 'ficheiros', rota: 'profissional/candidaturas' },
      { id: 'notificacoes', texto: 'Notificações', icone: 'notificacoes', rota: 'profissional/notificacoes' },
      { id: 'perfil', texto: 'Perfil', icone: 'utilizador', rota: 'profissional/perfil' }
    ],
    recrutador: [
      { id: 'inicio', texto: 'Início', icone: 'inicio', rota: 'recrutador/inicio' },
      { id: 'vagas', texto: 'Vagas', icone: 'vaga', rota: 'recrutador/vagas' },
      { id: 'candidatos', texto: 'Candidatos', icone: 'utilizadores', rota: 'recrutador/candidatos' },
      { id: 'entrevistas', texto: 'Entrevistas', icone: 'calendario', rota: 'recrutador/entrevistas' },
      { id: 'perfil', texto: 'Perfil', icone: 'empresa', rota: 'recrutador/perfil' }
    ],
    admin: [
      { id: 'utilizadores', texto: 'Utilizadores', icone: 'utilizadores', rota: 'admin', parametros: { secao: 'utilizadores' } },
      { id: 'empresas', texto: 'Empresas', icone: 'empresa', rota: 'admin', parametros: { secao: 'empresas' } },
      { id: 'vagas', texto: 'Vagas', icone: 'vaga', rota: 'admin', parametros: { secao: 'vagas' } },
      { id: 'denuncias', texto: 'Denúncias', icone: 'denunciar', rota: 'admin', parametros: { secao: 'denuncias' } },
      { id: 'estatisticas', texto: 'Estatísticas', icone: 'estatisticas', rota: 'admin', parametros: { secao: 'estatisticas' } }
    ]
  };

  /* <vo-menu> */
  class VoMenu extends HTMLElement {
    connectedCallback() {
      var self = this;
      if (self._montado) { return; }
      self._montado = true;
      /* O menu é o do tipo de conta em sessão, a menos que a página indique outro */
      var tipo = self.getAttribute('tipo') || (S.atual() ? S.atual().tipo : 'profissional');
      var ativo = self.getAttribute('ativo') || '';
      var itens = ITENS[tipo] || ITENS.profissional;
      var sessao = S.atual();
      var naoLidas = sessao && tipo !== 'admin' ? VO.avisos.naoLidas(sessao.id) : 0;

      /* Destino de um item: o atributo href-<id> (páginas de trabalho) ou a rota real */
      var destino = function (item) {
        var manual = self.getAttribute('href-' + item.id);
        return manual || R.url(item.rota, item.parametros);
      };

      self.innerHTML =
        '<nav class="vo-menu__painel" aria-label="Menu principal">' +
          '<div class="vo-menu__marca"><a href="' + destino(itens[0]) + '" aria-label="VO — Início"><vo-logotipo></vo-logotipo></a></div>' +
          '<ul class="vo-menu__lista">' + itens.map(function (item) {
            var classe = 'vo-menu__item' + (item.id === ativo ? ' vo-menu__item--ativo' : '');
            var atual = item.id === ativo ? ' aria-current="page"' : '';
            var contador = item.id === 'notificacoes' && naoLidas ? '<span class="vo-menu__contador">' + naoLidas + '</span>' : '';
            return '<li><a class="' + classe + '" href="' + destino(item) + '"' + atual + '>' + U.icone(item.icone) + '<span>' + item.texto + '</span>' + contador + '</a></li>';
          }).join('') + '</ul>' +
          '<div class="vo-menu__fim">' +
            '<a class="vo-menu__item" href="' + R.url('definicoes') + '">' + U.icone('definicoes') + '<span>Definições</span></a>' +
            '<button type="button" class="vo-menu__item" data-menu-sair>' + U.icone('sair') + '<span>Terminar sessão</span></button>' +
          '</div>' +
        '</nav>';

      /* Terminar sessão: limpa a sessão e volta à entrada; o botão de voltar não reabre a área */
      self.querySelector('[data-menu-sair]').addEventListener('click', function () {
        S.terminar();
        R.trocar('login');
      });
    }
  }

  if (window.customElements) { window.customElements.define('vo-menu', VoMenu); }

  /* Exportação */
  VO.menu = { ITENS: ITENS };
})(window.VO = window.VO || {});
