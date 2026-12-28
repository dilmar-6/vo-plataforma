/* ==========================================================================
   PÁGINAS COMUNS A TODAS AS CONTAS (definições para scripts/gerar-paginas.js)
   O que trata: as Definições (aparência, notificações, dados da conta, transferência do
                 acesso, sugestões e eliminar conta) e a página Denunciar.
   Regras: nunca levam mascote; acedem-se com qualquer conta com sessão (acesso "interno");
           o menu e o cabeçalho são os do tipo de conta em sessão.
   ========================================================================== */

/* Ícone decorativo */
const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';

/* Marca de escolha (radio ou checkbox) */
const MARCA = '<span class="vo-verificacao__marca" aria-hidden="true">' + icone('check') + '</span>';

/* Tudo o que é comum às páginas comuns */
const base = { molde: 'interno', acesso: 'interno', tipo: '', css: ['css/paginas/comuns/comuns.css'] };

/* Zona de avisos, escondida até haver algo a dizer */
const alerta = '  <div data-alerta hidden></div>\n\n';

/* Secção com título e texto */
const seccao = (id, titulo, texto, interior) =>
  '  <section class="vo-seccao" aria-labelledby="d-' + id + '-titulo" id="' + id + '">\n' +
  '    <div class="vo-seccao__cabecalho">\n      <div>\n        <h2 class="vo-titulo-seccao" id="d-' + id + '-titulo">' + titulo + '</h2>\n' +
  (texto ? '        <p class="vo-texto vo-texto--secundario">' + texto + '</p>\n' : '') +
  '      </div>\n    </div>\n' + interior + '  </section>\n\n';

/* Cartão de escolha (radio ou checkbox) */
const escolha = (tipo, nome, valor, titulo, texto, marcado, extra) =>
  '<label class="vo-escolha"><input type="' + tipo + '" name="' + nome + '" value="' + valor + '"' + (marcado ? ' checked' : '') + (extra ? ' ' + extra : '') + '>' + MARCA +
  '<span class="vo-escolha__titulo">' + titulo + '</span>' + (texto ? '<span class="vo-escolha__texto">' + texto + '</span>' : '') + '</label>';

/* Linha de confirmação (checkbox): título e, se tiver, explicação */
const verificacao = (nome, valor, titulo, texto, marcado, extra) =>
  '<label class="vo-verificacao"><input type="checkbox" name="' + nome + '" value="' + valor + '"' + (marcado ? ' checked' : '') + (extra ? ' ' + extra : '') + '>' + MARCA +
  '<span class="vo-verificacao__texto"><strong>' + titulo + '</strong>' + (texto ? '<span class="vo-verificacao__ajuda">' + texto + '</span>' : '') + '</span></label>';

/* Campo de texto */
const campo = (nome, rotuloTexto, controlo, ajuda) =>
  '      <div class="vo-campo">\n' +
  '        <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotuloTexto + '</label>\n' +
  '        ' + controlo + '\n' +
  (ajuda ? '        <p class="vo-ajuda" id="' + nome + '-ajuda">' + ajuda + '</p>\n' : '') +
  '      </div>\n';

/* Campo de palavra-passe com mostrar/ocultar */
const campoSenha = (nome, rotuloTexto, autocomplete) =>
  '      <div class="vo-campo vo-campo-senha">\n' +
  '        <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotuloTexto + '</label>\n' +
  '        <input class="vo-controlo" id="' + nome + '" name="' + nome + '" type="password" autocomplete="' + autocomplete + '" required>\n' +
  '        <button class="vo-campo-senha__botao" type="button" data-acao="mostrar-senha" aria-controls="' + nome + '" aria-pressed="false" aria-label="Mostrar palavra-passe">' +
  icone('olho', 'vo-campo-senha__icone-mostrar') + icone('olho-fechado', 'vo-campo-senha__icone-ocultar') + '</button>\n      </div>\n';

