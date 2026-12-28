/* ==========================================================================
   TESTE DA CAMADA DE REGRAS (ferramenta de trabalho, fora do site)
   O que trata: carrega os serviços em Node e percorre os fluxos principais sem navegador.
   Onde é usado: node scripts/testar-regras.js (depois de mudar serviços ou dados).
   O que se pode mudar: os cenários em baixo.
   ========================================================================== */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RAIZ = path.resolve(__dirname, '..', 'vo');

/* Armazenamento em memória e objeto window mínimos */
const memoria = {};
const sandbox = {
  console,
  window: { VO: {}, location: { protocol: 'http:', search: '', pathname: '/paginas/login/index.html' } },
  localStorage: {
    getItem: (k) => (k in memoria ? memoria[k] : null),
    setItem: (k, v) => { memoria[k] = String(v); },
    removeItem: (k) => { delete memoria[k]; },
    key: (i) => Object.keys(memoria)[i]
  },
  document: { documentElement: { getAttribute: () => 'publico' }, addEventListener () {}, querySelectorAll: () => [] },
  Date, JSON, Math, Number, String, Object, Array, RegExp, isNaN, parseInt
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
['js/dados-temporarios/datas.js', 'js/dados-temporarios/localidades.js', 'js/dados-temporarios/catalogo.js', 'js/dados-temporarios/utilizadores.js',
  'js/dados-temporarios/perfis.js', 'js/dados-temporarios/empresas.js', 'js/dados-temporarios/vagas.js', 'js/dados-temporarios/candidaturas.js',
  'js/dados-temporarios/entrevistas.js', 'js/dados-temporarios/notificacoes.js', 'js/dados-temporarios/denuncias-pedidos.js',
  'js/servicos/armazenamento.js', 'js/servicos/dados.js', 'js/servicos/validacao.js', 'js/servicos/autenticacao-simulada.js',
  'js/servicos/sessao.js', 'js/servicos/permissoes.js', 'js/servicos/formato.js', 'js/servicos/estados.js', 'js/servicos/perfis.js',
  'js/servicos/vagas.js', 'js/servicos/candidaturas.js', 'js/servicos/entrevistas.js', 'js/servicos/empresas.js', 'js/servicos/avisos.js',
  'js/servicos/denuncias.js', 'js/servicos/admin.js', 'js/servicos/conta.js'
].forEach((f) => vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), sandbox, { filename: f }));

const VO = sandbox.window.VO;
const falhas = [];
const ok = (nome, condicao, detalhe) => { if (!condicao) { falhas.push(nome + (detalhe ? ' → ' + detalhe : '')); } };

/* --- Semear dados --- */
ok('semeou ao carregar', VO.dados.listar('utilizador').length === 18);
ok('18 utilizadores', VO.dados.listar('utilizador').length === 18);

/* --- Login com cada conta de demonstração --- */
const credenciais = [
  ['email', 'ana.domingos@gmail.com'], ['telefone', '923456789'], ['email', 'novo.profissional@gmail.com'], ['telefone', '934567891'],
  ['email', 'recrutador@kubico.ao'], ['telefone', '923556677'], ['email', 'rh@massangue.ao'], ['telefone', '923667788'],
  ['email', 'admin@vo.ao'], ['telefone', '923778899']
];
credenciais.forEach(([metodo, valor]) => {
  const r = VO.autenticacao.entrar({ metodo, valor, palavra_passe: 'BoasVindas26' });
  ok('login ' + valor, r.conta && !r.erro, JSON.stringify(r).slice(0, 80));
  if (r.conta) {
    VO.sessao.iniciar(r.conta.id);
    const s = VO.sessao.atual();
    const inicio = VO.sessao.inicioDe(s);
    const esperado = s.tipo === 'admin' ? 'admin' : s.tipo + '/inicio';
    ok('início de ' + valor, inicio === esperado, inicio);
    VO.sessao.terminar();
  }
});
/* Por confirmar, suspensa, palavra-passe errada, conta inexistente */
ok('por confirmar', VO.autenticacao.entrar({ metodo: 'email', valor: 'helena.cassoma@gmail.com', palavra_passe: 'BoasVindas26' }).erro === 'por_confirmar');
ok('suspensa', VO.autenticacao.entrar({ metodo: 'telefone', valor: '923445566', palavra_passe: 'BoasVindas26' }).erro === 'suspensa');
ok('palavra-passe errada', VO.autenticacao.entrar({ metodo: 'email', valor: 'ana.domingos@gmail.com', palavra_passe: 'x' }).erro === 'dados');
ok('conta inexistente', VO.autenticacao.entrar({ metodo: 'email', valor: 'nao@existe.pt', palavra_passe: 'BoasVindas26' }).erro === 'dados');

