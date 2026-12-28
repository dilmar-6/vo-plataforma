/* ==========================================================================
   FORMAÇÃO
   O que trata: "Tem formação na área?"; se sim, nível e curso.
   Onde é usado: paginas/profissional/passos/7/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 7;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  /* Avança para o passo seguinte (ou para o Início, no último) */
  function seguinte(p) { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var bloco = form.querySelector('[data-se-tem-formacao]');
    var nivel = form.elements.nivel, curso = form.elements.curso;
    var formacao = D.listar('formacao', function (f) { return f.perfil_id === p.id; })[0] || null;
    var guardada = formacao ? formacao : null;

    /* Níveis de formação e cursos sugeridos da área */
    nivel.innerHTML = '<option value="">Escolha o nível</option>' + CAT.opcoes.nivel_formacao.map(function (o) { return '<option value="' + o.valor + '">' + o.texto + '</option>'; }).join('');
    function sugerirCursos() {
      var area = CAT.areas.filter(function (a) { return a.nome === p.area; })[0];
      form.querySelector('#cursos-sugeridos').innerHTML = (area ? area.profissoes : CAT.todasProfissoes()).slice(0, 12).map(function (c) { return '<option value="' + c + '">'; }).join('');
    }
    sugerirCursos();

    /* O bloco do nível e do curso só aparece quando tem formação */
    function alternar() {
      var tem = form.querySelector('input[name="tem_formacao"]:checked');
      bloco.hidden = !tem || tem.value !== 'sim';
    }
    form.querySelectorAll('input[name="tem_formacao"]').forEach(function (r) { r.addEventListener('change', alternar); });

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/6',
      guardar: function (dados, serio) {
        var tem = form.querySelector('input[name="tem_formacao"]:checked');
        var sim = !!tem && tem.value === 'sim';
        if (serio && !tem) { return { campo: 'tem_formacao', erro: 'Responda se tem formação na área.' }; }
        if (sim) {
          if (serio && !nivel.value) { return { campo: 'nivel', erro: 'Escolha o nível da formação.' }; }
          if (serio && !curso.value.trim()) { return { campo: 'curso', erro: 'Escreva o nome do curso.' }; }
          var dadosFormacao = { perfil_id: p.id, nivel: nivel.value, curso: curso.value.trim(), instituicao: (guardada && guardada.instituicao) || '', ano: (guardada && guardada.ano) || '' };
          if (guardada) { D.atualizar('formacao', guardada.id, dadosFormacao); } else { guardada = D.criar('formacao', dadosFormacao); }
        } else if (guardada && tem && !sim) {
          D.remover('formacao', guardada.id); guardada = null;
        }
        if (tem) { D.atualizar('perfil', p.id, { tem_formacao: sim }); }
      },
      aoConcluir: function () { return seguinte(p); },
      aoCarregar: function () {
        var valor = p.tem_formacao === true ? 'sim' : (p.tem_formacao === false ? 'nao' : '');
        form.querySelectorAll('input[name="tem_formacao"]').forEach(function (r) { r.checked = r.value === valor; });
        if (guardada) { nivel.value = guardada.nivel || ''; curso.value = guardada.curso || ''; }
        alternar();
        Fm.iniciar(form);
      }
    });
  });
})(window.VO = window.VO || {});
