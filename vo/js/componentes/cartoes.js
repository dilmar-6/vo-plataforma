/* ==========================================================================
   COMPONENTE: CARTÕES DE VAGA, EMPRESA E PERFIL
   O que trata: a marca dos cartões reutilizáveis nas listas (vagas, empresas sugeridas,
                 perfis públicos, candidatos).
   Onde é usado: Vagas, Início, Candidaturas, Empresas, Candidatos.
   O que se pode mudar: os textos; a aparência está em css/componentes/cartoes.css.
   Regras: salário vazio = "A combinar"; "Nunca pague para se candidatar" em cada vaga;
           em cartões não há mascote.
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;
  var R = VO.rotas;
  var F = VO.formato;
  var E = VO.estados;
  var CAT = VO.dadosTemporarios.catalogo;

  /* Texto de uma lista fixa do catálogo (regime, contrato, disponibilidade...) */
  function textoDe(lista, valor) { return valor ? CAT.textoDe(lista, valor) : ''; }

  /* Local por extenso: "Município, Província" */
  function localDe(l) { return l && l.municipio ? l.municipio + ', ' + l.provincia : ''; }

  /* Cartão de vaga: v = vaga montada (com empresa e candidatos) */
  function vaga(v, o) {
    o = o || {};
    var rota = o.rota || (o.recrutador ? 'recrutador/vagas/detalhe' : 'profissional/vagas/detalhe');
    var horas = Date.now() - new Date(v.criada_em).getTime();
    var nova = v.estado === 'aberta' && horas < 3 * 86400000;
    var publicada = v.estado === 'aberta' ? 'Publicada ' + F.haQuanto(v.criada_em) : E.texto('vaga', v.estado);
    /* Para o recrutador a data é a da última alteração */
    if (o.recrutador) { publicada = (v.estado === 'aberta' ? 'Publicada ' : 'Criada ') + F.haQuanto(v.criada_em) + ' · alterada ' + F.haQuanto(v.editada_em || v.criada_em); }
    return '<article class="vo-cartao vo-cartao--interativo">' +
      '<div class="vo-cartao__topo"><div class="vo-cartao__cabecalho">' +
        '<p class="vo-sobretitulo">' + U.esc(v.empresa ? v.empresa.nome : '') + (v.local ? ' · ' + U.esc(localDe(v.local)) : '') + '</p>' +
        '<h3 class="vo-titulo-cartao"><a class="vo-ligacao vo-ligacao-cartao" href="' + R.url(rota, o.parametros || { id: v.id }) + '">' + U.esc(v.titulo) + '</a></h3>' +
        '<p class="vo-legenda">' + U.esc(publicada) + '</p>' +
      '</div>' + (nova && !o.semSelo ? '<span class="vo-selo">Novo</span>' : '') + '</div>' +
      '<div class="vo-cartao__corpo">' +
        '<p class="vo-cartao__descricao">' + U.esc(v.descricao) + '</p>' +
        '<div class="vo-etiquetas">' +
          (v.regime ? '<span class="vo-etiqueta">' + U.icone('local', 'vo-icone--p') + U.esc(textoDe('regime', v.regime)) + '</span>' : '') +
          (v.contrato ? '<span class="vo-etiqueta">' + U.esc(textoDe('contrato', v.contrato)) + '</span>' : '') +
          '<span class="vo-etiqueta">' + v.numero_vagas + (Number(v.numero_vagas) === 1 ? ' vaga' : ' vagas') + '</span>' +
        '</div>' +
        '<p class="vo-fileira"><span class="vo-legenda">Salário: <strong>' + F.dinheiro(v.salario) + '</strong></span>' +
          (v.prazo ? '<span class="vo-legenda">' + U.esc(F.emQuanto(v.prazo)) + '</span>' : '') + '</p>' +
      '</div>' +
      '<div class="vo-cartao__rodape">' +
        /* "Nunca pague para se candidatar" em cada vaga que o profissional vê */
        (o.recrutador ? '' : '<p class="vo-aviso-vaga">' + U.icone('aviso', 'vo-icone--p') + 'Nunca pague para se candidatar</p>') +
        (o.estadoVaga ? E.etiqueta('vaga', v.estado) : '') +
        (o.estado ? E.etiqueta('candidatura', o.estado) : '') +
        (typeof v.candidatos === 'number' ? '<span class="vo-legenda">' + v.candidatos + (v.candidatos === 1 ? ' candidatura' : ' candidaturas') + '</span>' : '') +
      '</div>' +
    '</article>';
  }

  /* Cartão de empresa: e = empresa montada (com totalSeguidores e vagasAbertas) */
  function empresa(e, o) {
    o = o || {};
    /* Se vier sem contadores (empresa em bruto), monta-a para saber vagas abertas e seguidores */
    if (e && typeof e.totalSeguidores !== 'number') { e = VO.empresas.montar(e) || e; }
    /* O botão é secundário: numa lista há mais do que um, e só há um botão principal por ecrã.
       O texto e o estado são postos por js/componentes/seguir.js. */
    var seguir = '<button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-acao="seguir" data-empresa="' + e.id + '">' + U.icone('seguir') + ' Seguir</button>';
    return '<article class="vo-cartao">' +
      '<div class="vo-cartao-perfil">' + U.avatar(e.nome, e.logotipo, 'g', true) +
        '<div><p class="vo-legenda">Empresa' + (e.verificada ? ' · ' + U.icone('verificada', 'vo-icone--p') + ' verificada' : '') + '</p>' +
          '<h3 class="vo-titulo-cartao"><a class="vo-ligacao" href="' + R.url(o.rota || 'profissional/empresa', { id: e.id }) + '">' + U.esc(e.nome) + '</a></h3>' +
          '<p class="vo-legenda">' + U.esc([e.area, localDe(e.localizacao)].filter(Boolean).join(' · ')) + '</p></div></div>' +
      (e.apresentacao ? '<p class="vo-cartao__descricao">' + U.esc(e.apresentacao) + '</p>' : '') +
      '<div class="vo-cartao__rodape"><p class="vo-legenda">' + e.vagasAbertas + (e.vagasAbertas === 1 ? ' vaga aberta' : ' vagas abertas') + ' · ' + e.totalSeguidores + (e.totalSeguidores === 1 ? ' seguidor' : ' seguidores') + '</p>' + seguir + '</div>' +
    '</article>';
  }

  /* Cartão de perfil público: p = resultado de VO.perfis.publicoDe */
  function perfil(p, o) {
    o = o || {};
    return '<article class="vo-cartao vo-cartao--interativo">' +
      '<div class="vo-cartao-perfil">' + U.avatar(p.nome, p.foto, 'g') +
        '<div><p class="vo-legenda">@' + U.esc(p.nome_utilizador) + '</p>' +
          '<h3 class="vo-titulo-cartao">' + (o.rota === null ? U.esc(p.nome)
            : '<a class="vo-ligacao vo-ligacao-cartao" href="' + R.url(o.rota || 'profissional/perfil/publico', { id: p.utilizador_id }) + '">' + U.esc(p.nome) + '</a>') + '</h3>' +
          '<p class="vo-legenda">' + U.esc([p.profissao, localDe({ municipio: p.municipio, provincia: p.provincia })].filter(Boolean).join(' · ')) + '</p></div></div>' +
      (p.biografia ? '<p class="vo-cartao__descricao">' + U.esc(p.biografia) + '</p>' : '') +
      (p.habilidades && p.habilidades.length ? '<div class="vo-etiquetas">' + p.habilidades.slice(0, 4).map(function (h) { return '<span class="vo-etiqueta">' + U.esc(h) + '</span>'; }).join('') + '</div>' : '') +
      (o.rodape ? '<div class="vo-cartao__rodape">' + o.rodape + '</div>' : '') +
    '</article>';
  }

  /* Item de candidatura: m = candidatura montada ({candidatura, vaga, empresa});
     com "entrevista" (montada) mostra quando é */
  function candidatura(m, o) {
    o = o || {};
    var c = m.candidatura, v = m.vaga, e = m.empresa;
    if (!v) { return ''; }
    return '<article class="vo-item">' + U.avatar(e ? e.nome : 'E', e ? e.logotipo : null, 'g', true) +
      '<div class="vo-item__corpo">' +
        '<a class="vo-item__titulo" href="' + R.url('profissional/candidaturas/detalhe', { id: c.id }) + '">' + U.esc(v.titulo) + '</a>' +
        '<p class="vo-item__meta">' + U.esc(e ? e.nome : '') + ' · candidatura ' + F.haQuanto(c.criada_em) + '</p>' +
        (o.entrevista ? '<p class="vo-item__meta">' + U.icone('calendario', 'vo-icone--p') + ' Entrevista ' + U.esc(F.data(o.entrevista.data_hora) + ' às ' + F.hora(o.entrevista.data_hora)) + '</p>' : '') +
      '</div>' +
      '<div class="vo-item__acoes">' + E.etiqueta('candidatura', c.estado) + '</div>' +
    '</article>';
  }

  /* Ficha pública de um profissional: grupos de uma página de perfil (sem o cabeçalho) */
  function fichaPerfil(p) {
    var CAT = VO.dadosTemporarios.catalogo;
    function textoDe(lista, valor) { return valor ? CAT.textoDe(lista, valor) : ''; }
    function mesAno(v) {
      if (!v) { return ''; }
      var d = new Date(String(v).slice(0, 7) + '-02T12:00:00');
      var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      return isNaN(d.getTime()) ? String(v) : MESES[d.getMonth()] + ' de ' + d.getFullYear();
    }
    function registos(titulo, lista, desenhar) {
      if (!lista || !lista.length) { return ''; }
      var Fi = VO.ficha;
      return Fi.grupo(titulo, '<ul class="vo-lista-registos">' + lista.map(function (r) { return '<li>' + desenhar(r) + '</li>'; }).join('') + '</ul>', 3);
    }
    var Fi = VO.ficha;
    return (p.biografia ? Fi.grupo('Apresentação', Fi.textoLongo(p.biografia), 3) : '') +
      Fi.grupo('O que faz', Fi.dados([
        { rotulo: 'Profissão', valor: p.profissao },
        { rotulo: 'Área profissional', valor: p.area },
        { rotulo: 'Anos de profissão', valor: textoDe('anos_experiencia', p.anos_experiencia) },
        { rotulo: 'Disponibilidade', valor: textoDe('disponibilidade', p.disponibilidade) },
        { rotulo: 'Província e município', valor: localDe({ municipio: p.municipio, provincia: p.provincia }) }
      ]), 3) +
      (p.habilidades && p.habilidades.length ? Fi.grupo('Habilidades', '<div class="vo-etiquetas">' + p.habilidades.map(function (h) { return '<span class="vo-etiqueta">' + U.esc(h) + '</span>'; }).join('') + '</div>', 3) : '') +
      registos('Experiência', p.experiencia, function (r) {
        return '<p class="vo-item__titulo">' + U.esc(r.funcao) + (r.tipo ? ' · ' + U.esc(textoDe('tipo_experiencia', r.tipo)) : '') + '</p>' +
          '<p class="vo-registo__meta">' + U.esc([r.local, mesAno(r.inicio) + (r.fim ? ' – ' + mesAno(r.fim) : ' – até hoje')].filter(Boolean).join(' · ')) + '</p>' +
          (r.descricao ? '<p class="vo-texto vo-texto--secundario">' + U.esc(r.descricao) + '</p>' : '');
      }) +
      registos('Formação', p.formacao, function (r) {
        return '<p class="vo-item__titulo">' + U.esc(r.curso) + '</p><p class="vo-registo__meta">' + U.esc([textoDe('nivel_formacao', r.nivel), r.instituicao, r.ano].filter(Boolean).join(' · ')) + '</p>';
      }) +
      registos('Idiomas', p.idiomas, function (r) {
        return '<p class="vo-item__titulo">' + U.esc(r.nome) + '</p><p class="vo-registo__meta">' + U.esc(textoDe('nivel_idioma', r.nivel)) + '</p>';
      }) +
      registos('Projetos', p.projetos, function (r) {
        return '<p class="vo-item__titulo">' + U.esc(r.titulo) + '</p>' +
          (r.descricao ? '<p class="vo-texto vo-texto--secundario">' + U.esc(r.descricao) + '</p>' : '') +
          (r.ligacao ? '<p><a class="vo-ligacao" href="' + U.esc(r.ligacao) + '" target="_blank" rel="noopener">Ver o projeto</a></p>' : '');
      });
  }

  /* Cartão de número (estatística): rótulo e valor */
  function estatistica(rotulo, valor) {
    return '<div class="vo-cartao vo-estatistica"><p class="vo-estatistica__rotulo">' + U.esc(rotulo) + '</p>' +
      '<p class="vo-estatistica__valor vo-numeros">' + U.esc(String(valor)) + '</p></div>';
  }

  /* Item de candidato (para o recrutador): m = candidatura montada; por ver se ainda não foi aberta */
  function candidato(m, o) {
    o = o || {};
    var c = m.candidatura, v = m.vaga, p = m.perfil;
    var porVer = !c.vista_em;
    return '<article class="vo-item' + (porVer ? ' vo-item--novo' : '') + '">' +
      U.avatar(p ? p.nome : '?', p ? p.foto : null, 'g') +
      '<div class="vo-item__corpo">' +
        '<a class="vo-item__titulo" href="' + R.url(o.rota || 'recrutador/candidatos/detalhe', { id: c.id }) + '">' + U.esc(p ? p.nome : 'Candidato') + '</a>' +
        '<p class="vo-item__meta">' + U.esc(v ? v.titulo : '') + ' · candidatura ' + F.haQuanto(c.criada_em) + (porVer ? ' · por ver' : '') + '</p>' +
        (o.entrevista ? '<p class="vo-item__meta">' + U.icone('calendario', 'vo-icone--p') + ' Entrevista ' + U.esc(F.data(o.entrevista.data_hora) + ' às ' + F.hora(o.entrevista.data_hora)) + '</p>' : '') +
      '</div>' +
      '<div class="vo-item__acoes">' + E.etiqueta('candidatura', c.estado) + '</div>' +
    '</article>';
  }

  /* Exportação */
  VO.cartoes = { vaga: vaga, empresa: empresa, perfil: perfil, candidatura: candidatura, candidato: candidato, estatistica: estatistica, fichaPerfil: fichaPerfil, localDe: localDe, textoDe: textoDe };
})(window.VO = window.VO || {});
