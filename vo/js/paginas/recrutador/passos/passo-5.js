/* ==========================================================================
   PASSO 5 DO RECRUTADOR: NOME E CONTACTO DO RECRUTADOR
   O que trata: o nome de quem recruta e um contacto — e-mail ou telefone — para a VO.
   Onde é usado: paginas/recrutador/passos/5/index.html.
   Regra: trocar entre e-mail e telefone não apaga o que foi escrito.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dados;
  var V = VO.validacao;
  var C = VO.contacto;

  var NUMERO = 5;
  var TOTAL = 7;

  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }
    C.ligar(form);

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'recrutador/passos/4',
      guardar: function (dados, serio) {
        var nome = (dados.nome_recrutador || '').trim();
        var contacto = C.atual(form);
        if (serio && !V.nome(nome)) { return { campo: 'nome_recrutador', erro: 'Escreva o seu nome.' }; }
        if (serio && !contacto.valor) { return { campo: contacto.metodo, erro: 'Indique um contacto.' }; }
        if (serio && !contacto.valido) { return { campo: contacto.metodo, erro: contacto.metodo === 'email' ? 'Escreva um e-mail válido.' : 'O telefone tem 9 algarismos, começados por 9.' }; }
        if (nome || contacto.valor) { D.atualizar('empresa', e.id, { nome_recrutador: nome, contacto_recrutador: contacto.valor }); }
      },
      aoConcluir: function () { return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; },
      aoCarregar: function () {
        form.elements.nome_recrutador.value = e.nome_recrutador || '';
        /* O contacto guardado volta ao campo certo (e-mail ou telefone) */
        var c = e.contacto_recrutador || '';
        if (c) {
          var eTelefone = c.indexOf('@') === -1;
          var radio = form.querySelector('input[name="metodo"][value="' + (eTelefone ? 'telefone' : 'email') + '"]');
          radio.checked = true;
          radio.dispatchEvent(new Event('change'));
          (eTelefone ? form.elements.telefone : form.elements.email).value = c;
        }
      }
    });
  });
})(window.VO = window.VO || {});
