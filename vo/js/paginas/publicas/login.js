/* ==========================================================================
   ENTRAR NA VO
   O que trata: validar o formulário de entrada, entrar, respeitar a separação de contas
                 e levar ao destino pedido ou ao início do tipo de conta.
   Onde é usado: paginas/login/index.html.
   O que se pode mudar: os textos dos erros.
   Regras: erro "Dados de acesso incorretos" sem revelar se a conta existe; "A entrar..."
           e impedir o duplo clique; Enter envia; gestores de palavras-passe funcionam.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var Fm = VO.formulario;
  var A = VO.autenticacao;
  var Z = VO.armazenamento;

  function iniciar() {
    var form = document.getElementById('login-form');
    if (!form) { return; }
    Fm.iniciar(form);
    VO.contacto.ligar(form);
    var alerta = form.querySelector('[data-alerta]');

    /* Para onde ir depois de entrar: o destino pedido, se for da área desta conta */
    function destinoDepois(conta) {
      var parametros = R.atual().parametros;
      var destino = parametros.destino;
      var comum = ['definicoes', 'denunciar'];
      if (destino && R.ROTAS.indexOf(destino) !== -1 && (comum.indexOf(destino) !== -1 || VO.sessao.eDaArea(destino, conta.tipo))) {
        delete parametros.destino;
        return R.url(destino, parametros);
      }
      return null;
    }

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var c = VO.contacto.atual(form);
      if (!c.valor) { Fm.erro(form, c.nomeCampo, c.metodo === 'email' ? 'Escreva o seu e-mail.' : 'Escreva o seu telefone.'); return; }
      var passe = form.elements.palavra_passe.value;
      if (!passe) { Fm.erro(form, 'palavra_passe', 'Escreva a sua palavra-passe.'); return; }

      var r = A.entrar({ metodo: c.metodo, valor: c.valor, palavra_passe: passe });

      /* Contas por confirmar, sem tipo, suspensas ou em eliminação: cada uma ao seu ecrã */
      if (r.erro === 'por_confirmar') { Z.guardar('registo', { utilizador_id: r.conta.id }); R.trocar('registo/confirmar', { aviso: 'nao_confirmada' }); return; }
      if (r.erro === 'sem_tipo') { R.trocar('registo/tipo'); return; }
      if (r.erro === 'suspensa' || r.erro === 'eliminada') { R.trocar('conta-suspensa', { conta: r.conta.id, estado: r.erro === 'suspensa' ? 'suspensa' : 'eliminada' }); return; }
      if (r.erro) { Fm.alerta(alerta, 'erro', 'Dados de acesso incorretos', 'Confira o e-mail ou o telefone e a palavra-passe e tente de novo.'); return; }

      /* Entrou: sessão iniciada e aparência guardada na conta */
      VO.sessao.iniciar(r.conta.id);
      var preferencias = VO.conta.preferenciasDe(r.conta);
      if (preferencias.tema) { VO.tema.definir(preferencias.tema); }
      R.trocar(destinoDepois(r.conta) || VO.sessao.inicioDe(VO.sessao.atual()));
    });
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); } else { iniciar(); }
})(window.VO = window.VO || {});
