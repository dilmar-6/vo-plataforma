/* ==========================================================================
   COMPONENTE: SELETOR INTELIGENTE
   O que trata: o seletor único para área, profissão, habilidades e tipo de vaga.
   Onde é usado: <vo-seletor-inteligente tipo="area|profissao|habilidade|interesse"
                 multiple contexto='{"area":"Tecnologia","profissao":"..."}'>.
   O que se pode mudar: as sugestões iniciais em sugestoesDe(); a lista vem de
                 dados-temporarios/catalogo.js.
   Passos: 1. sugestões relacionadas com o que já foi respondido; 2. "Outra" abre a
           lista completa com pesquisa; 3. se não estiver na lista, escreve e toca em
           "Adicionar «texto»" (antes são sugeridos os parecidos); 4. o escolhido fica
           visível, com opção de remover.
   Propriedades: value (texto ou lista), valor = [...], contexto = {...}; emite "change".
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;
  var CAT = VO.dadosTemporarios.catalogo;

  /* Texto sem acentos nem maiúsculas, para comparar */
  function normalizar(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /* A área do catálogo a que um nome pertence, para agrupar a lista */
  function areaDe(tipo, nome) {
    for (var i = 0; i < CAT.areas.length; i += 1) {
      var a = CAT.areas[i];
      if (tipo === 'area' && a.nome === nome) { return a.nome; }
      if (tipo === 'profissao' && a.profissoes.indexOf(nome) !== -1) { return a.nome; }
      if ((tipo === 'habilidade' || tipo === 'interesse') && (a.habilidades.indexOf(nome) !== -1 || a.profissoes.indexOf(nome) !== -1)) { return a.nome; }
    }
    return 'Outros';
  }

  /* Tudo o que se pode escolher num tipo */
  function opcoesDe(tipo) {
    if (tipo === 'area') { return CAT.areas.map(function (a) { return a.nome; }); }
    if (tipo === 'habilidade') { return CAT.todasHabilidades(); }
    return CAT.todasProfissoes();
  }

  /* Sugestões iniciais, relacionadas com o que já foi respondido */
  function sugestoesDe(tipo, contexto, limite) {
    var area = CAT.areas.filter(function (a) { return a.nome === contexto.area; })[0];
    if (tipo === 'area') { return opcoesDe('area').slice(0, limite); }
    if (tipo === 'interesse') {
      var lista = [];
      [contexto.profissao].concat(area ? area.profissoes.slice(0, 4) : [], ['Vendedor', 'Rececionista', 'Assistente Administrativo']).forEach(function (n) {
        if (n && lista.indexOf(n) === -1) { lista.push(n); }
      });
      return lista.slice(0, limite);
    }
    if (area) { return (tipo === 'profissao' ? area.profissoes : area.habilidades).slice(0, limite); }
    return opcoesDe(tipo).slice(0, limite);
  }

  /* <vo-seletor-inteligente> */
  class VoSeletor extends HTMLElement {
    connectedCallback() {
      var self = this;
      if (self._montado) { return; }
      self._montado = true;
      var id = 'seletor-' + Math.random().toString(36).slice(2, 9);
      self._tipo = self.getAttribute('tipo') || 'profissao';
      self._multi = self.hasAttribute('multiple');
      self._contexto = {};
      try { self._contexto = JSON.parse(self.getAttribute('contexto') || '{}') || {}; } catch (e) { self._contexto = {}; }
      self._extras = [];
      self._escolhidos = [];
      self.setAttribute('role', 'group');
      var rotuloId = self.getAttribute('rotulo-id');
      if (rotuloId) { self.setAttribute('aria-labelledby', rotuloId); }

      self.innerHTML =
        '<div class="vo-seletor__escolhidos" data-escolhidos></div>' +
        '<div class="vo-seletor__sugestoes" data-sugestoes></div>' +
        '<div class="vo-seletor__lista" data-lista hidden>' +
          '<div class="vo-pesquisa vo-campo"><label class="vo-rotulo vo-visualmente-oculto" for="' + id + '-pesquisa">Pesquisar na lista completa</label>' +
            U.icone('pesquisa') + '<input class="vo-controlo" id="' + id + '-pesquisa" type="text" data-pesquisa placeholder="Escreva para procurar" autocomplete="off"></div>' +
          '<div class="vo-seletor__resultados" data-resultados role="listbox" aria-label="Opções da lista completa"></div>' +
          '<div class="vo-seletor__adicionar" data-adicionar hidden><span class="vo-seletor__adicionar-texto" data-adicionar-texto></span>' +
            '<button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-adicionar-botao></button></div>' +
        '</div>';
      self._elEscolhidos = self.querySelector('[data-escolhidos]');
      self._elSugestoes = self.querySelector('[data-sugestoes]');
      self._elLista = self.querySelector('[data-lista]');
      self._elResultados = self.querySelector('[data-resultados]');
      self._elPesquisa = self.querySelector('[data-pesquisa]');
      self._elAdicionar = self.querySelector('[data-adicionar]');

      /* A lista abre e fecha com "Outra" */
      self._elSugestoes.addEventListener('click', function (e) {
        var outra = e.target.closest('[data-outra]');
        if (outra) {
          self._elLista.hidden = !self._elLista.hidden;
          outra.setAttribute('aria-expanded', self._elLista.hidden ? 'false' : 'true');
          if (!self._elLista.hidden) { self._elPesquisa.value = ''; self._pesquisar(''); self._elPesquisa.focus(); }
        }
        var remover = e.target.closest('[data-remover]');
        if (remover) { e.preventDefault(); self._desmarcar(remover.getAttribute('data-remover')); }
      });
      self._elEscolhidos.addEventListener('click', function (e) {
        var remover = e.target.closest('[data-remover]');
        if (remover) { e.preventDefault(); self._desmarcar(remover.getAttribute('data-remover')); }
      });

      /* Escolha nas sugestões */
      self._elSugestoes.addEventListener('change', function (e) {
        var input = e.target.closest('input[type="checkbox"]');
        if (!input) { return; }
        if (input.checked) { self._marcar(input.value); } else { self._desmarcar(input.value); }
      });

      /* Pesquisa na lista completa */
      self._elPesquisa.addEventListener('input', function () { self._pesquisar(self._elPesquisa.value); });
      self._elResultados.addEventListener('click', function (e) {
        var linha = e.target.closest('[data-valor]');
        if (!linha) { return; }
        if (linha.getAttribute('aria-selected') === 'true') { self._desmarcar(linha.getAttribute('data-valor')); } else { self._marcar(linha.getAttribute('data-valor')); }
        self._pesquisar(self._elPesquisa.value);
      });
      self._elAdicionar.addEventListener('click', function () {
        var texto = self._elAdicionar.getAttribute('data-novo');
        if (!texto) { return; }
        /* O que se escreveu fica com a inicial em maiúscula, como as outras opções */
        texto = texto.charAt(0).toUpperCase() + texto.slice(1);
        if (self._extras.indexOf(texto) === -1 && opcoesDe(self._tipo).indexOf(texto) === -1) { self._extras.push(texto); }
        self._marcar(texto);
        self._elPesquisa.value = '';
        self._pesquisar('');
        self._elPesquisa.focus();
      });

      /* Estado inicial */
      var inicial = self.getAttribute('valor');
      if (inicial) {
        try { self.valor = JSON.parse(inicial); } catch (err) { self.valor = [inicial]; }
      }
      self._desenhar();
    }

    /* Valor atual: texto numa escolha única, lista nas várias */
    get value() { return this._multi ? this._escolhidos.slice() : (this._escolhidos[0] || ''); }

    /* Define o valor (texto ou lista) */
    set valor(nomes) {
      var lista = Array.isArray(nomes) ? nomes : (nomes ? [String(nomes)] : []);
      this._escolhidos = this._multi ? lista.slice() : lista.slice(0, 1);
      if (this._montado) { this._desenhar(); }
    }

    /* Contexto do que já foi respondido: muda as sugestões */
    set contexto(c) {
      this._contexto = c || {};
      if (this._montado) { this._desenhar(); }
    }

    /* Marca um valor; numa escolha única substitui o anterior */
    _marcar(nome) {
      if (this._escolhidos.indexOf(nome) !== -1) { return; }
      if (this._multi) { this._escolhidos.push(nome); } else { this._escolhidos = [nome]; }
      this._desenhar();
      this.dispatchEvent(new CustomEvent('change', { bubbles: true }));
    }

    /* Retira um valor */
    _desmarcar(nome) {
      this._escolhidos = this._escolhidos.filter(function (n) { return n !== nome; });
      this._desenhar();
      this.dispatchEvent(new CustomEvent('change', { bubbles: true }));
    }

    /* Desenha as sugestões e os escolhidos */
    _desenhar() {
      var self = this;
      var tipo = self._tipo;
      var sugestoes = sugestoesDe(tipo, self._contexto, 6);
      self._escolhidos.forEach(function (n) { if (sugestoes.indexOf(n) === -1) { sugestoes.unshift(n); } });

      /* Sugestões: sempre visíveis, com o escolhido marcado */
      self._elSugestoes.innerHTML = sugestoes.map(function (n) {
        var marcado = self._escolhidos.indexOf(n) !== -1;
        return '<label class="vo-seletor__opcao"><input type="checkbox" value="' + U.esc(n) + '"' + (marcado ? ' checked' : '') + '>' +
          '<span class="vo-seletor__rotulo">' + U.icone('check') + U.esc(n) + '</span></label>';
      }).join('') +
        '<button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno vo-seletor__outra" data-outra aria-expanded="' + (self._elLista.hidden ? 'false' : 'true') + '" aria-controls="' + self.id + '">' +
        U.icone('mais') + ' Outra</button>';

      /* Escolhidos (só nas várias escolhas): visíveis, com remover */
      self._elEscolhidos.innerHTML = self._multi
        ? self._escolhidos.map(function (n) {
          return '<span class="vo-seletor__escolhido"><span class="vo-seletor__escolhido-texto">' + U.esc(n) + '</span>' +
            '<button type="button" class="vo-seletor__remover" data-remover="' + U.esc(n) + '" aria-label="Remover ' + U.esc(n) + '">' + U.icone('fechar') + '</button></span>';
        }).join('')
        : '';
    }

    /* Pesquisa na lista completa; sugere os parecidos antes de deixar adicionar */
    _pesquisar(termo) {
      var self = this;
      var t = normalizar(termo);
      var opcoes = opcoesDe(self._tipo).concat(self._extras.filter(function (x) { return opcoesDe(self._tipo).indexOf(x) === -1; }));
      var resultados = t ? opcoes.filter(function (n) { return normalizar(n).indexOf(t) !== -1; }) : opcoes.slice();
      var exato = t && resultados.some(function (n) { return normalizar(n) === t; });

      /* Agrupa por área para se ler melhor */
      var grupos = {};
      var ordem = [];
      resultados.forEach(function (n) {
        var a = areaDe(self._tipo, n);
        if (!grupos[a]) { grupos[a] = []; ordem.push(a); }
        grupos[a].push(n);
      });
      self._elResultados.innerHTML = resultados.length ? ordem.map(function (a) {
        return '<p class="vo-seletor__linha vo-seletor__linha--secção" role="presentation">' + U.esc(a) + '</p>' +
          grupos[a].map(function (n) {
            var marcado = self._escolhidos.indexOf(n) !== -1;
            return '<button type="button" class="vo-seletor__linha" role="option" aria-selected="' + marcado + '" data-valor="' + U.esc(n) + '">' + U.icone('check') + U.esc(n) + '</button>';
          }).join('');
      }).join('') : '<p class="vo-seletor__vazio">Nada na lista com «' + U.esc(termo) + '».</p>';

      /* "Adicionar «texto»" só quando não está na lista */
      var texto = (termo || '').trim();
      var mostrar = texto.length >= 2 && !exato;
      self._elAdicionar.hidden = !mostrar;
      if (mostrar) {
        self._elAdicionar.setAttribute('data-novo', texto);
        self.querySelector('[data-adicionar-texto]').textContent = resultados.length ? 'Já existem opções parecidas acima. Se nenhuma serve:' : 'Não está na lista.';
        self.querySelector('[data-adicionar-botao]').innerHTML = U.icone('adicionar') + ' Adicionar «' + U.esc(texto) + '»';
      }
    }
  }

  if (window.customElements) { window.customElements.define('vo-seletor-inteligente', VoSeletor); }

  /* Exportação */
  VO.seletor = { normalizar: normalizar, opcoesDe: opcoesDe, sugestoesDe: sugestoesDe };
})(window.VO = window.VO || {});
