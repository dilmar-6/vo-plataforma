/* ==========================================================================
   PÁGINAS PÚBLICAS DE ENTRADA (definições para scripts/gerar-paginas.js)
   O que trata: login, recuperação de conta, registo, escolha do tipo, conta suspensa,
                 página não encontrada, termos e política de privacidade.
   ========================================================================== */

/* Ícone decorativo */
const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';

/* Campo de palavra-passe com mostrar/ocultar */
const campoSenha = (rotulo, nome, autocomplete, ajuda) =>
  '        <div class="vo-campo vo-campo-senha">\n' +
  '          <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotulo + '</label>\n' +
  '          <input class="vo-controlo" id="' + nome + '" name="' + nome + '" type="password" autocomplete="' + autocomplete + '"' + (ajuda ? ' aria-describedby="' + nome + '-ajuda"' : '') + '>\n' +
  '          <button class="vo-campo-senha__botao" type="button" data-acao="mostrar-senha" aria-controls="' + nome + '" aria-pressed="false" aria-label="Mostrar palavra-passe">\n' +
  '            ' + icone('olho', 'vo-campo-senha__icone-mostrar') + icone('olho-fechado', 'vo-campo-senha__icone-ocultar') + '\n' +
  '          </button>\n' +
  (ajuda ? '          <p class="vo-ajuda" id="' + nome + '-ajuda">' + ajuda + '</p>\n' : '') +
  '        </div>\n';

/* Seletor "E-mail | Telefone" com os dois campos: trocar não apaga o que foi escrito */
const seletorContacto = (prefixo, rotulo) =>
  '        <fieldset class="vo-campo">\n' +
  '          <legend class="vo-campo__rotulo vo-rotulo">' + rotulo + '</legend>\n' +
  '          <div class="vo-segmentado">\n' +
  '            <div class="vo-segmentado__opcoes">\n' +
  '              <label class="vo-segmentado__opcao"><input type="radio" name="metodo" value="email" checked><span class="vo-segmentado__rotulo">' + icone('correio') + 'E-mail</span></label>\n' +
  '              <label class="vo-segmentado__opcao"><input type="radio" name="metodo" value="telefone"><span class="vo-segmentado__rotulo">' + icone('telefone') + 'Telefone</span></label>\n' +
  '            </div>\n' +
  '          </div>\n' +
  '        </fieldset>\n' +
  '        <div class="vo-campo" data-metodo="email">\n' +
  '          <label class="vo-campo__rotulo vo-rotulo" for="' + prefixo + '-email">E-mail</label>\n' +
  '          <input class="vo-controlo" id="' + prefixo + '-email" name="email" type="email" inputmode="email" autocomplete="username email" placeholder="nome@email.com">\n' +
  '        </div>\n' +
  '        <div class="vo-campo" data-metodo="telefone" hidden>\n' +
  '          <label class="vo-campo__rotulo vo-rotulo" for="' + prefixo + '-telefone">Telefone</label>\n' +
  '          <div class="vo-telefone">\n' +
  '            <span class="vo-telefone__prefixo" aria-hidden="true">+244</span>\n' +
  '            <input class="vo-controlo" id="' + prefixo + '-telefone" name="telefone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="9" placeholder="912 345 678" aria-describedby="' + prefixo + '-telefone-ajuda">\n' +
  '          </div>\n' +
  '          <p class="vo-ajuda" id="' + prefixo + '-telefone-ajuda">9 algarismos, começados por 9.</p>\n' +
  '        </div>\n';

/* Cartão centrado para os ecrãs de entrada sem mascote: recuperação, registo, termos */
const cartao = (id, titulo, interior, opcoes) => {
  const o = opcoes || {};
  return '<div class="entrada-fundo">\n' +
    '  <main class="entrada-painel" aria-labelledby="' + id + '-titulo">\n' +
    '    <div class="login-cartao' + (o.largo ? ' login-cartao--largo' : '') + '">\n' +
    '      <div class="login-cartao__topo">\n        <vo-logotipo></vo-logotipo>\n' +
    '        <h1 class="vo-titulo-pagina login-cartao__titulo" id="' + id + '-titulo">' + titulo + '</h1>\n' +
    (o.texto ? '        <p class="vo-texto vo-texto--secundario">' + o.texto + '</p>\n' : '') +
    '      </div>\n' + interior +
    '    </div>\n  </main>\n</div>\n';
};

