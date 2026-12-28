/* ==========================================================================
   PASSO 4 DO RECRUTADOR: PROVÍNCIA E MUNICÍPIO
   O que trata: onde fica a empresa; o município depende da província (divisão oficial em vigor).
   Onde é usado: paginas/recrutador/passos/4/index.html.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dados;

  var NUMERO = 4;
  var TOTAL = 7;

  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }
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
      numero: NUMERO, total: TOTAL, form: form, anterior: 'recrutador/passos/3',
      guardar: function (dados, serio) {
        if (serio && (!provincia.value || !municipio.value)) { return { campo: provincia.value ? 'municipio' : 'provincia', erro: provincia.value ? 'Escolha o município.' : 'Escolha a província.' }; }
        if (provincia.value || municipio.value) { D.atualizar('empresa', e.id, { localizacao: { provincia: provincia.value || null, municipio: municipio.value || null } }); }
      },
      aoConcluir: function () { return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; },
      aoCarregar: function () { if (e.localizacao && e.localizacao.provincia) { provincia.value = e.localizacao.provincia; } carregarMunicipios(e.localizacao ? e.localizacao.municipio : null); }
    });
  });
})(window.VO = window.VO || {});
