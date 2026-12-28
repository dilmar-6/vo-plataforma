/* ==========================================================================
   DADOS TEMPORÁRIOS: CANDIDATURAS
   O que trata: candidaturas dos profissionais de teste, uma por cada estado possível.
   Onde é usado: candidaturas do profissional; candidatos do recrutador; entrevistas.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados
                 (tabela candidatura).
   Campos: respostas (formulário enviado), cv_enviado (ficheiro enviado, nome + dados).
   Estados: enviada, em_analise, entrevista_proposta, contraproposta_enviada,
            entrevista_confirmada, aprovada, nao_selecionada, desistida, cancelada.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* O CV enviado guarda-se com a candidatura; só a empresa que o recebeu o vê */
  var CV = {
    nome: 'CV_Ana_Domingos.pdf', tipo: 'application/pdf',
    dados: 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiA+PiA+PiAvQ29udGVudHMgNSAwIFIgPj4KZW5kb2JqCjQgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhID4+CmVuZG9iago1IDAgb2JqCjw8IC9MZW5ndGggOTU4ID4+CnN0cmVhbQpCVAovRjEgMTYgVGYgMSAwIDAgMSA3MiA3NjAgVG0gKEFuYSBEb21pbmdvcykgVGoKL0YxIDEwIFRmIDEgMCAwIDEgNzIgNzM4IFRtIChUZWNuaWNhIGRlIFN1cG9ydGUgSW5mb3JtYXRpY28gLSBMdWFuZGEsIEFuZ29sYSkgVGoKL0YxIDEwIFRmIDEgMCAwIDEgNzIgNzE0IFRtIChFbWFpbDogYW5hLmRvbWluZ29zQGdtYWlsLmNvbSAgfCAgVGVsZWZvbmU6ICsyNDQgOTEyIDM0NSA2NzkpIFRqCi9GMSAxMiBUZiAxIDAgMCAxIDcyIDY4OCBUbSAoRXhwZXJpZW5jaWEgcHJvZmlzc2lvbmFsKSBUagovRjEgMTAgVGYgMSAwIDAgMSA3MiA2NzAgVG0gKFRlY25pY2EgZGUgU3Vwb3J0ZSBJbmZvcm1hdGljbywgTXVsdGlzZXJ2aWNvcyBMdWFuZGEgKDIwMjEgLSBhdHVhbCkpIFRqCi9GMSAxMCBUZiAxIDAgMCAxIDg4IDY1NiBUbSAoQXBvaW8gYSB1dGlsaXphZG9yZXMsIG1hbnV0ZW5jYW8gZGUgZXF1aXBhbWVudG9zIGUgcmVkZXMgc2ltcGxlcy4pIFRqCi9GMSAxMCBUZiAxIDAgMCAxIDcyIDY0MCBUbSAoRXN0YWdpYXJpYSBkZSBJbmZvcm1hdGljYSwgSW5zdGl0dXRvIFRlY25pY28gZGUgTHVhbmRhICgyMDIwIC0gMjAyMSkpIFRqCi9GMSAxMCBUZiAxIDAgMCAxIDg4IDYyNiBUbSAoSW5zdGFsYWNhbyBkZSBwcm9ncmFtYXMgZSBpbnZlbnRhcmlvIGRlIGVxdWlwYW1lbnRvLikgVGoKL0YxIDEyIFRmIDEgMCAwIDEgNzIgNjAwIFRtIChGb3JtYWNhbykgVGoKL0YxIDEwIFRmIDEgMCAwIDEgNzIgNTgyIFRtIChUZWNuaWNhIGRlIEluZm9ybWF0aWNhLCBJbnN0aXR1dG8gVGVjbmljbyBkZSBMdWFuZGEgKDIwMTkpKSBUagovRjEgMTIgVGYgMSAwIDAgMSA3MiA1NTYgVG0gKEhhYmlsaWRhZGVzKSBUagovRjEgMTAgVGYgMSAwIDAgMSA3MiA1MzggVG0gKFJlZGVzLCBXaW5kb3dzLCBBdGVuZGltZW50byBhbyBjbGllbnRlLCBNYW51dGVuY2FvIGRlIGNvbXB1dGFkb3JlcywgRXhjZWwpIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjQxIDAwMDAwIG4gCjAwMDAwMDAzMTEgMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgoxMzIwCiUlRU9GCg=='
  };

  /* Monta uma candidatura com o seu histórico */
  function candidatura(id, vaga, utilizador, estado, dias, extra) {
    var c = {
      id: id, vaga_id: vaga, utilizador_id: utilizador,
      respostas: { apresentacao: '', inicio: datas.diaEmDias(7) },
      cv_enviado: null, estado: estado, criada_em: datas.haDias(dias),
      vista_em: null, historico: [{ estado: 'enviada', em: datas.haDias(dias), por: 'profissional', texto: 'Candidatura enviada.' }]
    };
    if (extra) { Object.keys(extra).forEach(function (k) { c[k] = extra[k]; }); }
    return c;
  }

  /* Linhas do histórico, para não repetir texto */
  function h(estado, dias, por, texto) { return { estado: estado, em: datas.haDias(dias), por: por, texto: texto }; }

  /* Registo das candidaturas (tabela candidatura) */
  D.candidatura = [
    /* Ana Domingos (1) */
    candidatura(1, 1, 1, 'entrevista_proposta', 1, {
      respostas: { apresentacao: 'Trabalho há cinco anos com apoio a utilizadores e adoro explicar a informática de forma simples. Gostava de fazer parte da equipa da Kubico.', inicio: datas.diaEmDias(14) },
      cv_enviado: CV,
      historico: [h('enviada', 1, 'profissional', 'Candidatura enviada.'), h('em_analise', 1, 'recrutador', 'A empresa começou a analisar a candidatura.'), h('entrevista_proposta', 0, 'recrutador', 'A Kubico Tecnologia propôs uma entrevista.')],
      vista_em: datas.haDias(1)
    }),
    candidatura(2, 2, 1, 'em_analise', 10, {
      respostas: { apresentacao: 'Já fiz alguns sites em HTML, CSS e JavaScript e quero continuar a aprender.', inicio: datas.diaEmDias(21) },
      historico: [h('enviada', 10, 'profissional', 'Candidatura enviada.'), h('em_analise', 8, 'recrutador', 'A empresa começou a analisar a candidatura.')],
      vista_em: datas.haDias(8)
    }),
    candidatura(3, 3, 1, 'nao_selecionada', 24, {
      respostas: { apresentacao: 'Organizo bem ficheiros e atendimento telefónico.', inicio: datas.diaEmDias(10) },
      historico: [h('enviada', 24, 'profissional', 'Candidatura enviada.'), h('em_analise', 20, 'recrutador', 'A empresa começou a analisar a candidatura.'), h('nao_selecionada', 4, 'recrutador', 'A Kubico Tecnologia escolheu outro perfil para esta vaga. Agradecemos o seu interesse.')],
      vista_em: datas.haDias(4)
    }),
    candidatura(4, 7, 1, 'aprovada', 28, {
      respostas: { apresentacao: 'Tenho experiência com redes simples e cabeamento.', inicio: datas.diaEmDias(30) },
      historico: [h('enviada', 28, 'profissional', 'Candidatura enviada.'), h('em_analise', 26, 'recrutador', 'A empresa começou a analisar a candidatura.'), h('aprovada', 15, 'recrutador', 'Candidatura aprovada pela Kubico Tecnologia.')],
      vista_em: datas.haDias(15)
    }),
    /* Marta Chiwale (2) */
    candidatura(5, 4, 2, 'entrevista_confirmada', 4, {
      respostas: { apresentacao: 'Cozinho há dez anos e a minha especialidade é a cozinha regional angolana.', inicio: datas.diaEmDias(9) },
      historico: [h('enviada', 4, 'profissional', 'Candidatura enviada.'), h('em_analise', 3, 'recrutador', 'A empresa começou a analisar a candidatura.'), h('entrevista_proposta', 2, 'recrutador', 'A Sabores da Ilha propôs uma entrevista.'), h('entrevista_confirmada', 1, 'profissional', 'Entrevista aceite pela candidata.')],
      vista_em: datas.haDias(1)
    }),
    candidatura(6, 5, 2, 'cancelada', 5, {
      respostas: { apresentacao: 'Tenho experiência de sala em restaurante.', inicio: datas.diaEmDias(12) },
      historico: [h('enviada', 5, 'profissional', 'Candidatura enviada.'), h('cancelada', 1, 'empresa', 'A vaga foi cancelada pela empresa.')],
      vista_em: datas.haDias(1)
    }),
    /* Adão Kamulete (5) */
    candidatura(7, 1, 5, 'contraproposta_enviada', 2, {
      respostas: { apresentacao: 'Técnico de redes com experiência em cabeamento e suporte.', inicio: datas.diaEmDias(5) },
      historico: [h('enviada', 2, 'profissional', 'Candidatura enviada.'), h('entrevista_proposta', 1, 'recrutador', 'A Kubico Tecnologia propôs uma entrevista.'), h('contraproposta_enviada', 0, 'profissional', 'Contraproposta de data enviada pelo candidato.')],
      vista_em: datas.haDias(1)
    }),
    candidatura(8, 2, 5, 'desistida', 9, {
      respostas: { apresentacao: 'Programo nas horas livres e quero crescer na área.', inicio: datas.diaEmDias(20) },
      historico: [h('enviada', 9, 'profissional', 'Candidatura enviada.'), h('desistida', 2, 'profissional', 'O candidato desistiu da candidatura.')],
      vista_em: datas.haDias(2)
    }),
    /* Suraia Kiala (8) */
    candidatura(9, 6, 8, 'enviada', 0, {
      respostas: { apresentacao: 'Sou rececionista há dois anos e gosto de receber bem quem chega.', inicio: datas.diaEmDias(3) },
      historico: [h('enviada', 0, 'profissional', 'Candidatura enviada.')]
    })
  ];
})(window.VO = window.VO || {});