/* Página de texto (termos, privacidade) */
const juridico = (titulo, seccoes) =>
  '<article class="vo-container vo-juridico">\n' +
  '  <header class="vo-cabecalho-pagina"><div class="vo-cabecalho-pagina__texto"><p class="vo-sobretitulo">VO</p><h1 class="vo-titulo-pagina">' + titulo + '</h1><p class="vo-legenda">Última atualização: dezembro de 2026</p></div>' +
  '    <a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="../login/index.html">' + icone('voltar') + ' Voltar ao login</a></header>\n' +
  seccoes.map(function (s) { return '  <section class="vo-seccao"><h2 class="vo-titulo-seccao">' + s[0] + '</h2><p class="vo-texto">' + s[1] + '</p></section>\n'; }).join('') +
  '</article>\n';

module.exports = [
  /* ─────────── LOGIN: logótipo, título, seletor, campo, palavra-passe, ligação, Entrar, Criar conta ─────────── */
  {
    rota: 'login', molde: 'publico', acesso: 'visitante', extras: ['mascote'],
    titulo: 'Entrar na VO', trata: 'entrada de profissionais, recrutadores e administradores, por e-mail ou telefone.',
    descricao: 'Entrar na VO com e-mail ou telefone.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/login.js'],
    corpo:
      '<div class="login-fundo">\n' +
      '  <section class="login-painel" aria-labelledby="login-titulo">\n' +
      '    <form class="login-cartao vo-formulario" id="login-form" novalidate>\n' +
      '      <div class="login-cartao__topo">\n' +
      '        <vo-logotipo></vo-logotipo>\n' +
      '        <vo-mascote tipo="login" class="login-cartao__mascote"></vo-mascote>\n' +
      '        <h1 class="vo-titulo-pagina login-cartao__titulo" id="login-titulo">Entrar na VO</h1>\n' +
      '      </div>\n\n' +
      '      <div data-alerta hidden></div>\n\n' +
      seletorContacto('login', 'Como quer entrar?') +
      campoSenha('Palavra-passe', 'palavra_passe', 'current-password') +
      '\n      <div class="login-cartao__ligacao"><a class="vo-ligacao" href="../recuperar/index.html">Esqueci-me da palavra-passe</a></div>\n\n' +
      '      <div class="login-cartao__acoes">\n' +
      '        <button class="vo-botao vo-botao--principal vo-botao--bloco" type="submit" data-ao-enviar="A entrar...">Entrar</button>\n' +
      '      </div>\n\n' +
      '      <p class="login-cartao__rodape">Ainda não tem conta? <a class="vo-ligacao" href="../registo/index.html">Criar conta</a></p>\n' +
      '    </form>\n  </section>\n\n' +
      '  <aside class="login-lado" aria-hidden="true">\n    <vo-mascote tipo="login"></vo-mascote>\n' +
      '    <p class="login-lado__frase">A VO liga empresas a profissionais em Angola. Publique vagas, candidate-se e acompanhe tudo num só lugar.</p>\n  </aside>\n' +
      '</div>\n'
  },

  /* ─────────── RECUPERAR CONTA ─────────── */
  {
    rota: 'recuperar', molde: 'publico', acesso: 'publico',
    titulo: 'Recuperar conta', trata: 'pedido de código para mudar a palavra-passe, por e-mail ou telefone.',
    descricao: 'Recuperar a conta: receber um código para escolher uma nova palavra-passe.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/recuperar.js'],
    corpo: cartao('recuperar', 'Recuperar conta',
      '      <form class="vo-formulario" id="recuperar-form" novalidate>\n        <div data-alerta hidden></div>\n' +
      seletorContacto('recuperar', 'Por onde quer receber o código?') +
      '        <div class="vo-formulario__acoes">\n          <button class="vo-botao vo-botao--principal vo-botao--bloco" type="submit" data-ao-enviar="A enviar...">Enviar código</button>\n        </div>\n      </form>\n' +
      '      <div class="vo-separador"></div>\n      <div>\n        <p class="vo-texto">Perdeu o número de telefone?</p>\n' +
      '        <a class="vo-botao vo-botao--secundario vo-botao--bloco" href="../recuperar/pedido/index.html">Pedir ajuda à equipa da VO</a>\n      </div>\n' +
      '      <p class="login-cartao__rodape"><a class="vo-ligacao" href="../login/index.html">Voltar ao login</a></p>\n',
      { texto: 'Enviaremos um código para escolher uma nova palavra-passe.' })
  },
  {
    rota: 'recuperar/codigo', molde: 'publico', acesso: 'publico',
    titulo: 'Escreva o código', trata: 'verificação do código de 6 algarismos pedido para recuperar a conta.',
    descricao: 'Escrever o código recebido para recuperar a conta.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/recuperar-codigo.js'],
    corpo: cartao('recuperar-codigo', 'Escreva o código',
      '      <div data-alerta hidden></div>\n' +
      '      <p class="vo-texto vo-texto--secundario">Se existir uma conta com esses dados, enviámos um código de 6 algarismos para <strong data-contacto></strong>.</p>\n' +
      '      <form class="vo-formulario" id="codigo-form" novalidate>\n' +
      '        <div class="vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="codigo">Código de 6 algarismos</label>\n' +
      '          <input class="vo-controlo vo-codigo" id="codigo" name="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="000000">\n' +
      '        </div>\n' +
      '        <div class="vo-formulario__acoes">\n          <a class="vo-botao vo-botao--secundario" href="../recuperar/index.html">Voltar</a>\n' +
      '            <button class="vo-botao vo-botao--principal" type="submit" data-ao-enviar="A verificar...">Continuar</button>\n        </div>\n      </form>\n' +
      '      <p class="vo-texto vo-texto--secundario">Não recebeu? <button type="button" class="vo-ligacao" data-reenviar>Pedir outro código</button></p>\n')
  },
  {
    rota: 'recuperar/passe', molde: 'publico', acesso: 'publico',
    titulo: 'Nova palavra-passe', trata: 'escolher uma nova palavra-passe depois de confirmar o código.',
    descricao: 'Escolher uma nova palavra-passe para a conta.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/recuperar-passe.js'],
    corpo: cartao('recuperar-passe', 'Nova palavra-passe',
      '      <div data-alerta hidden></div>\n' +
      '      <form class="vo-formulario" id="passe-form" novalidate>\n' +
      campoSenha('Palavra-passe nova', 'palavra_passe', 'new-password', 'Pelo menos 8 caracteres.') +
      '        <div class="vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="palavra_passe2">Repita a palavra-passe</label>\n' +
      '          <input class="vo-controlo" id="palavra_passe2" name="palavra_passe2" type="password" autocomplete="new-password">\n        </div>\n' +
      '        <div class="vo-formulario__acoes">\n          <button class="vo-botao vo-botao--principal vo-botao--bloco" type="submit" data-ao-enviar="A guardar...">Guardar</button>\n        </div>\n      </form>\n',
      { texto: 'Código confirmado. Escolha uma palavra-passe nova.' })
  },
  {
    rota: 'recuperar/pedido', molde: 'publico', acesso: 'publico',
    titulo: 'Perdeu o telefone', trata: 'pedido à equipa da VO de quem perdeu o número de telefone da conta.',
    descricao: 'Pedir à equipa da VO ajuda para recuperar a conta sem o telefone.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/recuperar-pedido.js'],
    corpo: cartao('recuperar-pedido', 'Perdeu o telefone?',
      '      <div data-alerta hidden></div>\n' +
      '      <form class="vo-formulario" id="pedido-form" novalidate>\n' +
      '        <div class="vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="nome">O seu nome</label>\n' +
      '          <input class="vo-controlo" id="nome" name="nome" type="text" autocomplete="name">\n        </div>\n' +
      '        <div class="vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="email">E-mail para o contactarmos</label>\n' +
      '          <input class="vo-controlo" id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="nome@email.com">\n          <p class="vo-ajuda">É para este e-mail que a equipa responde.</p>\n        </div>\n' +
      '        <div class="vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="descricao">O que aconteceu</label>\n' +
      '          <textarea class="vo-controlo" id="descricao" name="descricao" rows="4" maxlength="500"></textarea>\n          <p class="vo-ajuda">Diga, se se lembra, o número antigo e o nome da conta.</p>\n        </div>\n' +
      '        <div class="vo-formulario__acoes">\n          <a class="vo-botao vo-botao--secundario" href="../recuperar/index.html">Voltar</a>\n' +
      '            <button class="vo-botao vo-botao--principal" type="submit" data-ao-enviar="A enviar...">Enviar pedido</button>\n        </div>\n      </form>\n',
      { texto: 'A equipa da VO pode ajudar a voltar à conta.' })
  },

  /* ─────────── REGISTO ─────────── */
  {
    rota: 'registo', molde: 'publico', acesso: 'visitante',
    titulo: 'Criar conta', trata: 'criação de conta com e-mail ou telefone, palavra-passe, termos e 18 anos ou mais.',
    descricao: 'Criar conta na VO.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/registo.js'],
    corpo: cartao('registo', 'Criar conta',
      '      <form class="vo-formulario" id="registo-form" novalidate>\n        <div data-alerta hidden></div>\n' +
      seletorContacto('registo', 'Como quer criar a conta?') +
      campoSenha('Palavra-passe', 'palavra_passe', 'new-password', 'Pelo menos 8 caracteres.') +
      '        <fieldset class="vo-campo">\n          <legend class="vo-campo__rotulo vo-rotulo">Antes de continuar</legend>\n' +
      '            <div class="vo-verificacoes">\n' +
      '              <label class="vo-verificacao"><input type="checkbox" name="termos"><span class="vo-verificacao__marca">' + icone('check') + '</span><span class="vo-verificacao__texto">Aceito os <a class="vo-ligacao" href="../termos/index.html">termos</a> e a <a class="vo-ligacao" href="../privacidade/index.html">política de privacidade</a>.</span></label>\n' +
      '              <label class="vo-verificacao"><input type="checkbox" name="maior18"><span class="vo-verificacao__marca">' + icone('check') + '</span><span class="vo-verificacao__texto">Confirmo que tenho 18 anos ou mais.</span></label>\n' +
      '            </div>\n        </fieldset>\n' +
      '        <div class="vo-formulario__acoes">\n          <button class="vo-botao vo-botao--principal vo-botao--bloco" type="submit" data-ao-enviar="A criar...">Continuar</button>\n        </div>\n' +
      '      </form>\n      <p class="login-cartao__rodape">Já tem conta? <a class="vo-ligacao" href="../login/index.html">Entrar</a></p>\n',
      { texto: 'É gratuito. Só precisamos do essencial para começar.' })
  },
  {
    rota: 'registo/confirmar', molde: 'publico', acesso: 'publico',
    titulo: 'Confirmar a conta', trata: 'confirmação da conta nova com código de 6 algarismos e reenvio do código.',
    descricao: 'Confirmar a conta com o código recebido.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/registo-confirmar.js'],
    corpo: cartao('registo-confirmar', 'Confirmar a sua conta',
      '      <div data-alerta hidden></div>\n' +
      '      <p class="vo-texto vo-texto--secundario">Enviamos um código de 6 algarismos para <strong data-contacto></strong>.</p>\n' +
      '      <form class="vo-formulario" id="confirmar-form" novalidate>\n' +
      '        <div class="vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="codigo">Código de 6 algarismos</label>\n' +
      '          <input class="vo-controlo vo-codigo" id="codigo" name="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="000000">\n' +
      '        </div>\n' +
      '        <div class="vo-formulario__acoes">\n          <button class="vo-botao vo-botao--principal vo-botao--bloco" type="submit" data-ao-enviar="A confirmar...">Continuar</button>\n        </div>\n      </form>\n' +
      '      <p class="vo-texto vo-texto--secundario">Não recebeu? <button type="button" class="vo-ligacao" data-reenviar>Reenviar código</button></p>\n' +
      '      <p class="login-cartao__rodape"><a class="vo-ligacao" href="../login/index.html">Voltar ao login</a></p>\n')
  },
  /* Escolha do tipo: mascote de boas-vindas, dois cartões grandes com uma frase cada */
  {
    rota: 'registo/tipo', molde: 'publico', acesso: 'publico', extras: ['mascote', 'passos'],
    titulo: 'Escolher o tipo de conta', trata: 'escolha entre "Procuro trabalho" e "Quero recrutar"; depois disto o tipo não muda.',
    descricao: 'Escolher o tipo de conta: procurar trabalho ou recrutar.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/registo-tipo.js'],
    corpo:
      '<div class="login-fundo">\n' +
      '  <main class="login-painel" aria-labelledby="tipo-titulo">\n' +
      '    <div class="login-cartao login-cartao--largo">\n' +
      '      <div class="login-cartao__topo">\n' +
      '        <vo-logotipo></vo-logotipo>\n' +
      '        <vo-mascote tipo="boas-vindas" class="login-cartao__mascote"></vo-mascote>\n' +
      '        <h1 class="vo-titulo-pagina login-cartao__titulo" id="tipo-titulo">Conta criada. Como quer usar a VO?</h1>\n' +
      '        <p class="vo-texto vo-texto--secundario">Escolha uma das opções. Depois de confirmar, o tipo de conta não muda.</p>\n' +
      '      </div>\n' +
      '      <div data-alerta hidden></div>\n' +
      '      <form class="vo-formulario" id="tipo-form" novalidate>\n' +
      '        <fieldset class="vo-campo">\n          <legend class="vo-campo__rotulo vo-rotulo">Escolha o tipo de conta</legend>\n' +
      '          <div class="vo-escolhas vo-escolhas-grandes">\n' +
      '            <label class="vo-escolha vo-escolha-grande"><input type="radio" name="tipo" value="profissional">' + icone('check') + '<span class="vo-escolha__titulo">Procuro trabalho</span><span class="vo-escolha__texto">Crie o seu perfil, veja vagas e candidate-se.</span></label>\n' +
      '            <label class="vo-escolha vo-escolha-grande"><input type="radio" name="tipo" value="recrutador">' + icone('check') + '<span class="vo-escolha__titulo">Quero recrutar</span><span class="vo-escolha__texto">Registe a sua empresa e publique vagas.</span></label>\n' +
      '          </div>\n        </fieldset>\n' +
      '        <div class="vo-formulario__acoes">\n          <button class="vo-botao vo-botao--principal vo-botao--bloco" type="submit" data-ao-enviar="A continuar...">Continuar</button>\n        </div>\n' +
      '      </form>\n' +
      '    </div>\n  </main>\n\n' +
      '  <aside class="login-lado" aria-hidden="true">\n    <vo-mascote tipo="boas-vindas"></vo-mascote>\n' +
      '    <p class="login-lado__frase">Bem-vindo à VO. Escolha como quer começar.</p>\n  </aside>\n' +
      '</div>\n'
  },

  /* ─────────── CONTA SUSPENSA: explicação e contacto de apoio; nunca mascote ─────────── */
  {
    rota: 'conta-suspensa', molde: 'publico', acesso: 'publico',
    titulo: 'Conta suspensa', trata: 'explicação e contacto de apoio para contas suspensas ou em eliminação.',
    descricao: 'Informação sobre o estado da conta.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/conta-suspensa.js'],
    corpo: cartao('suspensa', 'Não foi possível entrar',
      '      <div data-aviso></div>\n      <div class="vo-pilha" data-acoes></div>\n' +
      '      <p class="login-cartao__rodape"><a class="vo-ligacao" href="../login/index.html">Voltar ao login</a></p>\n')
  },

  /* ─────────── PÁGINA NÃO ENCONTRADA ─────────── */
  {
    rota: 'nao-encontrada', molde: 'publico', acesso: 'publico', extras: ['mascote'],
    titulo: 'Página não encontrada', trata: 'aviso de página não encontrada, com o caminho de volta.',
    descricao: 'Página não encontrada.',
    css: ['css/paginas/login/fundo.css', 'css/paginas/login/formulario.css'], js: ['js/paginas/publicas/nao-encontrada.js'],
    corpo: cartao('nao-encontrada', 'Página não encontrada',
      '      <div class="vo-estado vo-estado--mascote vo-estado--vazio" role="status">\n        <vo-mascote tipo="duvida"></vo-mascote>\n' +
      '        <div><p class="vo-titulo-cartao">Não encontrámos esta página</p><p class="vo-estado__texto">O endereço está errado ou a página já não existe.</p>\n          <div class="vo-estado__acoes" data-acoes></div></div>\n      </div>\n')
  },

  /* ─────────── TERMOS E PRIVACIDADE (texto provisório, escrito a partir das regras do projeto) ─────────── */
  {
    rota: 'termos', molde: 'publico', acesso: 'publico',
    titulo: 'Termos de utilização', trata: 'termos de utilização da plataforma (texto provisório, a substituir pelo da equipa).',
    descricao: 'Termos de utilização da VO.',
    css: ['css/paginas/publicas/juridico.css'], js: [],
    corpo: juridico('Termos de utilização', [
      ['Quem pode usar', 'A VO é para pessoas com 18 anos ou mais e para empresas que atuam em Angola. Cada pessoa tem uma conta e cada empresa um recrutador. Profissional e recrutador são contas separadas.'],
      ['O que a VO faz', 'A VO liga empresas a profissionais. As empresas publicam vagas, os profissionais candidatam-se, as empresas analisam os candidatos e marcam entrevistas. A decisão de contratar é sempre do recrutador. A VO não contrata em nome de ninguém e não garante emprego.'],
      ['Nunca pague para se candidatar', 'Candidatar-se na VO é gratuito. Nenhuma empresa pode pedir dinheiro para ver uma candidatura ou marcar uma entrevista. Se acontecer, denuncie a vaga, a empresa ou o perfil.'],
      ['Informação verdadeira', 'Cada pessoa responde pela informação que publica. Perfis com informação falsa, empresas com o NIF não confirmado ou vagas enganosas podem ser suspensos ou removidos pela equipa da VO.'],
      ['Salário', 'O salário não se negoceia dentro da plataforma. As conversas sobre pagamento ficam entre a empresa e o candidato, fora da VO.'],
      ['Denúncias', 'Pode denunciar um perfil, uma empresa ou uma vaga. A equipa da VO analisa cada denúncia e o que decide fica registado.'],
      ['Fechar a conta', 'Pode fechar a conta a qualquer momento em Definições. A conta desativa logo e os dados são apagados passados 30 dias.'],
      ['Primeira fase gratuita', 'Nesta fase, usar a VO é gratuito. Funcionalidades pagas poderão existir no futuro e serão sempre opcionais.']
    ])
  },
  {
    rota: 'privacidade', molde: 'publico', acesso: 'publico',
    titulo: 'Política de privacidade', trata: 'o que é público e o que é privado num perfil (texto provisório, a substituir pelo da equipa).',
    descricao: 'Política de privacidade da VO.',
    css: ['css/paginas/publicas/juridico.css'], js: [],
    corpo: juridico('Política de privacidade', [
      ['O que é público no seu perfil', 'Foto, nome, nome de utilizador, província, município, área, profissão, habilidades, experiência, formação, idiomas, projetos, biografia e disponibilidade. O perfil não pode ser escondido das pesquisas.'],
      ['O que é privado', 'Telefone, e-mail, data de nascimento e candidaturas. O CV só é visto pelas empresas a que se candidatou.'],
      ['Ver o perfil de outra pessoa', 'Ver o perfil público de outra pessoa não dá acesso à conta dela.'],
      ['Avisos', 'A VO envia avisos dentro da plataforma e por e-mail. Envia SMS para confirmar a conta e, para quem só tem telefone, também para entrevistas. Pode desligar avisos em Definições > Notificações, excepto os de confirmação da conta.'],
      ['Fechar a conta', 'Quando elimina a conta, ela desativa logo e os dados são apagados passados 30 dias. Antes de confirmar, mostramos o que acontece às suas candidaturas.'],
      ['Quem perdeu o telefone', 'Quem perdeu o número de telefone com que criou a conta pode pedir ajuda à equipa da VO em Recuperar conta.']
    ])
  }
];
