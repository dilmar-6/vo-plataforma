/* ==========================================================================
   DADOS TEMPORÁRIOS: LOCALIDADES
   O que trata: províncias e municípios de Angola para "Província" e "Município".
   Onde é usado: passos 4 (profissional e recrutador), vagas (local), Definições.
   O que se pode mudar: retirar ao ligar a base de dados (tabela localidade).
   Fonte: Lei n.º 14/24, de 5 de setembro de 2024, em vigor desde 1 de janeiro de
          2025: 21 províncias, 326 municípios e 378 comunas (Diário da República,
          Série 171). Nomes conferidos com os mapas de 2025 do Consulado
          Geral de Angola e com a lista da Lei.
   ATENÇÃO: os mapas consultados não incluem Benguela, Bié, Huambo, Huíla e Namibe;
          os nomes dessas cinco províncias vêm da lista da Lei e o município
          "Chicala Choloanga" (Huambo) deve ser confirmado no Diário da República.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};

  /* Províncias com os seus municípios, por ordem alfabética */
  var provincias = [
    { id: 'cabinda', nome: 'Cabinda', municipios: ['Cabinda', 'Cacongo', 'Buco Zau', 'Belize', 'Miconje', 'Massabi', 'Necuto', 'Tando Zinze', 'Liambo', 'Ngoio'] },
    { id: 'zaire', nome: 'Zaire', municipios: ['Soyo', 'Mbanza Kongo', 'Nzeto', 'Tomboco', 'Cuimba', 'Nóqui', 'Luvo', 'Lufico', 'Quêlo', 'Serra de Canda', 'Quindeje'] },
    { id: 'uige', nome: 'Uíge', municipios: ['Dange Quitexe', 'Bungo', 'Ambuíla', 'Negage', 'Puri', 'Maquela do Zombo', 'Damba', 'Sanza Pombo', 'Bembe', 'Milunga', 'Songo', 'Quimbele', 'Cangola', 'Uíge', 'Mucaba', 'Nova Esperança', 'Sacandica', 'Nsosso', 'Lucunga', 'Quipedro', 'Massau', 'Vista Alegre', 'Alto Zaza'] },
    { id: 'bengo', nome: 'Bengo', municipios: ['Dande', 'Quibaxe', 'Muxaluando', 'Bula Atumba', 'Ambriz', 'Pango Aluquém', 'Barra do Dande', 'Piri', 'Quicunzo', 'Nambuangongo', 'Úcua', 'Panguila'] },
    { id: 'luanda', nome: 'Luanda', municipios: ['Ingombota', 'Cacuaco', 'Cazenga', 'Viana', 'Belas', 'Kilamba Kiaxi', 'Talatona', 'Mussulo', 'Sambizanga', 'Rangel', 'Maianga', 'Samba', 'Camama', 'Mulenvos', 'Kilamba', 'Hoji ya Henda'] },
    { id: 'icolo-e-bengo', nome: 'Ícolo e Bengo', municipios: ['Catete', 'Quiçama', 'Calumbo', 'Cabiri', 'Cabo Ledo', 'Bom Jesus', 'Sequele'] },
    { id: 'cuanza-norte', nome: 'Cuanza Norte', municipios: ['Cazengo', 'Golungo Alto', 'Cambambe', 'Samba Cajú', 'Ambaca', 'Lucala', 'Banga', 'Bolongongo', 'Quiculungo', 'Ngonguembo', 'Massangano', 'Cêrca', 'Tango', 'Terreiro', 'Aldeia Nova', 'Caculo Cabaça', 'Luinga'] },
    { id: 'cuanza-sul', nome: 'Cuanza Sul', municipios: ['Sumbe', 'Calulo', 'Gabela', 'Cassongue', 'Porto Amboím', 'Quibala', 'Seles', 'Waku Kungo', 'Mussende', 'Quilenda', 'Ebo', 'Conda', 'Quirimbo', 'Munenga', 'Quissongo', 'Gungo', 'Sanga', 'Gangula', 'Pambangala', 'Condé', 'Amboiva', 'Lonhe', 'Quenha', 'Boa Entrada'] },
    { id: 'malanje', nome: 'Malanje', municipios: ['Calandula', 'Malanje', 'Cacuso', 'Massango', 'Marimba', 'Quela', 'Quirima', 'Cangandala', 'Cahombo', 'Kunda dya Baze', 'Cambundi Catembo', 'Caculama', 'Kiwaba Nzoji', 'Luquembo', 'Cateco Cangola', 'Mbanji ya Ngola', 'Cuale', 'Pungu a Ndongo', 'Ngola Luiji', 'Quihuhu', 'Xandel', 'Cambo Suinginge', 'Milando', 'Quitapa', 'Capunda', 'Muquixe', 'Quêssua'] },
    { id: 'lunda-norte', nome: 'Lunda Norte', municipios: ['Cuilo', 'Dundo', 'Lubalo', 'Capenda Camulemba', 'Cuango', 'Lucapa', 'Cambulo', 'Xá Muteba', 'Caungula', 'Lóvua', 'Chitato', 'Xá Cassau', 'Camaxilo', 'Luangue', 'Luremo', 'Canzar', 'Cassanje Calucala', 'Mussungue', 'Cafunfo'] },
    { id: 'lunda-sul', nome: 'Lunda Sul', municipios: ['Saurimo', 'Muconda', 'Cacolo', 'Dala', 'Chiluage', 'Cassai-Sul', 'Xassengue', 'Alto Chicapa', 'Sombo', 'Muriege', 'Luma Cassai', 'Cazage', 'Muangueji', 'Cassengo'] },
    { id: 'moxico', nome: 'Moxico', municipios: ['Luena', 'Cangamba', 'Lumbala Nguimbo', 'Camanongue', 'Léua', 'Lutembo', 'Lucusse', 'Cangumbe', 'Chiúme', 'Alto Cuito', 'Ninda', 'Lutuai'] },
    { id: 'moxico-leste', nome: 'Moxico Leste', municipios: ['Cazombo', 'Luacano', 'Cameia', 'Luau', 'Nana Candundo', 'Macondo', 'Caianda', 'Lóvua do Zambeze', 'Lago Dilolo'] },
    { id: 'bie', nome: 'Bié', municipios: ['Andulo', 'Chitembo', 'Cuito', 'Camacupa', 'Chinguar', 'Catabola', 'Cunhinga', 'Cuemba', 'Nharêa', 'Luando', 'Ringoma', 'Mumbué', 'Calucinga', 'Chicala', 'Chipeta', 'Umpulo', 'Lúbia', 'Cambândua', 'Belo Horizonte'] },
    { id: 'huambo', nome: 'Huambo', municipios: ['Bailundo', 'Huambo', 'Londuimbali', 'Caála', 'Cachiungo', 'Mungo', 'Longonjo', 'Ucuma', 'Ecunha', 'Chinjenje', 'Bimbe', 'Sambo', 'Galanga', 'Alto Hama', 'Chilata', 'Cuima', 'Chicala Choloanga'] },
    { id: 'benguela', nome: 'Benguela', municipios: ['Benguela', 'Ganda', 'Lobito', 'Catumbela', 'Bocoio', 'Balombo', 'Cubal', 'Baía Farta', 'Caimbambo', 'Chongorói', 'Egito Praia', 'Chindumbo', 'Dombe Grande', 'Capupa', 'Biópio', 'Chila', 'Chicuma', 'Babaera', 'Iambala', 'Catengue', 'Bolonguera', 'Canhamela', 'Navegantes'] },
    { id: 'namibe', nome: 'Namibe', municipios: ['Moçâmedes', 'Tômbwa', 'Bibala', 'Virei', 'Camucuio', 'Lucira', 'Iona', 'Sacomar', 'Cacimbas'] },
    { id: 'huila', nome: 'Huíla', municipios: ['Caconda', 'Gambos', 'Humpata', 'Lubango', 'Cuvango', 'Quipungo', 'Chibia', 'Quilengues', 'Caluquembe', 'Matala', 'Jamba Mineira', 'Chipindo', 'Chicomba', 'Cacula', 'Dongo', 'Hoque', 'Capelongo', 'Chituto', 'Capunda Cavilongo', 'Viti Vivali', 'Galangue', 'Palanca', 'Chicungo'] },
    { id: 'cunene', nome: 'Cunene', municipios: ['Ombadja', 'Cuanhama', 'Curoca', 'Cahama', 'Cuvelai', 'Namacunde', 'Chiéde', 'Nehone', 'Humbe', 'Mupa', 'Naulila', 'Chitado', 'Cafima', 'Chissuata'] },
    { id: 'cubango', nome: 'Cubango', municipios: ['Menongue', 'Cuchi', 'Calai', 'Nancova', 'Cuangar', 'Savate', 'Caiundo', 'Longa', 'Cutato', 'Chinguanja', 'Mavengue'] },
    { id: 'cuando', nome: 'Cuando', municipios: ['Cuito Cuanavale', 'Dirico', 'Mavinga', 'Rivungo', 'Xipundo', 'Dima', 'Luiana', 'Mucusso', 'Luengue'] }
  ];

  /* Nomes das províncias, por ordem alfabética */
  function nomesDeProvincias() { return provincias.map(function (p) { return p.nome; }); }

  /* Municípios de uma província; [] se a província não existir */
  function municipiosDe(nome) {
    var p = provincias.filter(function (x) { return x.nome === nome; })[0];
    return p ? p.municipios.slice() : [];
  }

  /* Exportação */
  D.localidades = { provincias: provincias, nomesDeProvincias: nomesDeProvincias, municipiosDe: municipiosDe };
})(window.VO = window.VO || {});
