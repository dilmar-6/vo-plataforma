/* ==========================================================================
   KIT DE BASE (página de trabalho em ferramentas/kit.html)
   O que trata: mantém os dois grupos de escolha de tema em sincronia (barra de
                 trabalho e cartão "Aparência") e responde ao envio do formulário
                 de amostra, que não guarda nem envia nada.
   Onde é usado: ferramentas/kit.html; não é um ecrã do produto.
   Regras: o tema é o mecanismo de Definições > Aparência (js/servicos/tema.js);
           nada aqui escreve na sessão nem nos dados.
   ========================================================================== */
(function (VO) {
  'use strict';

  /* Liga o comportamento comum dos campos (mostrar/ocultar palavra-passe) */
  if (VO.formulario) { VO.formulario.iniciar(document); }

  /* Os dois grupos de rádio (um em cada sítio) acompanham a mesma escolha */
  var grupos = document.querySelectorAll('[data-tema-opcao]');
  grupos.forEach(function (campo) {
    campo.addEventListener('change', function () {
      if (!campo.checked) { return; }
      grupos.forEach(function (outro) {
        if (outro !== campo && outro.value === campo.value) { outro.checked = true; }
      });
    });
  });

  /* Mascotes: enquanto o ficheiro não estiver em assets/mascote/, o palco diz qual falta */
  var CAMINHOS = VO.mascotes ? VO.mascotes.CAMINHOS : {};
  document.querySelectorAll('vo-mascote').forEach(function (m) {
    var img = m.querySelector('img');
    if (!img) { return; }
    var palco = m.parentElement;
    var caminho = CAMINHOS[m.getAttribute('tipo')] || '';
    var falta = function () {
      if (m.hidden && !palco.querySelector('.kit-mascote__falta')) {
        var nota = document.createElement('p');
        nota.className = 'vo-legenda kit-mascote__falta';
        nota.textContent = 'Em falta em assets/mascote/: ' + caminho.split('/').pop();
        palco.appendChild(nota);
      }
    };
    var tirar = function () {
      var nota = palco.querySelector('.kit-mascote__falta');
      if (nota) { nota.remove(); }
    };
    img.addEventListener('error', falta);
    img.addEventListener('load', tirar);
    if (img.complete) { if (img.naturalWidth) { tirar(); } else { falta(); } }
  });

  /* O formulário de amostra: mostra que nada foi guardado nem enviado */
  var formulario = document.querySelector('[data-formulario-kit]');
  if (formulario) {
    formulario.addEventListener('submit', function (e) {
      e.preventDefault();
      var estado = formulario.querySelector('[data-estado-formulario]');
      if (estado) {
        estado.textContent = 'O envio parou aqui: esta página é de trabalho. Nada é guardado nem enviado.';
      }
    });
  }
})(window.VO = window.VO || {});
