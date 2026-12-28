/* ==========================================================================
   DATA DE NASCIMENTO
   O que trata: confirmar 18 anos ou mais; menor de idade não avança.
   Onde é usado: paginas/profissional/passos/3/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;

  var NUMERO = 3;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var dia = form.elements.dia, mes = form.elements.mes, ano = form.elements.ano;
    var nomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

    /* Preenche os dias, os meses e os anos em que já se podia ter 18 anos */
    function opcoes(select, itens) {
      select.innerHTML = '<option value="">' + select.options[0].text + '</option>' + itens.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
    }
    opcoes(dia, Array.from({ length: 31 }, function (_, i) { return [i + 1, String(i + 1)]; }));
    opcoes(mes, nomes.map(function (m, i) { return [i + 1, m]; }));
    var atual = new Date().getFullYear();
    var anos = [];
    for (var a = atual - 18; a >= 1926; a -= 1) { anos.push([a, String(a)]); }
    opcoes(ano, anos);

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/2',
      guardar: function (dados, serio) {
        if (serio) {
          if (!dia.value || !mes.value || !ano.value) { return { campo: 'dia', erro: 'Escolha o dia, o mês e o ano.' }; }
          var texto = ano.value + '-' + String(mes.value).padStart(2, '0') + '-' + String(dia.value).padStart(2, '0');
          if (!V.dataValida(texto)) { return { campo: 'dia', erro: 'Essa data não existe. Confira o dia e o mês.' }; }
          if (!V.maiorDeIdade(texto)) { return { campo: 'dia', erro: 'Para usar a VO tem de ter 18 anos ou mais.' }; }
          D.atualizar('perfil', p.id, { data_nascimento: texto });
        }
      },
      aoConcluir: function () { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; },
      aoCarregar: function () {
        if (p.data_nascimento) { var partes = p.data_nascimento.split('-'); ano.value = partes[0]; mes.value = String(Number(partes[1])); dia.value = String(Number(partes[2])); }
      }
    });
  });
})(window.VO = window.VO || {});
