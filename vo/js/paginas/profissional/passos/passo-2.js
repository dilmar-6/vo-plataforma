/* ==========================================================================
   QUEM É
   O que trata: nome completo e nome de utilizador; avisa em tempo real se o nome de utilizador já existe.
   Onde é usado: paginas/profissional/passos/2/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;

  var NUMERO = 2;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var campoNome = form.elements.nome;
    var campoUser = form.elements.nome_utilizador;
    var aviso = form.querySelector('[data-aviso-nome]');
    var temporizador = null;

    /* Aviso em tempo real quando o nome de utilizador já é de outra pessoa */
    function avisar() {
      var nome = campoUser.value.trim();
      if (V.nomeUtilizador(nome) && VO.perfis.nomeUtilizadorExistente(nome, p.id)) {
        var sugestoes = VO.perfis.sugerirNomes(campoNome.value).filter(function (s) { return !VO.perfis.nomeUtilizadorExistente(s, p.id); });
        Fm.alerta(aviso, 'aviso', 'Este nome de utilizador já existe', 'Escolha outro.' + (sugestoes.length ? ' Sugestões: ' + sugestoes.join(', ') + '.' : ''));
      } else {
        Fm.alerta(aviso, null);
      }
    }
    campoUser.addEventListener('input', function () { if (temporizador) { clearTimeout(temporizador); } temporizador = setTimeout(avisar, 350); });

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/1',
      guardar: function (dados, serio) {
        var nome = campoNome.value.trim();
        var user = campoUser.value.trim();
        if (serio) {
          if (!V.nome(nome)) { return { campo: 'nome', erro: 'Escreva o seu nome completo.' }; }
          if (!V.nomeUtilizador(user)) { return { campo: 'nome_utilizador', erro: 'Use 3 a 30 letras, números, ponto, hífen ou sublinhado, sem espaços.' }; }
          if (VO.perfis.nomeUtilizadorExistente(user, p.id)) { return { campo: 'nome_utilizador', erro: 'Este nome de utilizador já existe. Escolha outro.' }; }
        }
        D.atualizar('perfil', p.id, { nome: nome || '', nome_utilizador: user || '' });
      },
      aoConcluir: function () { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; },
      aoCarregar: function () { campoNome.value = p.nome || ''; campoUser.value = p.nome_utilizador || ''; }
    });
  });
})(window.VO = window.VO || {});