/* --- Registo completo: criar, confirmar, escolher tipo, entrar --- */
const reg = VO.autenticacao.criarConta({ email: 'teste.novo@mail.com', palavra_passe: 'Palavra123', termos: true, maior18: true });
ok('criar conta', reg.conta, reg.erro);
ok('código errado recusado', !!VO.autenticacao.confirmar('000000').erro);
ok('código certo', VO.autenticacao.confirmar('482913').conta);
ok('tipo inválido', !!VO.autenticacao.escolherTipo('admin').erro);
ok('escolher profissional', VO.autenticacao.escolherTipo('profissional').conta.tipo === 'profissional');
ok('tipo não muda', !!VO.autenticacao.escolherTipo('recrutador').erro);
const novo = VO.autenticacao.entrar({ metodo: 'email', valor: 'teste.novo@mail.com', palavra_passe: 'Palavra123' }).conta;
VO.sessao.iniciar(novo.id);
let s = VO.sessao.atual();
ok('perfil incompleto → passo 1', VO.sessao.inicioDe(s) === 'profissional/passos/1', VO.sessao.inicioDe(s));
const perfilNovo = VO.perfis.porUtilizador(novo.id);
ok('percentagem 0', VO.perfis.percentagem(perfilNovo) === 0);
ok('perfil não está pronto', !VO.sessao.estadoPerfil(novo).pronto);

/* --- Perfil existente: percentagem e próximo passo --- */
VO.sessao.terminar(); VO.sessao.iniciar(1); s = VO.sessao.atual();
const ana = VO.perfis.porUtilizador(1);
ok('Ana pronta', VO.sessao.estadoPerfil(VO.dados.obter('utilizador', 1)).pronto);
ok('percentagem Ana > 65', VO.perfis.percentagem(ana) > 65, VO.perfis.percentagem(ana));
const prox = VO.perfis.proximoPasso(ana);
ok('próximo passo de Ana', prox && prox.id === 'foto', JSON.stringify(prox));
ok('perfil público sem telefone', VO.perfis.publicoDe(1) && VO.perfis.publicoDe(1).telefone === undefined);

/* --- Vagas --- */
const abertas = VO.vagas.abertas();
ok('4 vagas abertas', abertas.length === 4, abertas.length);
const sug = VO.vagas.sugeridas(ana, 6);
ok('sugestões de acordo', sug.deAcordo && sug.vagas.length > 0);
ok('vaga 1 requisitos editáveis', VO.permissoes.podeEditarRequisitos(VO.dados.obter('vaga', 1)) === true);
ok('vaga 2 requisitos bloqueados', VO.permissoes.podeEditarRequisitos(VO.dados.obter('vaga', 2)) === false);
ok('recrutador por verificar não publica', VO.permissoes.podePublicar(VO.dados.obter('empresa', 3)) === false);
ok('salário vazio = A combinar', VO.formato.dinheiro(null) === 'A combinar' && VO.formato.dinheiro(250000) === '250 000 Kz');

/* --- Candidatura do profissional novo à vaga 2 e entrevista à volta --- */
VO.sessao.terminar(); VO.sessao.iniciar(novo.id); s = VO.sessao.atual(); /* o novo é quem se candidata */
const cand = VO.candidaturas.candidatar(s, VO.dados.obter('vaga', 2), { apresentacao: 'Quero crescer.', inicio: VO.formato.dataCurta(new Date().toISOString()).split('/').reverse().join('-') });
ok('candidatar', cand.candidatura && cand.candidatura.candidatura.estado === 'enviada', cand.erro);
const volta = VO.candidaturas.candidatar(s, VO.dados.obter('vaga', 2), {});
ok('não duplica candidatura', (!!volta.erro && !!volta.candidatura), JSON.stringify(volta).slice(0,80));
const cid = cand.candidatura.candidatura.id;
VO.sessao.terminar(); VO.sessao.iniciar(13);
const kubico = VO.empresas.porRecrutador(13);
ok('empresa do recrutador 13', kubico && kubico.nome.indexOf('Kubico') !== -1);
const antes = VO.avisos.naoLidas(13);
VO.candidaturas.marcarEmAnalise(cid);
ok('avisou o novo profissional', VO.avisos.naoLidas(novo.id) > 0);
const ent = VO.entrevistas.marcar(cid, { data: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10), hora: '10:00', modalidade: 'online', morada_ou_ligacao: 'https://reuniao.vo.ao/sala/x' });
ok('marcar entrevista', ent.entrevista && ent.entrevista.estado === 'proposta', ent.erro);
ok('candidatura proposta', VO.dados.obter('candidatura', cid).estado === 'entrevista_proposta');
ok('recrutador avisado da candidatura', antes >= 3);
VO.sessao.terminar(); VO.sessao.iniciar(novo.id);
const e2 = VO.entrevistas.obter(ent.entrevista.id);
const cp = VO.entrevistas.contrapropor(e2, { data: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10), hora: '15:00', mensagem: 'Só à tarde.', modalidade: 'online', morada_ou_ligacao: 'https://reuniao.vo.ao/sala/x' });
ok('contraproposta', cp.entrevista && cp.entrevista.estado === 'contraproposta', cp.erro);
ok('candidatura contraproposta', VO.dados.obter('candidatura', cid).estado === 'contraproposta_enviada');
VO.sessao.terminar(); VO.sessao.iniciar(13);
const ace = VO.entrevistas.aceitarContraproposta(cp.entrevista);
ok('contraproposta aceite', ace.entrevista.estado === 'contraproposta_aceite');
ok('entrevista confirmada', VO.dados.obter('candidatura', cid).estado === 'entrevista_confirmada');
ok('confirmar profissional', VO.candidaturas.mudarEstado(cid, 'aprovada', { por: 'recrutador' }).candidatura.candidatura.estado === 'aprovada');
ok('aviso de aprovação', VO.avisos.listar(novo.id).some((n) => n.tipo === 'aprovada'));
ok('desistir após aprovar é possível', VO.candidaturas.mudarEstado(cid, 'desistida', { por: 'profissional' }).candidatura.candidatura.estado === 'desistida');

