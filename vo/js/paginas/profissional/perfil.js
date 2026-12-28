/* ==========================================================================
   PERFIL DO PROFISSIONAL (o seu)
   O que trata: o perfil como a empresa o vê — o topo com "Perfil X% completo" e o próximo
                 passo, os dados privados, cada ponto da criação (com "Editar" a levar ao
                 passo) e as secções que se editam aqui: apresentação, experiência,
                 formação, idiomas, projetos e CV.
   Onde é usado: paginas/profissional/perfil/index.html (#seccao-<id> abre uma secção).
   O que se pode mudar: os textos; as listas do catálogo vêm de dados-temporarios/catalogo.js.
   Regras: o perfil não pode ser escondido das pesquisas; telefone, e-mail, data de
           nascimento, candidaturas e CV são privados; dicas sem notas nem posições.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var D = VO.dados;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var Fm = VO.formulario;
  var F = VO.formato;
  var V = VO.validacao;
  var P = VO.perfis;
  var CAT = VO.dadosTemporarios.catalogo;

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var TAMANHO_CV = 2 * 1024 * 1024; /* 2 MB */

  /* "maio de 2019" a partir de 2019-05 */
  function mesAno(v) {
    if (!v) { return ''; }
    var d = new Date(String(v).slice(0, 7) + '-02T12:00:00');
    return isNaN(d.getTime()) ? String(v) : MESES[d.getMonth()] + ' de ' + d.getFullYear();
  }

  /* Texto de uma lista fixa do catálogo */
  function textoDe(lista, valor) { return valor ? CAT.textoDe(lista, valor) : ''; }

  /* As secções que se editam aqui, com listas de registos */
  var LISTAS = {
    experiencia: {
      colecao: 'experiencia', vazio: 'Ainda não registou nenhuma experiência.', guarda: 'Experiência guardada',
      ordem: function (a, b) { return String(b.inicio || '').localeCompare(String(a.inicio || '')); },
      item: function (r) {
        return '<li><p class="vo-item__titulo">' + U.esc(r.funcao) + (r.tipo ? ' · ' + U.esc(textoDe('tipo_experiencia', r.tipo)) : '') + '</p>' +
          '<p class="vo-registo__meta">' + U.esc([r.local, mesAno(r.inicio) + (r.fim ? ' – ' + mesAno(r.fim) : ' – até hoje')].filter(Boolean).join(' · ')) + '</p>' +
          (r.descricao ? '<p class="vo-texto vo-texto--secundario">' + U.esc(r.descricao) + '</p>' : '') + '</li>';
      },
      validar: function (d) {
        if (!d.funcao || d.funcao.trim().length < 2) { return { campo: 'funcao', erro: 'Escreva a função que tinha.' }; }
        if (!d.tipo || !CAT.opcoes.tipo_experiencia.some(function (o) { return o.valor === d.tipo; })) { return { campo: 'tipo', erro: 'Escolha o tipo de contrato.' }; }
        if (!V.anoMes(d.inicio)) { return { campo: 'inicio', erro: 'Escolha o mês e o ano em que começou.' }; }
        if (d.fim && (!V.anoMes(d.fim) || d.fim < d.inicio)) { return { campo: 'fim', erro: 'O fim tem de ser depois do início.' }; }
        return null;
      },
      campos: function (d) { return { funcao: d.funcao.trim(), tipo: d.tipo, local: (d.local || '').trim(), inicio: d.inicio, fim: d.fim || null, descricao: (d.descricao || '').trim() }; }
    },
    formacao: {
      colecao: 'formacao', vazio: 'Ainda não registou formação.', guarda: 'Formação guardada',
      ordem: function (a, b) { return Number(b.ano || 0) - Number(a.ano || 0); },
      item: function (r) {
        return '<li><p class="vo-item__titulo">' + U.esc(r.curso) + '</p>' +
          '<p class="vo-registo__meta">' + U.esc([textoDe('nivel_formacao', r.nivel), r.instituicao, r.ano].filter(Boolean).join(' · ')) + '</p></li>';
      },
      validar: function (d) {
        if (!d.nivel || !CAT.opcoes.nivel_formacao.some(function (o) { return o.valor === d.nivel; })) { return { campo: 'nivel', erro: 'Escolha o nível.' }; }
        if (!d.curso || d.curso.trim().length < 2) { return { campo: 'curso', erro: 'Escreva o nome do curso.' }; }
        var ano = Number(d.ano);
        if (d.ano && (!Number.isInteger(ano) || ano < 1950 || ano > new Date().getFullYear() + 1)) { return { campo: 'ano', erro: 'Escreva um ano entre 1950 e hoje.' }; }
        return null;
      },
      campos: function (d) { return { nivel: d.nivel, curso: d.curso.trim(), instituicao: (d.instituicao || '').trim(), ano: d.ano || null }; }
    },
    idiomas: {
      colecao: 'idioma', vazio: 'Ainda não indicou os idiomas que fala.', guarda: 'Idioma guardado',
      ordem: function (a, b) { return String(a.nome || '').localeCompare(String(b.nome || '')); },
      item: function (r) {
        return '<li><p class="vo-item__titulo">' + U.esc(r.nome) + '</p><p class="vo-registo__meta">' + U.esc(textoDe('nivel_idioma', r.nivel)) + '</p></li>';
      },
      validar: function (d) {
        if (!d.nome || d.nome.trim().length < 2) { return { campo: 'nome', erro: 'Escreva o idioma.' }; }
        if (!d.nivel || !CAT.opcoes.nivel_idioma.some(function (o) { return o.valor === d.nivel; })) { return { campo: 'nivel', erro: 'Escolha o nível.' }; }
        return null;
      },
      campos: function (d) { return { nome: d.nome.trim(), nivel: d.nivel }; }
    },
    projetos: {
      colecao: 'projeto', vazio: 'Ainda não mostrou nenhum projeto.', guarda: 'Projeto guardado',
      ordem: function (a, b) { return Number(b.id || 0) - Number(a.id || 0); },
      item: function (r) {
        return '<li><p class="vo-item__titulo">' + U.esc(r.titulo) + '</p>' +
          (r.descricao ? '<p class="vo-texto vo-texto--secundario">' + U.esc(r.descricao) + '</p>' : '') +
          (r.ligacao ? '<p><a class="vo-ligacao" href="' + U.esc(r.ligacao) + '" target="_blank" rel="noopener">' + U.esc(r.ligacao) + '</a></p>' : '') + '</li>';
      },
      validar: function (d) {
        if (!d.titulo || d.titulo.trim().length < 2) { return { campo: 'titulo', erro: 'Escreva o nome do projeto.' }; }
        if (d.ligacao && !V.url(d.ligacao)) { return { campo: 'ligacao', erro: 'A ligação tem de começar por http:// ou https://.' }; }
        return null;
      },
      campos: function (d) { return { titulo: d.titulo.trim(), descricao: (d.descricao || '').trim(), ligacao: d.ligacao ? d.ligacao.trim() : null }; }
    }
  };

  /* O botão "Continuar o perfil": escondido enquanto um formulário está aberto */
  function continuar() { return document.querySelector('[data-zona="perfil-acao"]'); }

  /* Topo: fotografia, nome, barra e próximo passo */
  function topo(perfil) {
    var pct = P.percentagem(perfil);
    var proximo = P.proximoPasso(perfil);
    var destino = proximo ? (proximo.id === 'passos' ? R.url(proximo.rota) : R.url('profissional/perfil') + '#seccao-' + proximo.id) : '';
    document.querySelector('[data-zona="perfil"]').innerHTML =
      '<div class="vo-cartao vo-perfil-topo-cartao">' +
        '<div class="vo-perfil-topo">' + U.avatar(perfil.nome, perfil.foto, 'xg') + '<div>' +
          '<p class="vo-legenda">@' + U.esc(perfil.nome_utilizador) + '</p>' +
          '<h2 class="vo-titulo-seccao">' + U.esc(perfil.nome) + '</h2>' +
          '<p class="vo-texto vo-texto--secundario">' + U.esc([perfil.profissao, perfil.area, C.localDe({ municipio: perfil.municipio, provincia: perfil.provincia })].filter(Boolean).join(' · ')) + '</p>' +
        '</div></div>' +
        '<div data-zona="perfil-barra">' + U.progresso(pct, 'Perfil ' + pct + '% completo') +
          '<p class="vo-texto">' + (proximo ? 'Próximo passo: <strong>' + U.esc(proximo.titulo) + '</strong>' : 'O seu perfil está completo. Bom trabalho.') + '</p></div>' +
        '<div data-zona="perfil-acao">' + (proximo
          ? '<a class="vo-botao vo-botao--principal" href="' + destino + '">' + U.icone('avancar') + 'Continuar o perfil</a>'
          : '') +
        '</div>' +
      '</div>';
  }

  var C = VO.cartoes;

  /* O que só se vê */
  function dadosVisiveis(perfil, conta) {
    function ver(id, pares) { var dl = document.querySelector('[data-ver="' + id + '"]'); if (dl) { dl.innerHTML = Fi.dados(pares) || '<p class="vo-texto vo-texto--secundario">Ainda não indicado.</p>'; } }
    var editar = function (n, texto) { return '<a class="vo-ligacao" href="' + R.url('profissional/passos/' + n) + '">' + texto + '</a>'; };
    ver('privados', [
      { rotulo: 'Telefone', valor: conta.telefone ? '+244 ' + conta.telefone : '', html: conta.telefone ? '<span class="vo-numeros">+244 ' + U.esc(conta.telefone) + '</span>' : '—' },
      { rotulo: 'E-mail', valor: conta.email || '—' },
      { rotulo: 'Data de nascimento', valor: F.data(perfil.data_nascimento) || '—', html: U.esc(F.data(perfil.data_nascimento) || '—') + ' · ' + editar(3, 'Editar') }
    ]);
    ver('identidade', [{ rotulo: 'Nome', valor: perfil.nome }, { rotulo: 'Nome de utilizador', valor: '@' + perfil.nome_utilizador, html: '<span class="vo-numeros">@' + U.esc(perfil.nome_utilizador) + '</span>' }]);
    ver('local', [{ rotulo: 'Província', valor: perfil.provincia }, { rotulo: 'Município', valor: perfil.municipio }]);
    ver('area', [{ rotulo: 'Área profissional', valor: perfil.area }, { rotulo: 'Profissão', valor: perfil.profissao }]);
    ver('anos', [{ rotulo: 'Anos de profissão', valor: textoDe('anos_experiencia', perfil.anos_experiencia) }]);
    ver('habilidades', [{ rotulo: 'Habilidades', valor: F.lista(perfil.habilidades) }]);
    ver('disponibilidade', [{ rotulo: 'Disponibilidade', valor: textoDe('disponibilidade', perfil.disponibilidade) }]);
    ver('interesses', [{ rotulo: 'Vagas que quer ver', valor: F.lista(perfil.vagas_de_interesse) }]);
    var seguidas = (perfil.empresas_seguidas || []).map(function (id) { return D.obter('empresa', id); }).filter(Boolean);
    ver('seguidas', [{ rotulo: 'Empresas a seguir', valor: seguidas.length ? 'sim' : '',
      html: seguidas.length ? seguidas.map(function (e) { return '<a class="vo-ligacao" href="' + R.url('profissional/empresa', { id: e.id }) + '">' + U.esc(e.nome) + '</a>'; }).join(', ') : 'Ainda não segue nenhuma empresa.' }]);
  }

  /* As secções editáveis, como se veem */
  function vistas(perfil) {
    var zona = document.querySelector('[data-vista="biografia"]');
    zona.innerHTML = perfil.biografia ? Fi.textoLongo(perfil.biografia) : '<p class="vo-texto vo-texto--secundario">Ainda não escreveu uma apresentação.</p>';
    rotuloDe('biografia', perfil.biografia ? 'Editar' : 'Escrever');

    Object.keys(LISTAS).forEach(function (id) {
      var def = LISTAS[id];
      var registos = D.listar(def.colecao, function (x) { return x.perfil_id === perfil.id; }).sort(def.ordem);
      var alvo = document.querySelector('[data-vista="' + id + '"]');
      if (!registos.length) { alvo.innerHTML = '<p class="vo-texto vo-texto--secundario">' + def.vazio + '</p>'; rotuloDe(id, 'Acrescentar'); return; }
      rotuloDe(id, 'Acrescentar');
      alvo.innerHTML = '<ul class="vo-lista-registos">' + registos.map(function (r) {
        return def.item(r).replace('<li>', '<li data-registo="' + id + ':' + r.id + '">') +
          '<div class="vo-fileira">' +
            '<button type="button" class="vo-botao vo-botao--fantasma vo-botao--pequeno" data-editar-registo="' + id + '" data-id="' + r.id + '">' + U.icone('editar') + 'Editar</button>' +
            '<button type="button" class="vo-botao vo-botao--fantasma vo-botao--pequeno" data-remover-registo="' + id + '" data-id="' + r.id + '" aria-label="Remover">' + U.icone('eliminar') + 'Remover</button>' +
          '</div></li>';
      }).join('') + '</ul>';
    });

    var cv = document.querySelector('[data-vista="cv"]');
    cv.innerHTML = perfil.cv ? '<div class="vo-ficheiro-enviado">' + U.icone('cv') + '<span class="vo-texto">' + U.esc(perfil.cv.nome) + '</span>' +
      '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + U.esc(perfil.cv.dados) + '" target="_blank" rel="noopener">Ver</a>' +
      '<button type="button" class="vo-botao vo-botao--fantasma vo-botao--pequeno" data-remover-cv>' + U.icone('eliminar') + 'Remover</button></div>'
      : '<p class="vo-texto vo-texto--secundario">Ainda não tem CV no perfil.</p>';
    rotuloDe('cv', perfil.cv ? 'Substituir' : 'Carregar');
  }

  /* O texto do botão "Editar" de uma secção */
  function rotuloDe(id, texto) {
    var b = document.querySelector('[data-editar="' + id + '"] [data-editar-rotulo]');
    if (b) { b.textContent = texto; }
  }

  /* Tudo de novo: topo, dados e secções */
  function desenharTudo() {
    var s = A.sessao();
    var perfil = P.porUtilizador(s.id);
    var conta = D.obter('utilizador', s.id);
    topo(perfil);
    dadosVisiveis(perfil, conta);
    vistas(perfil);
  }

  /* Abre o formulário de uma secção (com um registo, se for a editar um) */
  function abrir(id, registo) {
    fechar();
    var form = document.querySelector('[data-formulario="' + id + '"]');
    var botao = document.querySelector('[data-editar="' + id + '"]');
    if (!form || !botao) { return; }
    form.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    Fm.limparErros(form);
    form.reset();
    /* A editar um registo: os campos começam preenchidos */
    if (registo) {
      Object.keys(registo).forEach(function (k) {
        var el = form.elements[k];
        if (el && el.type !== 'file' && el.type !== 'hidden') { el.value = registo[k] === null || registo[k] === undefined ? '' : registo[k]; }
      });
      form.elements.id.value = registo.id || '';
    }
    var continuarBotao = document.querySelector('[data-zona="perfil-acao"]');
    if (continuarBotao) { continuarBotao.hidden = true; }
    form.scrollIntoView({ block: 'center' });
    var primeiro = form.querySelector('input:not([type="hidden"]), select, textarea');
    if (primeiro) { primeiro.focus(); }
  }

  /* Fecha todos os formulários abertos */
  function fechar() {
    document.querySelectorAll('[data-formulario]').forEach(function (form) {
      form.hidden = true;
      form.reset();
      Fm.limparErros(form);
    });
    document.querySelectorAll('[data-editar]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    var continuarBotao = document.querySelector('[data-zona="perfil-acao"]');
    if (continuarBotao && continuarBotao.dataset.manter !== '1') { continuarBotao.hidden = false; }
  }

  /* Guarda o formulário de uma secção */
  async function guardar(id) {
    var s = A.sessao();
    var form = document.querySelector('[data-formulario="' + id + '"]');
    Fm.limparErros(form);
    var d = Fm.ler(form);

    if (id === 'biografia') {
      var texto = (d.biografia || '').trim();
      if (texto.length < 20) { Fm.erro(form, 'biografia', 'Escreva pelo menos 20 caracteres, para a empresa saber quem é.'); return; }
      if (texto.length > 400) { Fm.erro(form, 'biografia', 'A apresentação tem até 400 caracteres.'); return; }
      D.atualizar('perfil', s.id, { biografia: texto });
      A.alerta('sucesso', 'Apresentação guardada', 'As empresas passam a vê-la no seu perfil.');
    } else if (id === 'cv') {
      var ficheiro = form.querySelector('input[type="file"]').files[0];
      if (!ficheiro) { Fm.erro(form, 'cv-ficheiro', 'Escolha um ficheiro.'); return; }
      if (ficheiro.size > TAMANHO_CV) { Fm.erro(form, 'cv-ficheiro', 'O CV tem de ter até 2 MB.'); return; }
      try {
        var lido = await A.lerFicheiro(ficheiro);
        D.atualizar('perfil', s.id, { cv: lido });
        A.alerta('sucesso', 'CV guardado no perfil', 'Pode enviá-lo com as candidaturas.');
      } catch (erro) {
        Fm.erro(form, 'cv-ficheiro', 'Não foi possível ler o ficheiro. Tente outro.');
        return;
      }
    } else {
      var def = LISTAS[id];
      var erro = def.validar(d);
      if (erro) { Fm.erro(form, erro.campo, erro.erro); return; }
      var campos = Object.assign({ perfil_id: s.id }, def.campos(d));
      if (d.id) { D.atualizar(def.colecao, Number(d.id), campos); } else { D.criar(def.colecao, campos); }
      if (def.colecao === 'formacao') { D.atualizar('perfil', s.id, { tem_formacao: D.listar('formacao', function (x) { return x.perfil_id === s.id; }).length > 0 }); }
      A.alerta('sucesso', def.guarda, 'Já aparece no seu perfil.');
    }
    fechar();
    desenharTudo();
  }

  /* Remove um registo ou o CV, depois de confirmar */
  async function remover(titulo, texto, aoConfirmar) {
    var r = await VO.dialogo.confirmar({ titulo: titulo, texto: texto, confirmar: 'Remover', perigo: true });
    if (!r.confirmado) { return; }
    aoConfirmar();
    desenharTudo();
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }

    /* Listas do catálogo nas escolhas */
    document.querySelectorAll('select[data-opcoes]').forEach(function (select) {
      (CAT.opcoes[select.getAttribute('data-opcoes')] || []).forEach(function (o) {
        var option = document.createElement('option');
        option.value = o.valor; option.textContent = o.texto;
        select.appendChild(option);
      });
    });

    desenharTudo();

    /* Ligações */
    var publico = document.querySelector('[data-link-publico]');
    if (publico) { publico.href = R.url('profissional/perfil/publico', { id: s.id }); }
    var definicoes = document.querySelector('[data-link-definicoes]');
    if (definicoes) { definicoes.href = R.url('definicoes') + '#dados'; }

    /* "Editar" abre o formulário da secção */
    document.querySelectorAll('[data-editar]').forEach(function (b) {
      b.addEventListener('click', function () { abrir(b.getAttribute('data-editar'), null); });
    });
    document.querySelectorAll('[data-formulario]').forEach(function (form) {
      Fm.iniciar(form);
      form.querySelector('[data-cancelar]').addEventListener('click', fechar);
      Fm.aoEnviar(form, function () { guardar(form.getAttribute('data-formulario')); });
    });

    /* Editar ou remover um registo duma lista */
    var raiz = document.querySelector('#conteudo');
    raiz.addEventListener('click', function (e) {
      var editar = e.target.closest('[data-editar-registo]');
      if (editar) {
        var id = editar.getAttribute('data-editar-registo');
        var registo = D.obter(LISTAS[id].colecao, Number(editar.getAttribute('data-id')));
        abrir(id, registo);
        return;
      }
      var apagar = e.target.closest('[data-remover-registo]');
      if (apagar) {
        var lid = apagar.getAttribute('data-remover-registo');
        var def = LISTAS[lid];
        remover('Remover este registo?', 'Sai do seu perfil. Pode voltar a acrescentá-lo.', function () {
          D.remover(def.colecao, Number(apagar.getAttribute('data-id')));
          if (def.colecao === 'formacao') { D.atualizar('perfil', s.id, { tem_formacao: D.listar('formacao', function (x) { return x.perfil_id === s.id; }).length > 0 }); }
        });
        return;
      }
      if (e.target.closest('[data-remover-cv]')) {
        remover('Remover o CV do perfil?', 'As candidaturas já enviadas mantêm o CV que foi enviado com elas.', function () { D.atualizar('perfil', s.id, { cv: null }); });
      }
    });

    /* Ao chegar com #seccao-<id>, abre essa secção */
    var alvo = (window.location.hash || '').replace('#seccao-', '');
    if (alvo && LISTAS[alvo] || alvo === 'biografia' || alvo === 'cv') {
      var seccao = document.getElementById('seccao-' + alvo);
      if (seccao) { seccao.scrollIntoView({ block: 'start' }); abrir(alvo, null); }
    }
  });
})(window.VO = window.VO || {});
