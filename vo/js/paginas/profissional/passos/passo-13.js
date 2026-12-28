/* ==========================================================================
   RESUMO
   O que trata: rever o perfil, editar cada ponto e "Entrar na VO".
   Onde é usado: paginas/profissional/passos/13/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var U = VO.ui;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 13;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  /* Avança para o passo seguinte */
  function seguinte(p) { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var resumo = document.querySelector('[data-resumo]');

    /* Valores de cada ponto, por ordem; vazio quando ainda não foi indicado */
    function pontos() {
      var formacao = D.listar('formacao', function (f) { return f.perfil_id === p.id; })[0];
      var seguir = p.empresas_seguidas || [];
      return [
        ['Foto de perfil', p.foto ? 'Fotografia escolhida' : '', 'Sem fotografia'],
        ['Quem é', p.nome ? U.esc(p.nome) + ' · @' + U.esc(p.nome_utilizador) : '', 'Ainda não indicado'],
        ['Data de nascimento', p.data_nascimento ? VO.formato.data(p.data_nascimento) : '', 'Ainda não indicado'],
        ['Província e município', [p.municipio, p.provincia].filter(Boolean).join(', '), 'Ainda não indicado'],
        ['Área profissional', p.area || '', 'Ainda não indicado'],
        ['Profissão', p.profissao || '', 'Ainda não indicado'],
        ['Formação', p.tem_formacao ? (formacao ? CAT.textoDe('nivel_formacao', formacao.nivel) + ' em ' + U.esc(formacao.curso) : 'Sim') : (p.tem_formacao === false ? 'Sem formação na área' : ''), 'Ainda não indicado'],
        ['Anos de profissão', p.anos_experiencia ? CAT.textoDe('anos_experiencia', p.anos_experiencia) : '', 'Ainda não indicado'],
        ['Habilidades', p.habilidades && p.habilidades.length ? U.esc(VO.formato.lista(p.habilidades)) : '', 'Ainda não indicado'],
        ['Disponibilidade', p.disponibilidade ? CAT.textoDe('disponibilidade', p.disponibilidade) : '', 'Ainda não indicado'],
        ['Que vagas quer ver', p.vagas_de_interesse && p.vagas_de_interesse.length ? U.esc(VO.formato.lista(p.vagas_de_interesse)) : '', 'Ainda não indicado'],
        ['Empresas a seguir', seguir.length ? seguir.length + (seguir.length === 1 ? ' empresa' : ' empresas') : '', 'Nenhuma']
      ];
    }

    /* Uma linha por ponto: rótulo, valor e "Editar" */
    function desenhar() {
      resumo.innerHTML = pontos().map(function (pt, i) {
        var vazio = !pt[1];
        return '<div class="vo-resumo__linha"><div><span class="vo-resumo__rotulo">' + pt[0] + '</span>' +
          '<p class="vo-resumo__valor' + (vazio ? ' vo-resumo__valor--vazio' : '') + '">' + (vazio ? pt[2] : pt[1]) + '</p></div>' +
          '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + R.url('profissional/passos/' + (i + 1)) + '">Editar</a></div>';
      }).join('');
    }

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form,
      aoConcluir: function () {
        /* "Entrar na VO": o perfil fica pronto */
        VO.perfis.concluir(p);
        R.ir('profissional/inicio');
        return null;
      }
    });
    desenhar();
  });
})(window.VO = window.VO || {});
