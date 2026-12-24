/**
 * Cria demo/index.html com uma agenda inventada.
 * Usa o mesmo Codigo.gs da página de verdade, só troca o Google Agenda por dados falsos.
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..', 'apps-script');
const dia = n => new Date(Date.now() - 3 * 36e5 + n * 864e5).toISOString().slice(0, 10);

// Compromissos inventados: três por dia, em horas que variam, e um dia cheio
const ocupados = [];
for (let n = 0; n < 14; n++) {
  const horas = n === 8 || n === 9 ? [[9, 18]] : [0, 1, 2].map(i => 10 + (n * 3 + i * 3) % 8).map(h => [h, h + 1]);
  horas.forEach(([a, b]) => ocupados.push({
    start: `${dia(n)}T${String(a).padStart(2, '0')}:00:00-03:00`, end: `${dia(n)}T${b}:00:00-03:00`,
  }));
}

let modelo;
const pagina = { setTitle: () => pagina, addMetaTag: () => pagina };
const google = {
  console,
  CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
  Calendar: { Freebusy: { query: q => ({ calendars: { [q.items[0].id]: { busy: ocupados } } }) } },
  HtmlService: { createTemplateFromFile: () => (modelo = { evaluate: () => pagina }) },
};
vm.createContext(google);
vm.runInContext(fs.readFileSync(path.join(raiz, 'Codigo.gs'), 'utf8'), google);
google.doGet();
google.testar();

const html = fs.readFileSync(path.join(raiz, 'Pagina.html'), 'utf8')
  .replace('<?!= dados ?>', () => modelo.dados)
  .replace('<!--AVISO-->', '<p class="aviso">Demonstração com horários inventados.</p>');
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('Pronto: abra demo/index.html no navegador.');
