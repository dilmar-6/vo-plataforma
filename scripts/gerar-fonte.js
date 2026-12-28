/* ==========================================================================
   GERADOR DA FONTE EMBUTIDA (ferramenta de trabalho, não faz parte do site)
   O que trata: lê vo/assets/fontes/space-grotesk-latin.woff2 e escreve
                 vo/css/base/fonte-embed.css, com a mesma fonte em base64 dentro do
                 @font-face.
   Onde é usado: node scripts/gerar-fonte.js (só quando se troca o ficheiro da fonte).
   Porquê: aberto com um duplo clique (file://), o navegador bloqueia ficheiros de
           fonte por motivos de segurança; embutida no CSS, a Space Grotesk aparece
           sempre, com ou sem servidor. Continua local: nada vem de fora.
   ========================================================================== */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const ORIGEM = path.join(RAIZ, 'vo', 'assets', 'fontes', 'space-grotesk-latin.woff2');
const SAIDA = path.join(RAIZ, 'vo', 'css', 'base', 'fonte-embed.css');

const base64 = fs.readFileSync(ORIGEM).toString('base64');

const cabecalho = `/* ==========================================================================
   FONTE EMBUTIDA (GERADA: não editar à mão)
   O que trata: a Space Grotesk local, em base64, para carregar mesmo sem servidor.
   Onde é usado: todas as páginas, antes dos outros estilos.
   O que se pode mudar: nada aqui; trocar o ficheiro em assets/fontes/ e correr
                 node scripts/gerar-fonte.js. Licença: assets/fontes/OFL-Space-Grotesk.txt.
   ========================================================================== */
`;

const regra = `@font-face {
  font-family: "Space Grotesk";
  src: url("data:font/woff2;base64,${base64}") format("woff2");
  font-weight: 300 700;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC,
    U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212,
    U+2215, U+FEFF, U+FFFD;
}
`;

fs.writeFileSync(SAIDA, cabecalho + regra);
console.log('Escrito ' + path.relative(RAIZ, SAIDA) + ' (' + Math.round(fs.statSync(SAIDA).size / 1024) + ' KB)');
