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

if (typeof module !== 'undefined') module.exports = { phoneKey, waLink, safeUrl, findDuplicate, isDue, toCsv };
