/* ==========================================================================
   COMPONENTE: CABEÇALHO
   O que trata: barra translúcida presa ao topo com a marca (telemóvel e tablet), o título
                 do ecrã, as notificações, o utilizador e Definições.
   Onde é usado: <vo-cabecalho titulo="..."> nos ecrãs internos.
   O que se pode mudar: os textos dos contextos por tipo de conta.
   Regras: o nome e as notificações vêm da sessão; os destinos são sempre as rotas.
   Nota: os atributos utilizador, notificacoes e href-* só servem as páginas de
           trabalho em ferramentas/, que não têm sessão própria.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var S = VO.sessao;
  var U = VO.dom;

  /* Texto de contexto por tipo de conta */
  var CONTEXTOS = { profissional: 'Ambiente do profissional', recrutador: 'Ambiente do recrutador', admin: 'Administração' };

  /* <vo-cabecalho> */
  class VoCabecalho extends HTMLElement {
    connectedCallback() {
      var self = this;
      if (self._montado) { return; }
      self._montado = true;
      var sessao = S.atual();
      var tipo = self.getAttribute('tipo') || (sessao ? sessao.tipo : 'profissional');
      var titulo = self.getAttribute('titulo') || '';
      var contexto = self.getAttribute('contexto') || CONTEXTOS[tipo] || '';
      var nome = self.getAttribute('utilizador') || (sessao ? sessao.nome : '');
      var naoLidas = self.getAttribute('notificacoes') !== null ? Number(self.getAttribute('notificacoes')) : (sessao ? VO.avisos.naoLidas(sessao.id) : 0);
      var perfil = tipo === 'admin' ? R.url('definicoes') : R.url(tipo + '/perfil');
      /* Destino de uma ligação: o atributo href-<nome> (páginas de trabalho) ou a rota */
      var destino = function (nome, rota) {
        var manual = self.getAttribute('href-' + nome);
        return manual !== null ? manual : rota;
      };
      var inicio = destino('inicio', R.url(tipo === 'admin' ? 'admin' : tipo + '/inicio'));
      var notificacoes = destino('notificacoes', R.url(tipo + '/notificacoes'));
      var definicoes = destino('definicoes', R.url('definicoes'));
      perfil = destino('perfil', perfil);
      /* O admin não recebe avisos: não tem sino */
      var sino = tipo === 'admin' ? '' :
            '<a class="vo-botao-icone vo-cabecalho__notificacoes" href="' + notificacoes + '" aria-label="Notificações' + (naoLidas ? ', ' + naoLidas + ' por ler' : '') + '">' + U.icone('notificacoes') +
              (naoLidas ? '<span class="vo-cabecalho__contador">' + naoLidas + '</span>' : '') + '</a>';

      self.innerHTML =
        '<header class="vo-cabecalho__barra">' +
          '<a class="vo-cabecalho__marca" href="' + inicio + '" aria-label="VO — Início"><vo-logotipo tamanho="compacto"></vo-logotipo></a>' +
          '<div class="vo-cabecalho__texto"><p class="vo-legenda vo-cabecalho__contexto">' + contexto + '</p>' +
            '<p class="vo-cabecalho__titulo">' + titulo + '</p></div>' +
          '<div class="vo-cabecalho__acoes">' +
            sino +
            '<a class="vo-cabecalho__utilizador" href="' + perfil + '">' + U.avatar(nome, null, 'p') + '<span class="vo-cabecalho__nome">' + nome + '</span></a>' +
            '<a class="vo-botao-icone" href="' + definicoes + '" aria-label="Definições">' + U.icone('definicoes') + '</a>' +
          '</div>' +
        '</header>';
    }
  }

  if (window.customElements) { window.customElements.define('vo-cabecalho', VoCabecalho); }

  /* Exportação */
  VO.cabecalho = { CONTEXTOS: CONTEXTOS };
})(window.VO = window.VO || {});
