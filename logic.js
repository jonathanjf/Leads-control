// Regras puras, separadas da tela para dar para testar com `node test.js`.

// Só dígitos, sem o 55 do país.
function phoneKey(value) {
  const d = String(value || '').replace(/\D/g, '');
  return d.length >= 12 && d.startsWith('55') ? d.slice(2) : d;
}

function waLink(value) {
  const d = phoneKey(value);
  return d.length === 10 || d.length === 11 ? 'https://wa.me/55' + d : null;
}

const onlyDigits = v => String(v ?? '').replace(/\D/g, '');

// (67) 3333-4444 ou (67) 99999-1234. Números 0800 e de fora do Brasil ficam como foram digitados.
function maskPhone(value) {
  const v = String(value ?? '');
  if (/^\s*(0|\+(?!\s*55))/.test(v)) return v;
  const d = phoneKey(v).slice(0, 11);
  if (d.length <= 2) return d && '(' + d;
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, cut)}` + (d.length > cut ? '-' + d.slice(cut) : '');
}

// Digita-se da direita para a esquerda, como em app de banco: 150000 vira R$ 1.500,00.
function maskMoney(value) {
  const d = onlyDigits(value).slice(0, 12);
  return d && (Number(d) / 100).toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
}
const parseMoney = value => onlyDigits(value) ? Number(onlyDigits(value)) / 100 : null;

const maskInt = value => {
  const d = onlyDigits(value).slice(0, 9);
  return d && Number(d).toLocaleString('pt-BR');
};

// Nota do Maps: 46 vira 4,6.
const maskRating = value => onlyDigits(value).slice(0, 2).replace(/^(\d)(\d)$/, '$1,$2');

const maskDate = value => onlyDigits(value).slice(0, 8)
  .replace(/^(\d{2})(\d)/, '$1/$2')
  .replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');

// DD/MM/AAAA -> AAAA-MM-DD, ou null se a data não existir.
function parseDate(value) {
  const m = /^(\d{2})\/(\d{2})\/((?:19|20)\d{2})$/.exec(value || '');
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(iso + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().startsWith(iso) ? iso : null;
}
const toBrDate = iso => iso ? iso.split('-').reverse().join('/') : '';

// Aceita @perfil, perfil ou o link completo.
function maskInstagram(value) {
  const user = String(value ?? '').trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/[/?].*$/, '')
    .replace(/^@+/, '');
  return user && '@' + user;
}

// Aceita "site.com.br" e recusa javascript:, data: etc.
function safeUrl(value) {
  const v = String(value || '').trim();
  if (!v) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

function findDuplicate(lead, leads) {
  const keys = l => [phoneKey(l.telefone), phoneKey(l.whatsapp)].filter(k => k.length >= 8);
  const mine = keys(lead);
  return leads.find(l => l.id !== lead.id && keys(l).some(k => mine.includes(k))) || null;
}

// today e proximo_retorno no formato AAAA-MM-DD.
function isDue(lead, today) {
  return !!lead.proximo_retorno && lead.proximo_retorno <= today
    && lead.status !== 'fechado' && lead.status !== 'perdido';
}

// Separador ";" para abrir direto no Excel em português.
function toCsv(rows, columns) {
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // impede o Excel de executar fórmula
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return [columns, ...rows.map(r => columns.map(c => r[c]))]
    .map(line => line.map(cell).join(';'))
    .join('\r\n');
}

if (typeof module !== 'undefined') module.exports = { maskPhone, maskMoney, parseMoney, maskInt, maskRating, maskDate, parseDate, toBrDate, maskInstagram, phoneKey,waLink, safeUrl, findDuplicate, isDue, toCsv };
