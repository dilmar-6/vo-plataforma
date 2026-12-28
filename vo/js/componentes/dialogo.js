/* ==========================================================================
   COMPONENTE: DIÁLOGO DE CONFIRMAÇÃO
   O que trata: pedir confirmação e, quando preciso, o motivo, antes de uma ação
                 que não se desfaz.
   O que se pode mudar: os textos por omissão.
   Regras: nunca leva mascote; "Cancelar" fecha; o motivo obrigatório fica registado.
   Uso: VO.dialogo.confirmar({titulo, texto, motivo: {rotulo, obrigatorio}, confirmar, perigo})
        → promete {confirmado: true|false, motivo: '...'}
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;

  /* Abre o diálogo; resolve com a decisão e o motivo */
  function confirmar(o) {
    o = o || {};
    return new Promise(function (resolver) {
      /* Navegadores sem <dialog>: recurso para a caixa simples do navegador */
      if (!window.HTMLDialogElement || !window.HTMLDialogElement.prototype.showModal) {
        return resolver({ confirmado: window.confirm(o.texto || o.titulo), motivo: '' });
      }
      var id = 'dialogo-' + Math.random().toString(36).slice(2, 9);
      var caixa = U.elemento('<dialog class="vo-dialogo" aria-labelledby="' + id + '-titulo"></dialog>');
      caixa.innerHTML =
        '<form novalidate class="vo-formulario">' +
          '<div class="vo-dialogo__topo"><p class="vo-dialogo__titulo" id="' + id + '-titulo">' + U.esc(o.titulo || 'Confirmar') + '</p>' +
            '<button type="button" class="vo-botao-icone" data-dialogo-fechar aria-label="Fechar">' + U.icone('fechar') + '</button></div>' +
          '<p class="vo-dialogo__texto">' + U.esc(o.texto || '') + '</p>' +
          (o.detalhe || '') +
          (o.motivo
            ? '<div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="' + id + '-motivo">' + U.esc(o.motivo.rotulo || 'Motivo') +
                (o.motivo.obrigatorio ? '' : ' <span class="vo-campo__opcional">(opcional)</span>') + '</label>' +
              '<textarea class="vo-controlo" id="' + id + '-motivo" rows="3" maxlength="300"></textarea>' +
              (o.motivo.obrigatorio ? '<p class="vo-ajuda">O motivo fica registado.</p>' : '') + '</div>'
            : '') +
          '<div class="vo-dialogo__acoes">' +
            '<button type="button" class="vo-botao vo-botao--secundario" data-dialogo-cancelar>Cancelar</button>' +
            '<button type="submit" class="vo-botao ' + (o.perigo ? 'vo-botao--perigo' : 'vo-botao--principal') + '">' + U.esc(o.confirmar || 'Confirmar') + '</button>' +
          '</div>' +
        '</form>';
      document.body.appendChild(caixa);
      var form = caixa.querySelector('form');
      var texto = caixa.querySelector('textarea');

      /* Fecha com a decisão; com motivo obrigatório vazio, não fecha */
      function fechar(confirmado) {
        var motivo = texto ? texto.value.trim() : '';
        if (confirmado && o.motivo && o.motivo.obrigatorio && !motivo) {
          VO.formulario.erro(form, texto, 'Escreva o motivo, para ficar registado.');
          return;
        }
        caixa.close();
        caixa.remove();
        resolver({ confirmado: confirmado, motivo: motivo });
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); fechar(true); });
      caixa.querySelector('[data-dialogo-cancelar]').addEventListener('click', function () { fechar(false); });
      caixa.querySelector('[data-dialogo-fechar]').addEventListener('click', function () { fechar(false); });
      caixa.addEventListener('cancel', function (e) { e.preventDefault(); fechar(false); });
      /* Tocar fora fecha */
      caixa.addEventListener('click', function (e) { if (e.target === caixa) { fechar(false); } });
      caixa.showModal();
      (texto || caixa.querySelector('[data-dialogo-cancelar]')).focus();
    });
  }

  /* Exportação */
  VO.dialogo = { confirmar: confirmar };
})(window.VO = window.VO || {});
