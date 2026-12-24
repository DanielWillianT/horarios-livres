/**
 * Vitrine de horários livres.
 * Lê a agenda e mostra só se cada horário está livre ou ocupado. Nome e detalhe
 * dos compromissos nunca vão para a página.
 */
const CONFIG = {
  // O que aparece na página
  nome: 'Bia Rocha',
  profissao: 'Body piercer',
  frase: 'Piercing com hora marcada, no centro da cidade.',
  endereco: 'Rua Exemplo, 100, Centro',   // deixe '' para esconder o mapa
  whatsapp: '5500000000000',              // 55 + DDD + número, só dígitos

  // Agenda: o e-mail da conta que publica, ou de quem compartilhou a agenda com ela
  agendas: ['seu-email@gmail.com'],

  // Horário de trabalho. 0 = domingo ... 6 = sábado. Dia que não está aqui não abre.
  // Para fechar no almoço: ['09:00-12:00', '14:00-18:00']
  expediente: {
    1: ['10:00-18:00'],
    2: ['10:00-18:00'],
    3: ['10:00-18:00'],
    4: ['10:00-18:00'],
    5: ['10:00-18:00'],
    6: ['09:00-16:00'],
  },
  duracao_min: 60,        // tempo de cada atendimento
  antecedencia_h: 2,      // não oferece horário em cima da hora
  dias: 14,               // quantos dias mostrar
  fechado: ['2026-12-25', '2027-01-01'],   // feriados e folgas
};
const FUSO = '-03:00';    // horário de Brasília

/** Execute uma vez para autorizar e conferir. O resultado sai no registro de execução. */
function testar() {
  const de = new Date();
  // Dá erro aqui se faltar acesso à agenda
  const dias = calcular_(Date.now(), ocupado_(de, new Date(de.getTime() + CONFIG.dias * 864e5)));
  console.log('Tudo certo. Horários livres: ' + dias.reduce((n, d) => n + d.horas.length, 0));
}

function horariosLivres() {
  const cache = CacheService.getScriptCache();
  const pronto = cache.get('horarios');
  if (pronto) return JSON.parse(pronto);

  const agora = Date.now();
  const hoje = dia_(agora);
  const de = new Date(hoje + 'T00:00:00' + FUSO);
  const ate = new Date(de.getTime() + CONFIG.dias * 864e5);
  const ocupado = ocupado_(de, ate);
  const livres = calcular_(agora, ocupado);
  cache.put('horarios', JSON.stringify(livres), 60);
  return livres;
}

/**
 * Períodos ocupados. Só pede livre ou ocupado: título, cliente e detalhes nem chegam aqui.
 * Evento de dia inteiro só conta se estiver marcado como "Ocupado" no Google Agenda.
 */
function ocupado_(de, ate) {
  const resp = Calendar.Freebusy.query({
    timeMin: de.toISOString(), timeMax: ate.toISOString(), items: CONFIG.agendas.map(id => ({ id: id })),
  });
  return CONFIG.agendas.flatMap(id => {
    const c = resp.calendars[id];
    // Sem acesso, é melhor não mostrar nada do que mostrar tudo livre
    if (!c || (c.errors && c.errors.length)) throw new Error('Sem acesso à agenda ' + id);
    return (c.busy || []).map(p => [new Date(p.start).getTime(), new Date(p.end).getTime()]);
  });
}

function calcular_(agora, ocupado) {
  const passo = CONFIG.duracao_min * 60000, minimo = agora + CONFIG.antecedencia_h * 36e5;
  const inicio = new Date(dia_(agora) + 'T12:00:00' + FUSO).getTime();
  const dias = [];
  for (let n = 0; n < CONFIG.dias; n++) {
    const dia = dia_(inicio + n * 864e5);
    const blocos = CONFIG.expediente[new Date(dia + 'T12:00:00Z').getUTCDay()];
    if (!blocos || CONFIG.fechado.includes(dia)) continue;
    const horas = [], ocupadas = [];
    blocos.forEach(b => {
      const [a, z] = b.split('-').map(h => new Date(dia + 'T' + h + ':00' + FUSO).getTime());
      for (let t = a; t + passo <= z; t += passo) {
        if (t < minimo) continue;
        (ocupado.some(([i, f]) => i < t + passo && f > t) ? ocupadas : horas).push(t);
      }
    });
    dias.push({ dia: dia, horas: horas, ocupadas: ocupadas });
  }
  return dias;
}

/** Data local, no formato 2026-12-31. */
function dia_(ms) { return new Date(ms - 3 * 36e5).toISOString().slice(0, 10); }

/**
 * .../exec           a página
 * .../exec?dados=1   só os horários, para uma página hospedada em outro lugar
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.dados) {
    return ContentService.createTextOutput(JSON.stringify(horariosLivres())).setMimeType(ContentService.MimeType.JSON);
  }
  const t = HtmlService.createTemplateFromFile('Pagina');
  let dias = [];
  try { dias = horariosLivres(); } catch (e) { console.error(String(e)); }   // a página manda chamar no WhatsApp
  t.dados = JSON.stringify({
    nome: CONFIG.nome, profissao: CONFIG.profissao, frase: CONFIG.frase, endereco: CONFIG.endereco,
    whatsapp: CONFIG.whatsapp, dias: dias,
  }).replace(/</g, '\\u003c');
  return t.evaluate().setTitle(CONFIG.nome + ', horários livres')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
