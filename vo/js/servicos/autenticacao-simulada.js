// ATENÇÃO: LOGIN SIMULADO, SEM SEGURANÇA.
// Substituir por autenticação real antes de usar dados verdadeiros.
/* ==========================================================================
   AUTENTICAÇÃO SIMULADA
   O que trata: criar conta, confirmar código, escolher tipo, entrar, terminar sessão,
                 recuperar conta e alterar a palavra-passe.
   Onde é usado: páginas de login, registo, recuperação e Definições; guarda de sessão.
   O que se pode mudar: CODIGO (código de confirmação simulado, que se diz no chat);
                 ao ligar a autenticação real, substituir este ficheiro inteiro.
   Regras: o erro de entrada é sempre "Dados de acesso incorretos" e nunca revela se a
           conta existe; as contas suspensas recebem explicação e contacto de apoio.
           O envio de e-mail e SMS é simulado: nada sai do navegador.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var V = VO.validacao;
  var Z = VO.armazenamento;

  /* Código de confirmação simulado: o mesmo para todas as contas */
  var CODIGO = '482913';

  var CHAVE_REGISTO = 'registo';      /* conta a meio do registo, ainda sem sessão */
  var CHAVE_RECUPERACAO = 'recuperacao'; /* pedido de recuperação em curso */

  var TIPOS = ['profissional', 'recrutador'];

  /* E-mail em minúsculas e sem espaços */
  function normalizarEmail(v) { return (v || '').trim().toLowerCase(); }

  /* Conta que usa um e-mail ou um telefone */
  function procurar(metodo, valor) {
    return D.listar('utilizador').filter(function (u) {
      if (metodo === 'email') { return u.email && u.email.toLowerCase() === normalizarEmail(valor); }
      return u.telefone && u.telefone === V.telefoneLimpo(valor);
    })[0] || null;
  }

  /* Conta por e-mail ou telefone, conforme o formato do texto */
  function procurarPorContacto(valor) {
    var metodo = V.email(valor) ? 'email' : 'telefone';
    var c = procurar(metodo, valor);
    return c ? { conta: c, metodo: metodo } : null;
  }

  /* CRIAÇÃO DE CONTA: e-mail ou telefone + palavra-passe; fica "por_confirmar" */
  function criarConta(d) {
    var temEmail = !V.vazia(d.email);
    var temTelefone = !V.vazia(d.telefone);
    if (temEmail === temTelefone) { return { erro: 'Escolha um e-mail ou um telefone, não os dois.' }; }
    if (temEmail && !V.email(d.email)) { return { erro: 'Escreva um e-mail válido, como nome@email.com.', campo: 'email' }; }
    if (temTelefone && !V.telefone(d.telefone)) { return { erro: 'Escreva um telefone válido: 9 algarismos começados por 9.', campo: 'telefone' }; }
    if (!V.palavraPasse(d.palavra_passe)) { return { erro: 'A palavra-passe tem de ter pelo menos 8 caracteres.', campo: 'palavra_passe' }; }
    if (!d.termos) { return { erro: 'Aceite os termos e a política de privacidade para continuar.', campo: 'termos' }; }
    if (!d.maior18) { return { erro: 'Confirme que tem 18 anos ou mais para continuar.', campo: 'maior18' }; }

    /* Uma conta por contacto */
    var existe = temEmail ? procurar('email', d.email) : procurar('telefone', d.telefone);
    if (existe) {
      var qual = temEmail ? 'e-mail' : 'telefone';
      return { erro: 'Já existe uma conta com este ' + qual + '. Entre ou recupere a conta.', campo: qual };
    }

    var conta = D.criar('utilizador', {
      tipo: null, email: temEmail ? normalizarEmail(d.email) : null,
      telefone: temTelefone ? V.telefoneLimpo(d.telefone) : null,
      palavra_passe: d.palavra_passe, estado: 'por_confirmar', codigo: CODIGO,
      confirmado_em: null, preferencias: { tema: 'dispositivo', avisos: { plataforma: true, email: true, sms: true } },
      suspensao: null, eliminacao: null
    });
    Z.guardar(CHAVE_REGISTO, { utilizador_id: conta.id });
    return { conta: conta };
  }

  /* Conta que está a meio do registo */
  function pendente() {
    var p = Z.ler(CHAVE_REGISTO, null);
    if (!p) { return null; }
    var conta = D.obter('utilizador', p.utilizador_id);
    /* Em curso: até confirmar o código e, depois de confirmar, até escolher o tipo */
    var emCurso = !!conta && !conta.tipo && (conta.estado === 'por_confirmar' || conta.estado === 'ativa');
    if (!emCurso) { Z.remover(CHAVE_REGISTO); return null; }
    return conta;
  }

  /* CONFIRMAÇÃO: código de 6 algarismos */
  function confirmar(codigo) {
    var conta = pendente();
    if (!conta) { return { erro: 'Não há nenhuma conta a confirmar. Comece por criar a conta.' }; }
    if (!V.codigo(codigo)) { return { erro: 'Escreva os 6 algarismos do código.', campo: 'codigo' }; }
    if (codigo !== conta.codigo) { return { erro: 'Código incorreto. Confira e tente de novo.', campo: 'codigo' }; }
    D.atualizar('utilizador', conta.id, { estado: 'ativa', confirmado_em: new Date().toISOString() });
    return { conta: D.obter('utilizador', conta.id) };
  }

  /* Reenvio do código (simulado) */
  function reenviarCodigo() {
    var conta = pendente();
    if (!conta) { return false; }
    /* Envio simulado: nada sai do navegador; o código diz-se no chat */
    return true;
  }

  /* ESCOLHA DO TIPO: "Procuro trabalho" ou "Quero recrutar"; depois disto não muda */
  function escolherTipo(tipo) {
    var conta = pendente();
    if (!conta) { return { erro: 'A sua sessão de registo terminou. Entre na conta para continuar.' }; }
    if (TIPOS.indexOf(tipo) === -1) { return { erro: 'Escolha uma das duas opções.' }; }
    if (conta.tipo) { return { erro: 'O tipo de conta já foi escolhido e não pode ser alterado.' }; }

    D.atualizar('utilizador', conta.id, { tipo: tipo });
    if (tipo === 'profissional') {
      D.criar('perfil', {
        utilizador_id: conta.id, nome: '', nome_utilizador: '', data_nascimento: null, provincia: null, municipio: null,
        foto: null, area: null, profissao: null, habilidades: [], disponibilidade: null, biografia: '', cv: null,
        anos_experiencia: null, tem_formacao: null, vagas_de_interesse: [], empresas_seguidas: [],
        pronto: false, passo_atual: 1, passos_concluidos: [], perfil_completo_em: null, boas_vindas_vistas: 0
      });
    } else {
      D.criar('empresa', {
        recrutador_id: conta.id, nome: '', nif: '', area: null, localizacao: { provincia: null, municipio: null },
        logotipo: null, verificada: false, estado_verificacao: 'nao_enviada', verificada_em: null,
        nome_recrutador: '', contacto_recrutador: conta.email || conta.telefone, profissionais_procura: [], apresentacao: '',
        seguidores: [], pronto: false, passo_atual: 1, passos_concluidos: [], boas_vindas_vistas: 0
      });
    }
    Z.remover(CHAVE_REGISTO);
    return { conta: D.obter('utilizador', conta.id) };
  }

  /* ENTRADA: devolve o erro ou a conta; nunca diz se a conta existe */
  function entrar(d) {
    var conta = procurar(d.metodo, d.valor);
    if (!conta || conta.palavra_passe !== d.palavra_passe) { return { erro: 'dados' }; }
    if (conta.estado === 'por_confirmar') { return { erro: 'por_confirmar', conta: conta }; }
    if (conta.estado === 'suspensa') { return { erro: 'suspensa', conta: conta }; }
    if (conta.estado === 'eliminacao_agendada') { return { erro: 'eliminada', conta: conta }; }
    /* Conta confirmada que ainda não escolheu o tipo (fechou o separador a meio) */
    if (!conta.tipo) {
      Z.guardar(CHAVE_REGISTO, { utilizador_id: conta.id });
      return { erro: 'sem_tipo', conta: conta };
    }
    return { conta: conta };
  }

  /* RECUPERAÇÃO: pedido de código por e-mail ou telefone */
  function pedirRecuperacao(valor) {
    var achado = procurarPorContacto(valor);
    Z.guardar(CHAVE_RECUPERACAO, {
      utilizador_id: achado ? achado.conta.id : null, metodo: achado ? achado.metodo : null,
      codigo: achado ? achado.conta.codigo : null, contactou: achado ? achado.conta.email || achado.conta.telefone : null
    });
    return true;
  }

  /* A conta em processo de recuperação */
  function recuperacaoEmCurso() { return Z.ler(CHAVE_RECUPERACAO, null); }

  /* Confirmação do código de recuperação */
  function confirmarRecuperacao(codigo) {
    var r = Z.ler(CHAVE_RECUPERACAO, null);
    if (!r || !r.utilizador_id) { return { erro: 'Peça primeiro um novo código.' }; }
    if (codigo !== r.codigo) { return { erro: 'Código incorreto. Confira e tente de novo.', campo: 'codigo' }; }
    return { ok: true };
  }

  /* Nova palavra-passe depois do código */
  function novaPalavraPasse(nova) {
    var r = Z.ler(CHAVE_RECUPERACAO, null);
    if (!r || !r.utilizador_id) { return { erro: 'Peça primeiro um novo código.' }; }
    if (!V.palavraPasse(nova)) { return { erro: 'A palavra-passe tem de ter pelo menos 8 caracteres.', campo: 'palavra_passe' }; }
    D.atualizar('utilizador', r.utilizador_id, { palavra_passe: nova, codigo: CODIGO });
    Z.remover(CHAVE_RECUPERACAO);
    return { ok: true };
  }

  /* Pedido à equipa da VO de quem perdeu o telefone */
  function pedirPorTelefonePerdido(d) {
    return D.criar('pedido', {
      tipo: 'telefone_perdido', nome: d.nome, email: d.email, descricao: d.descricao || '',
      estado: 'pendente', criado_em: new Date().toISOString()
    });
  }

  /* Pedido de transferência do acesso quando o recrutador sai da empresa */
  function pedirTransferencia(empresa, d) {
    return D.criar('pedido', {
      tipo: 'transferencia', empresa_id: empresa.id, utilizador_id: empresa.recrutador_id,
      motivo: d.motivo, contacto_novo: d.contacto_novo || '', estado: 'pendente', criado_em: new Date().toISOString()
    });
  }

  /* Alteração da palavra-passe em Definições */
  function alterarPalavraPasse(conta, atual, nova) {
    if (conta.palavra_passe !== atual) { return { erro: 'A palavra-passe atual está incorreta.', campo: 'atual' }; }
    if (!V.palavraPasse(nova)) { return { erro: 'A nova palavra-passe tem de ter pelo menos 8 caracteres.', campo: 'nova' }; }
    D.atualizar('utilizador', conta.id, { palavra_passe: nova });
    return { ok: true };
  }

  /* Exportação */
  VO.autenticacao = {
    CODIGO: CODIGO, TIPOS: TIPOS,
    criarConta: criarConta, pendente: pendente, confirmar: confirmar, reenviarCodigo: reenviarCodigo,
    escolherTipo: escolherTipo, entrar: entrar,
    pedirRecuperacao: pedirRecuperacao, recuperacaoEmCurso: recuperacaoEmCurso,
    confirmarRecuperacao: confirmarRecuperacao, novaPalavraPasse: novaPalavraPasse,
    pedirPorTelefonePerdido: pedirPorTelefonePerdido, pedirTransferencia: pedirTransferencia,
    alterarPalavraPasse: alterarPalavraPasse,
    procurarPorContacto: procurarPorContacto
  };
})(window.VO = window.VO || {});