module.exports = [
  /* ── DEFINIÇÕES ────────────────────────────────────────────────────────── */
  Object.assign({}, base, {
    rota: 'definicoes', titulo: 'Definições',
    trata: 'aparência (tema), notificações, dados da conta (contacto e palavra-passe), transferência do acesso (recrutador), sugestões e eliminar conta.',
    descricao: 'As suas definições na VO.',
    js: ['js/paginas/comuns/definicoes.js'],
    corpo:
      '  <header class="vo-cabecalho-pagina">\n    <div class="vo-cabecalho-pagina__texto">\n' +
      '      <h1 class="vo-titulo-pagina">Definições</h1>\n' +
      '      <p class="vo-texto vo-texto--secundario">Aparência, avisos, os seus dados e a sua conta. As mudanças aplicam-se de imediato.</p>\n    </div>\n' +
      '    <div class="vo-fileira vo-fileira--apertada"><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-sair>' + icone('sair') + 'Terminar sessão</button></div>\n' +
      '  </header>\n\n' + alerta +
      '  <!-- Atalhos para as secções -->\n' +
      '  <nav class="vo-atalhos" aria-label="Secções das Definições">\n    <ol>\n' +
      ['aparencia|Aparência', 'notificacoes|Notificações', 'dados|Dados da conta', 'acesso|Transferir o acesso', 'sugestoes|Sugestões', 'eliminar|Eliminar conta']
        .map(function (s) { var p = s.split('|'); return '      <li><a class="vo-ligacao" href="#' + p[0] + '" data-atalho="' + p[0] + '">' + p[1] + '</a></li>\n'; }).join('') +
      '    </ol>\n  </nav>\n\n' +
      seccao('aparencia', 'Aparência', 'Igual ao equipamento, claro ou escuro. Aplica-se já a toda a VO.',
        '    <fieldset class="vo-campo">\n      <legend class="vo-campo__rotulo vo-rotulo">Tema</legend>\n' +
        '      <div class="vo-escolhas vo-escolhas--tres">\n' +
        escolha('radio', 'tema', 'dispositivo', 'Igual ao equipamento', 'Segue o claro ou o escuro do telemóvel ou do computador.', false, 'data-tema-opcao') +
        escolha('radio', 'tema', 'claro', 'Claro', '', false, 'data-tema-opcao') + escolha('radio', 'tema', 'escuro', 'Escuro', '', false, 'data-tema-opcao') +
        '      </div>\n    </fieldset>\n') +
      seccao('notificacoes', 'Notificações', 'Por onde recebe os avisos da VO e das empresas.',
        '    <fieldset class="vo-campo">\n      <legend class="vo-campo__rotulo vo-rotulo">Avisos por</legend>\n      <div class="vo-pilha vo-pilha--leve" data-avisos-opcoes>\n' +
        verificacao('aviso', 'plataforma', 'Dentro da VO', 'Sempre ligado: os avisos ficam em Notificações.', true, 'disabled') +
        verificacao('aviso', 'email', 'E-mail', '') +
        verificacao('aviso', 'sms', 'SMS', 'Para confirmar a conta e, para quem só tem telefone, também para entrevistas.') +
        '      </div>\n    </fieldset>\n') +
      seccao('dados', 'Dados da conta', 'O e-mail ou o telefone com que entra, e a palavra-passe.',
        '    <div class="vo-cartao"><dl class="vo-dados" data-zona="dados"></dl></div>\n' +
        '    <div class="vo-formulario__acoes">\n' +
        '      <button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-editar="contacto" aria-expanded="false" aria-controls="contacto-form">' + icone('editar') + 'Mudar o e-mail ou o telefone</button>\n' +
        '      <button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-editar="passe" aria-expanded="false" aria-controls="passe-form">' + icone('chave') + 'Mudar a palavra-passe</button>\n    </div>\n\n' +
        '    <form class="vo-formulario vo-estreito" id="contacto-form" data-formulario="contacto" hidden novalidate>\n' +
        '      <p class="vo-texto">Deixe pelo menos um contacto: é com ele que entra na VO.</p>\n' +
        campo('email', 'E-mail', '<input class="vo-controlo" id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="nome@email.com">') +
        '      <div class="vo-campo">\n        <label class="vo-campo__rotulo vo-rotulo" for="telefone">Telefone <span class="vo-campo__opcional">(opcional)</span></label>\n' +
        '        <div class="vo-telefone"><span class="vo-telefone__prefixo" aria-hidden="true">+244</span>' +
        '<input class="vo-controlo" id="telefone" name="telefone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="9" placeholder="912 345 678"></div>\n' +
        '        <p class="vo-ajuda" id="telefone-ajuda">9 algarismos, começados por 9.</p>\n      </div>\n' +
        '      <div class="vo-formulario__acoes"><button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A guardar...">Guardar contacto</button>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-cancelar>Cancelar</button></div>\n    </form>\n\n' +
        '    <form class="vo-formulario vo-estreito" id="passe-form" data-formulario="passe" hidden novalidate>\n' +
        campoSenha('atual', 'Palavra-passe atual', 'current-password') +
        campoSenha('nova', 'Nova palavra-passe', 'new-password') +
        campoSenha('confirmar', 'Confirme a nova palavra-passe', 'new-password') +
        '      <div class="vo-formulario__acoes"><button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A guardar...">Mudar a palavra-passe</button>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-cancelar>Cancelar</button></div>\n    </form>\n') +
      seccao('acesso', 'Transferir o acesso', 'Se deixou de ser quem recruta, peça à equipa da VO que passe o acesso a quem vai tratar das vagas.',
        '    <div class="vo-formulario__acoes"><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-editar="acesso" aria-expanded="false" aria-controls="acesso-form">' + icone('partilhar') + 'Pedir a transferência</button></div>\n\n' +
        '    <form class="vo-formulario vo-estreito" id="acesso-form" data-formulario="acesso" hidden novalidate>\n' +
        campo('contacto_novo', 'Contacto de quem vai recrutar', '<input class="vo-controlo" id="contacto_novo" name="contacto_novo" type="text" maxlength="80" placeholder="E-mail ou telefone">', 'A equipa da VO contacta essa pessoa.') +
        '      <div class="vo-campo">\n        <label class="vo-campo__rotulo vo-rotulo" for="motivo">Porquê</label>\n' +
        '        <textarea class="vo-controlo" id="motivo" name="motivo" rows="3" maxlength="300" required></textarea>\n      </div>\n' +
        '      <div class="vo-formulario__acoes"><button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A enviar...">Enviar pedido</button>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-cancelar>Cancelar</button></div>\n    </form>\n') +
      seccao('sugestoes', 'Sugestões', 'Diga-nos o que podemos melhorar. A equipa da VO lê todas.',
        '    <div class="vo-formulario__acoes"><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-editar="sugestao" aria-expanded="false" aria-controls="sugestao-form">' + icone('sugestao') + 'Escrever uma sugestão</button></div>\n\n' +
        '    <form class="vo-formulario vo-estreito" id="sugestao-form" data-formulario="sugestao" hidden novalidate>\n' +
        '      <div class="vo-campo">\n        <label class="vo-campo__rotulo vo-rotulo" for="sugestao">A sua sugestão</label>\n' +
        '        <textarea class="vo-controlo" id="sugestao" name="sugestao" rows="4" maxlength="500" required></textarea>\n' +
        '        <p class="vo-ajuda" id="sugestao-ajuda">Até 500 caracteres.</p>\n      </div>\n' +
        '      <div class="vo-formulario__acoes"><button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A enviar...">Enviar sugestão</button>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-cancelar>Cancelar</button></div>\n    </form>\n') +
      seccao('eliminar', 'Eliminar conta', 'A conta desativa-se de imediato e apaga-se passados 30 dias. Leia o que acontece antes de confirmar.',
        '    <div class="vo-pilha" data-zona="consequencias"></div>\n' +
        '    <div class="vo-formulario__acoes"><button type="button" class="vo-botao vo-botao--perigo" data-eliminar>' + icone('eliminar') + 'Eliminar a minha conta</button></div>\n')
  }),

  /* ── DENUNCIAR ─────────────────────────────────────────────────────────── */
  Object.assign({}, base, {
    rota: 'denunciar', titulo: 'Denunciar',
    trata: 'denunciar um perfil, uma empresa ou uma vaga, com motivo e descrição; a equipa da VO trata.',
    descricao: 'Denunciar na VO.',
    js: ['js/paginas/comuns/denunciar.js'],
    corpo:
      '  <header class="vo-cabecalho-pagina">\n    <div class="vo-cabecalho-pagina__texto" data-pagina-cabecalho="denuncia"></div>\n  </header>\n\n' + alerta +
      '  <form class="vo-formulario vo-estreito" id="denuncia-form" novalidate>\n' +
      '    <p class="vo-texto vo-texto--destaque" data-alvo></p>\n' +
      '    <div class="vo-campo vo-select">\n      <label class="vo-campo__rotulo vo-rotulo" for="motivo">Motivo da denúncia</label>\n' +
      '      <select class="vo-controlo" id="motivo" name="motivo" required><option value="">Escolha o motivo</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n    </div>\n' +
      '    <div class="vo-campo">\n      <label class="vo-campo__rotulo vo-rotulo" for="descricao">Diga o que se passou <span class="vo-campo__opcional">(opcional)</span></label>\n' +
      '      <textarea class="vo-controlo" id="descricao" name="descricao" rows="4" maxlength="500" aria-describedby="descricao-ajuda"></textarea>\n' +
      '      <p class="vo-ajuda" id="descricao-ajuda">Até 500 caracteres. A denúncia fica registada e é tratada pela equipa da VO.</p>\n    </div>\n' +
      '    <div class="vo-formulario__acoes">\n' +
      '      <button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A enviar...">' + icone('denunciar') + 'Enviar denúncia</button>\n' +
      '      <a class="vo-botao vo-botao--secundario" data-voltar>' + icone('voltar') + 'Voltar</a>\n    </div>\n  </form>\n\n' +
      '  <div data-zona="sucesso" hidden></div>\n'
  })
];
