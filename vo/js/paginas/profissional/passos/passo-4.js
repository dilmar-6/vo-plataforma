/* ==========================================================================
   PROVÍNCIA E MUNICÍPIO
   O que trata: escolher a província e o município, conforme a divisão oficial em vigor.
   Onde é usado: paginas/profissional/passos/4/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;

  var NUMERO = 4;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var provincia = form.elements.provincia, municipio = form.elements.municipio;
    var L = VO.dadosTemporarios.localidades;

    /* Lista das províncias; os municípios dependem da província escolhida */
    provincia.innerHTML = '<option value="">Escolha uma província</option>' + L.nomesDeProvincias().map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join('');
    function carregarMunicipios(escolhido) {
      var lista = L.municipiosDe(provincia.value);
      municipio.innerHTML = '<option value="">' + (provincia.value ? 'Escolha um município' : 'Escolha primeiro a província') + '</option>' + lista.map(function (m) { return '<option value="' + m + '"' + (m === escolhido ? ' selected' : '') + '>' + m + '</option>'; }).join('');
      municipio.disabled = !provincia.value;
    }
    provincia.addEventListener('change', function () { carregarMunicipios(); });

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/3',
      guardar: function (dados, serio) {
        if (serio && (!provincia.value || !municipio.value)) { return { campo: provincia.value ? 'municipio' : 'provincia', erro: provincia.value ? 'Escolha o município.' : 'Escolha a província.' }; }
        if (provincia.value || municipio.value) { D.atualizar('perfil', p.id, { provincia: provincia.value || null, municipio: municipio.value || null }); }
      },
      aoConcluir: function () { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; },
      aoCarregar: function () { if (p.provincia) { provincia.value = p.provincia; } carregarMunicipios(p.municipio); }
    });
  });
})(window.VO = window.VO || {});
