/* ==========================================================================
   COMPONENTE: SELETOR DE CONTACTO
   O que trata: o seletor "E-mail | Telefone" comum ao login, à recuperação e ao registo.
   Onde é usado: js/paginas/publicas/*.js através de VO.contacto.ligar(form).
   O que se pode mudar: a chave que lembra a última escolha.
   Regras: trocar de opção não apaga o que foi escrito; o sistema lembra a última escolha.
   ========================================================================== */
(function (VO) {
  'use strict';

  var Z = VO.armazenamento;
  var CHAVE = 'metodo_contacto';

  /* Mostra o campo do método escolhido; o outro fica escondido, mas com o que foi escrito */
  function alternar(form, metodo) {
    form.querySelectorAll('[data-metodo]').forEach(function (bloco) {
      var ativo = bloco.getAttribute('data-metodo') === metodo;
      bloco.hidden = !ativo;
      var campo = bloco.querySelector('input');
      if (campo) { campo.disabled = !ativo; }
    });
  }

  /* Liga o seletor de um formulário */
  function ligar(form) {
    var radios = form.querySelectorAll('input[name="metodo"]');
    if (!radios.length) { return; }
    var lembrado = Z.ler(CHAVE, 'email');
    radios.forEach(function (r) { r.checked = r.value === lembrado; });
    alternar(form, lembrado);
    radios.forEach(function (r) {
      r.addEventListener('change', function () {
        alternar(form, r.value);
        Z.guardar(CHAVE, r.value);
        var bloco = form.querySelector('[data-metodo="' + r.value + '"] input');
        if (bloco) { bloco.focus(); }
      });
    });
  }

  /* Método e valor neste momento: {metodo, valor, nomeCampo, invalido} */
  function atual(form) {
    var metodo = 'email';
    form.querySelectorAll('input[name="metodo"]').forEach(function (r) { if (r.checked) { metodo = r.value; } });
    var campo = form.elements[metodo === 'email' ? 'email' : 'telefone'];
    var valor = campo ? campo.value.trim() : '';
    return {
      metodo: metodo, valor: valor, nomeCampo: metodo,
      valido: metodo === 'email' ? VO.validacao.email(valor) : VO.validacao.telefone(valor)
    };
  }

  /* Contacto escondido a meio, para mostrar sem revelar tudo: a••••@g•••.com */
  function mascarado(contacto) {
    if (!contacto) { return ''; }
    if (contacto.indexOf('@') !== -1) {
      var partes = contacto.split('@');
      return partes[0].slice(0, 1) + '••••@' + partes[1].slice(0, 1) + '•••';
    }
    return contacto.slice(0, 3) + '•••' + contacto.slice(-2);
  }

  /* Exportação */
  VO.contacto = { ligar: ligar, atual: atual, mascarado: mascarado };
})(window.VO = window.VO || {});
