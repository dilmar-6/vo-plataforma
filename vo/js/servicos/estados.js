/* ==========================================================================
   SERVIÇO DE ESTADOS
   O que trata: o nome e o tom de cada estado de candidatura, entrevista, vaga e
                 verificação, e a etiqueta que o representa.
   Onde é usado: candidaturas, candidatos, entrevistas, vagas e admin.
   O que se pode mudar: os textos e os tons em baixo.
   Tons: neutro, selecionada (violeta), sucesso (lima), aviso (âmbar), erro (vermelho).
   ========================================================================== */
(function (VO) {
  'use strict';

  var F = VO.formato;

  /* Estado de candidatura → texto e tom */
  var CANDIDATURA = {
    enviada: { texto: 'Enviada', tom: 'neutro' },
    em_analise: { texto: 'Em análise', tom: 'selecionada' },
    entrevista_proposta: { texto: 'Entrevista proposta', tom: 'aviso' },
    contraproposta_enviada: { texto: 'Contraproposta enviada', tom: 'aviso' },
    entrevista_confirmada: { texto: 'Entrevista confirmada', tom: 'sucesso' },
    aprovada: { texto: 'Aprovada', tom: 'sucesso' },
    nao_selecionada: { texto: 'Não selecionada', tom: 'erro' },
    desistida: { texto: 'Desistida', tom: 'neutro' },
    cancelada: { texto: 'Cancelada', tom: 'neutro' }
  };

  /* Estado de entrevista → texto e tom */
  var ENTREVISTA = {
    proposta: { texto: 'À espera de resposta', tom: 'aviso' },
    aceite: { texto: 'Aceite', tom: 'sucesso' },
    recusada: { texto: 'Recusada', tom: 'erro' },
    contraproposta: { texto: 'Contraproposta recebida', tom: 'aviso' },
    contraproposta_aceite: { texto: 'Contraproposta aceite', tom: 'sucesso' },
    outra_data: { texto: 'Nova data proposta', tom: 'aviso' },
    cancelada: { texto: 'Cancelada', tom: 'neutro' }
  };

  /* Estado da vaga → texto e tom */
  var VAGA = {
    aberta: { texto: 'Aberta', tom: 'sucesso' },
    rascunho: { texto: 'Preparada, por publicar', tom: 'neutro' },
    fechada: { texto: 'Fechada', tom: 'neutro' },
    cancelada: { texto: 'Cancelada', tom: 'neutro' }
  };

  /* Estado da verificação da empresa → texto e tom */
  var VERIFICACAO = {
    verificada: { texto: 'Empresa verificada', tom: 'sucesso' },
    em_verificacao: { texto: 'Verificação em curso', tom: 'aviso' },
    recusada: { texto: 'Verificação recusada', tom: 'erro' },
    nao_enviada: { texto: 'Ainda não enviada', tom: 'neutro' }
  };

  /* Listas por nome */
  var LISTAS = { candidatura: CANDIDATURA, entrevista: ENTREVISTA, vaga: VAGA, verificacao: VERIFICACAO };

  /* Classe do tom */
  function classeDoTom(tom) {
    return tom === 'neutro' ? '' : ' vo-etiqueta--' + tom;
  }

  /* Marca HTML da etiqueta de um estado; com ponto no tom neutro */
  function etiqueta(lista, valor, extra) {
    var e = (LISTAS[lista] || {})[valor] || { texto: valor, tom: 'neutro' };
    var ponto = tomPonto(e);
    var texto = F.escapar(e.texto) + (extra ? ' ' + F.escapar(extra) : '');
    return '<span class="vo-etiqueta' + classeDoTom(e.tom) + '">' + ponto + texto + '</span>';
  }
  function tomPonto(e) { return e.tom === 'neutro' ? '<span class="vo-etiqueta__ponto" aria-hidden="true"></span>' : ''; }

  /* Texto de um estado */
  function texto(lista, valor) { return ((LISTAS[lista] || {})[valor] || {}).texto || valor; }

  /* Exportação */
  VO.estados = { CANDIDATURA: CANDIDATURA, ENTREVISTA: ENTREVISTA, VAGA: VAGA, VERIFICACAO: VERIFICACAO, etiqueta: etiqueta, texto: texto };
})(window.VO = window.VO || {});
