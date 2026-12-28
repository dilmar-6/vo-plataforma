/* ==========================================================================
   PASSO 7 DO RECRUTADOR: RESUMO E ENVIO PARA VERIFICAÇÃO
   O que trata: rever os dados da empresa, editar cada ponto e enviar para a verificação
                 do NIF pela equipa da VO (simulado).
   Onde é usado: paginas/recrutador/passos/7/index.html.
   Regra: enviado, o recrutador vai para o seu Início com a verificação "em curso".
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var U = VO.ui;
  var F = VO.formato;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 7;
  var TOTAL = 7;

  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }
    var resumo = document.querySelector('[data-resumo]');

    /* Valores de cada ponto, por ordem; vazio quando ainda não foi indicado */
    function pontos() {
      return [
        ['Logótipo da empresa', e.logotipo ? 'Logótipo escolhido' : '', 'Sem logótipo'],
        ['Nome da empresa e NIF', e.nome ? U.esc(e.nome) + ' · NIF ' + U.esc(e.nif) : '', 'Ainda não indicado'],
        ['Área de atividade', e.area ? U.esc(e.area) : '', 'Ainda não indicado'],
        ['Província e município', e.localizacao ? [e.localizacao.municipio, e.localizacao.provincia].filter(Boolean).join(', ') : '', 'Ainda não indicado'],
        ['Nome e contacto do recrutador', e.nome_recrutador ? U.esc(e.nome_recrutador) + ' · ' + U.esc(e.contacto_recrutador) : '', 'Ainda não indicado'],
        ['Que profissionais procura', e.profissionais_procura && e.profissionais_procura.length ? U.esc(F.lista(e.profissionais_procura)) : '', 'Ainda não indicado']
      ];
    }

    /* Uma linha por ponto: rótulo, valor e "Editar" */
    function desenhar() {
      resumo.innerHTML = pontos().map(function (pt, i) {
        var vazio = !pt[1];
        return '<div class="vo-resumo__linha"><div><span class="vo-resumo__rotulo">' + pt[0] + '</span>' +
          '<p class="vo-resumo__valor' + (vazio ? ' vo-resumo__valor--vazio' : '') + '">' + (vazio ? pt[2] : pt[1]) + '</p></div>' +
          '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + R.url('recrutador/passos/' + (i + 1)) + '">Editar</a></div>';
      }).join('');
    }

    /* Antes de enviar, os passos obrigatórios têm de estar indicados */
    function falta() {
      if (!e.nome || !e.nif) { return 2; }
      if (!e.area) { return 3; }
      if (!e.localizacao || !e.localizacao.provincia) { return 4; }
      if (!e.nome_recrutador || !e.contacto_recrutador) { return 5; }
      if (!e.profissionais_procura || !e.profissionais_procura.length) { return 6; }
      return null;
    }

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'recrutador/passos/6',
      aoConcluir: function () {
        var faltoso = falta();
        if (faltoso) { R.ir('recrutador/passos/' + faltoso); return null; }
        /* "Enviar para verificação": a empresa fica pronta, à espera da VO */
        VO.empresas.enviarParaVerificacao(e);
        R.ir('recrutador/inicio');
        return null;
      }
    });
    desenhar();
  });
})(window.VO = window.VO || {});