/* --- Recrutador por verificar: cria vaga → rascunho; publicar recusado --- */
VO.sessao.terminar(); VO.sessao.iniciar(15);
const massangue = VO.empresas.porRecrutador(15);
const novaVaga = VO.vagas.criar(massangue, { titulo: 'Carpinteiro', descricao: 'Trabalho de madeira.', requisitos: ['Experiência'], numero_vagas: 2, local: { provincia: 'Huambo', municipio: 'Caála' }, regime: 'presencial', contrato: 'termo_certo', salario: '', prazo: '' });
ok('vaga fica preparada (rascunho)', novaVaga.vaga && novaVaga.vaga.estado === 'rascunho', novaVaga.erro);
ok('publicar sem verificação recusado', !!VO.vagas.publicar(novaVaga.vaga.id).erro);

/* --- Requisitos bloqueados passadas 48h --- */
ok('requisitos bloqueados na vaga 2', !!VO.vagas.atualizar(2, Object.assign({}, VO.dados.obter('vaga', 2), { requisitos: ['Outro'] })).erro);
ok('descrição editável na vaga 2', !!VO.vagas.atualizar(2, Object.assign({}, VO.dados.obter('vaga', 2), { descricao: 'Nova descrição' })).vaga);

/* --- Admin --- */
VO.sessao.terminar(); VO.sessao.iniciar(17);
ok('admin entra', VO.sessao.atual().tipo === 'admin');
ok('estatísticas', VO.admin.estatisticas().utilizadores === 19, JSON.stringify(VO.admin.estatisticas()));
ok('verificar empresa', VO.admin.verificarEmpresa(3, true, '').ok);
ok('depois de verificada pode publicar', VO.permissoes.podePublicar(VO.dados.obter('empresa', 3)) === true);
ok('publicar vaga preparada', VO.vagas.publicar(novaVaga.vaga.id).vaga.estado === 'aberta');
ok('bloquear sem motivo recusado', !!VO.admin.bloquear(6, '').erro);
ok('bloquear', VO.admin.bloquear(6, 'Perfil falso').ok);
ok('conta suspensa ao entrar', VO.autenticacao.entrar({ metodo: 'telefone', valor: '923112233', palavra_passe: 'BoasVindas26' }).erro === 'suspensa');
ok('desbloquear', VO.admin.desbloquear(6, 'Confirmado').ok);
ok('registos escritos', VO.admin.registos().length >= 3);
ok('moderar vaga', VO.admin.moderarVaga(1, 'retirar', 'Pedido de pagamento').ok);
ok('vaga retirada', VO.dados.obter('vaga', 1).estado === 'cancelada');

/* --- Denúncias --- */
const den = VO.denuncias.denunciar({ tipo: 'vaga', id: 4, motivo: 'pedido_pagamento', descricao: 'Pediu 5 000 Kz.', utilizador_id: 17 });
ok('denúncia registada', den.estado === 'pendente');
ok('resolver sem nota recusado', !!VO.denuncias.resolver(den.id, 'atendida', '').erro);
ok('resolver denúncia', VO.denuncias.resolver(den.id, 'atendida', 'Empresa contactada.').denuncia.estado === 'atendida');

/* --- Eliminar conta: desativa já, apaga a 30 dias --- */
VO.sessao.terminar(); VO.sessao.iniciar(2);
const cons = VO.conta.consequencias(VO.sessao.atual());
ok('consequências explicadas', cons.length >= 2, JSON.stringify(cons));
const elim = VO.conta.eliminarConta(VO.sessao.atual(), 'Teste');
ok('conta desativada já', VO.dados.obter('utilizador', 2).estado === 'eliminacao_agendada' && VO.sessao.atual() === null);
ok('entrada recusada após eliminar', VO.autenticacao.entrar({ metodo: 'telefone', valor: '923456789', palavra_passe: 'BoasVindas26' }).erro === 'eliminada');
VO.dados.atualizar('utilizador', 2, { eliminacao: { pedida_em: new Date().toISOString(), agendada_para: new Date(Date.now() - 1000).toISOString() } });
VO.conta.processarEliminacoes();
ok('apagada passados 30 dias', VO.dados.obter('utilizador', 2) === null);

/* --- Resultado --- */
if (falhas.length) { console.log('FALHAS (' + falhas.length + '):'); falhas.forEach((f) => console.log(' ✗ ' + f)); process.exit(1); }
console.log('Regras: todos os cenários passaram.');
