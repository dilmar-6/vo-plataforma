/* ==========================================================================
   PERFIL PÚBLICO DE UM PROFISSIONAL
   O que trata: a página de um profissional com só o que é público — foto, nome, nome de
                 utilizador, província, município, área, profissão, habilidades, experiência,
                 formação, idiomas, projetos, biografia e disponibilidade.
   Onde é usado: paginas/profissional/perfil/publico/index.html (?id=; sem id, o seu).
   O que se pode mudar: os textos.
   Regras: ver o perfil de outra pessoa não dá acesso à conta dela; telefone, e-mail,
           data de nascimento, candidaturas e CV nunca aparecem; dá para denunciar.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var F = VO.formato;

  function desenhar(p, proprio) {
    var zona = document.querySelector('[data-zona="perfil"]');
    var etiquetas = [
      p.area ? '<span class="vo-etiqueta">' + U.esc(p.area) + '</span>' : '',
      p.disponibilidade ? '<span class="vo-etiqueta">' + U.esc(textoDe('disponibilidade', p.disponibilidade)) + '</span>' : ''
    ].filter(Boolean);
    U.mostrar(zona, '<article class="vo-ficha">' +
      Fi.cabecalho({
        topo: '<div class="vo-perfil-topo">' + U.avatar(p.nome, p.foto, 'xg') + '<div><p class="vo-legenda">@' + U.esc(p.nome_utilizador) + '</p></div></div>',
        titulo: p.nome,
        etiquetas: etiquetas,
        texto: [p.profissao, C.localDe({ municipio: p.municipio, provincia: p.provincia })].filter(Boolean).join(' · '),
        acoes: (proprio
          ? '<a class="vo-botao vo-botao--principal" href="' + R.url('profissional/perfil') + '">' + U.icone('editar') + 'Editar o meu perfil</a>'
          : '<a class="vo-botao vo-botao--secundario" href="' + R.url('profissional/vagas') + '">' + U.icone('vaga') + 'Ver vagas</a>') +
          (proprio ? '' : '<a class="vo-botao vo-botao--fantasma vo-botao--pequeno" href="' + R.url('denunciar', { tipo: 'perfil', id: p.utilizador_id }) + '">' + U.icone('denunciar') + 'Denunciar este perfil</a>')
      }) +
      (proprio ? '<div class="vo-nota" role="note">' + U.icone('info') + '<p class="vo-texto">Este é o seu perfil público: é assim que as empresas o vêem nas pesquisas e nas candidaturas.</p></div>' : '') +
      VO.cartoes.fichaPerfil(p) +
      '</article>');
  }

  var C = VO.cartoes;

  function textoDe(lista, valor) { return valor ? VO.dadosTemporarios.catalogo.textoDe(lista, valor) : ''; }

  A.pronto(function () {
    var sessao = A.sessao();
    if (!sessao) { return; }
    var id = Number(R.atual().parametros.id) || sessao.id;
    A.carregar(document.querySelector('[data-zona="perfil"]'), function () { return VO.perfis.publicoDe(id); }, function (p) {
      if (!p) {
        U.vazio(document.querySelector('[data-zona="perfil"]'), { titulo: 'Perfil não encontrado', texto: 'Pode ter sido removido. Procure outros profissionais em Vagas.', acoes: [
          { texto: 'Ver vagas', rota: 'profissional/vagas', icone: 'vaga' }
        ] });
        return;
      }
      desenhar(p, id === sessao.id);
    });
  });
})(window.VO = window.VO || {});
