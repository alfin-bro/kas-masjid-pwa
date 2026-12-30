export const pad2 = (n) => String(n).padStart(2, '0');

export const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return iso(d);
};

export const shiftMonth = (monthsAgo, dom = 15) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dom, maxDay));
  return iso(d);
};

export const at = (s) => new Date(`${s}T12:00:00`);
export const fmt = (s, opts) => at(s).toLocaleDateString('id-ID', opts);

export const rp = (n) => (n < 0 ? '−' : '') + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID');

export const rpCompact = (n) => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (abs >= 1e9) return `${sign}Rp ${(abs / 1e9).toFixed(1).replace('.', ',')} M`;
  if (abs >= 1e6) return `${sign}Rp ${(abs / 1e6).toFixed(1).replace('.', ',')} jt`;
  if (abs >= 1e3) return `${sign}Rp ${Math.round(abs / 1e3)} rb`;
  return `${sign}Rp ${abs}`;
};

export const isoToDisplay = (s) => {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
};

export const displayToIso = (txt) => {
  const m = String(txt || '').trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]), mm = Number(m[2]), yyyy = Number(m[3]);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 2000 || yyyy > 2100) return null;
  const dt = new Date(yyyy, mm - 1, dd);
  if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return null;
  return `${yyyy}-${pad2(mm)}-${pad2(dd)}`;
};

export const fmtUpdated = (ts) => {
  const d = new Date(ts || Date.now());
  const datePart = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const timePart = `${pad2(d.getHours())}.${pad2(d.getMinutes())} WIB`;
  return `${datePart}, ${timePart}`;
};

export const getMonthLabel = (ym, short = true) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', {
    month: short ? 'short' : 'long',
    year: short ? undefined : 'numeric'
  });
};

export const shiftYm = (ym, delta) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
};

export const getCycleFriday = (baseDate = new Date(), weekOffset = 0) => {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const daysToFri = (5 - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + daysToFri + weekOffset * 7);
  return iso(d);
};

export const getWeekRangeFromFriday = (friIso) => {
  const end = at(friIso);
  const start = new Date(end);
  start.setDate(end.getDate() - 6);
  return { start: iso(start), end: friIso };
};

export const evRelativeLabel = (dateStr) => {
  const diff = Math.round((at(dateStr) - at(day(0))) / 86400000);
  if (diff <= 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  if (diff <= 7) return `${diff} hari lagi`;
  return fmt(dateStr, { day: 'numeric', month: 'short' });
};

export const CITY = {
  Bekasi: [-6.348, 107.037, 7],
  Jakarta: [-6.2, 106.82, 7],
  Depok: [-6.402, 106.794, 7],
  Bogor: [-6.597, 106.806, 7],
  Tangerang: [-6.178, 106.631, 7],
  Bandung: [-6.91, 107.61, 7],
  Yogyakarta: [-7.8, 110.37, 7],
  Surabaya: [-7.25, 112.75, 7],
  Medan: [3.59, 98.67, 7],
  Makassar: [-5.15, 119.43, 8]
};

export function nearestCityName(lat, lng) {
  let best = 'Bekasi', bestDist = Infinity;
  for (const [name, [clat, clng]] of Object.entries(CITY)) {
    const d = (lat - clat) ** 2 + (lng - clng) ** 2;
    if (d < bestDist) { bestDist = d; best = name; }
  }
  return bestDist < 2.2 ? best : 'Lokasi Anda';
}

export function getPrayers(locMode, city, gps) {
  let lat, lng, tz;
  if (locMode === 'auto' && gps) ({ lat, lng, tz } = gps);
  else [lat, lng, tz] = CITY[city] || CITY.Bekasi;
  const rad = Math.PI / 180;
  const now = new Date(Date.now() + tz * 36e5);
  const n = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12) / 864e5 - 10957.5 - lng / 360;
  const g = (357.529 + 0.98560028 * n) * rad;
  const q = 280.459 + 0.98564736 * n;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * n) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad / 15;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const eqt = ((q / 15 - ra) % 24 + 36) % 24 - 12;
  const noon = 12 + tz - lng / 15 - eqt;
  const latRad = lat * rad;
  const ha = (a) => Math.acos((Math.sin(a * rad) - Math.sin(latRad) * Math.sin(dec)) / (Math.cos(latRad) * Math.cos(dec))) / rad / 15;
  const ashar = Math.atan(1 / (1 + Math.tan(Math.abs(latRad - dec)))) / rad;
  const list = [
    ['Subuh', noon - ha(-20)],
    ['Dzuhur', noon],
    ['Ashar', noon + ha(ashar)],
    ['Maghrib', noon + ha(-0.833)],
    ['Isya', noon + ha(-18)]
  ].map(([name, hrs]) => [name, Math.ceil(hrs * 60) + 2]);
  const curMins = now.getUTCHours() * 60 + now.getUTCMinutes();
  let idx = list.findIndex((p) => p[1] > curMins);
  if (idx < 0) idx = 0;
  const diff = (list[idx][1] - curMins + 1440) % 1440;
  const left = (diff >= 60 ? `${Math.floor(diff / 60)} jam ` : '') + `${diff % 60} mnt`;
  return { list, idx, left };
}

export const fmtClock = (mins) => `${pad2(Math.floor(mins / 60) % 24)}.${pad2(mins % 60)}`;

const HIJRI_MONTHS_ID = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Syaban',
  'Ramadan',
  'Syawal',
  'Dzulkaidah',
  'Dzulhijjah'
];

// Konversi matematis Masehi -> Hijriyah (algoritma Kuwaiti / Julian Day, 100% lintas-browser)
function gregorianToHijriFallback(date = new Date()) {
  let day = date.getDate();
  let month = date.getMonth() + 1;
  let year = date.getFullYear();

  if (month < 3) {
    year -= 1;
    month += 12;
  }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd = Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + b - 1524;

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  const hMonth = Math.floor((24 * l) / 709);
  const hDay = l - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return { day: hDay, month: hMonth, year: hYear };
}

export function getHijriDate(date = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      calendar: 'islamic-umalqura',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    const cal = formatter.resolvedOptions().calendar || '';
    if (cal.startsWith('islamic')) {
      const parts = formatter.formatToParts(date);
      const d = Number(parts.find((p) => p.type === 'day')?.value);
      const m = Number(parts.find((p) => p.type === 'month')?.value);
      const y = Number(parts.find((p) => p.type === 'year')?.value);
      if (y >= 1300 && y <= 1600 && m >= 1 && m <= 12 && d >= 1 && d <= 30) {
        return `${d} ${HIJRI_MONTHS_ID[m - 1]} ${y} H`;
      }
    }
  } catch (e) {}

  const h = gregorianToHijriFallback(date);
  const monthName = HIJRI_MONTHS_ID[Math.max(0, Math.min(11, h.month - 1))] || 'Muharram';
  return `${h.day} ${monthName} ${h.year} H`;
}

export function terbilang(n) {
  const num = Math.floor(Math.abs(n));
  if (num === 0) return 'Nol Rupiah';
  const s = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
  const c = (x) => {
    if (x < 12) return s[x];
    if (x < 20) return `${s[x - 10]} Belas`;
    if (x < 100) return `${s[Math.floor(x / 10)]} Puluh${x % 10 ? ' ' + c(x % 10) : ''}`;
    if (x < 200) return `Seratus${x - 100 ? ' ' + c(x - 100) : ''}`;
    if (x < 1000) return `${s[Math.floor(x / 100)]} Ratus${x % 100 ? ' ' + c(x % 100) : ''}`;
    if (x < 2000) return `Seribu${x - 1000 ? ' ' + c(x - 1000) : ''}`;
    if (x < 1e6) return `${c(Math.floor(x / 1000))} Ribu${x % 1000 ? ' ' + c(x % 1000) : ''}`;
    if (x < 1e9) return `${c(Math.floor(x / 1e6))} Juta${x % 1e6 ? ' ' + c(x % 1e6) : ''}`;
    return `${c(Math.floor(x / 1e9))} Miliar${x % 1e9 ? ' ' + c(x % 1e9) : ''}`;
  };
  return `${n < 0 ? 'Minus ' : ''}${c(num).replace(/\s+/g, ' ').trim()} Rupiah`;
}

export function buildQrisSvg(seed) {
  const size = 25;
  let s = seed >>> 0;
  const nextBit = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 24) & 1; };
  const inFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  const inAlign = (r, c) => r >= 16 && r <= 20 && c >= 16 && c <= 20;
  const rects = [];
  const drawFinder = (ox, oy) => {
    rects.push(`<rect x="${ox}" y="${oy}" width="7" height="7" rx="1" fill="#161917"/>`);
    rects.push(`<rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" rx="0.5" fill="#ffffff"/>`);
    rects.push(`<rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" rx="0.4" fill="#161917"/>`);
  };
  drawFinder(0, 0); drawFinder(size - 7, 0); drawFinder(0, size - 7);
  rects.push('<rect x="16" y="16" width="5" height="5" rx="0.6" fill="#161917"/><rect x="17" y="17" width="3" height="3" fill="#ffffff"/><rect x="18" y="18" width="1" height="1" fill="#161917"/>');
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inFinder(r, c) || inAlign(r, c)) continue;
      if ((r === 7 && c <= 7) || (c === 7 && r <= 7) || (r === 7 && c >= size - 8) || (c === size - 8 && r <= 7) || (r === size - 8 && c <= 7) || (c === 7 && r >= size - 8)) continue;
      if (r === 6 || c === 6) { if ((r + c) % 2 === 0) rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#161917"/>`); continue; }
      if (r >= 10 && r <= 14 && c >= 10 && c <= 14) continue;
      if (nextBit()) rects.push(`<rect x="${c}" y="${r}" width="0.96" height="0.96" rx="0.18" fill="#161917"/>`);
    }
  }
  rects.push('<rect x="10.2" y="10.2" width="4.6" height="4.6" rx="1" fill="#29903b"/><path d="M12.5 11.2c.8 0 1.4.6 1.4 1.3 0 .8-.6 1.3-1.4 1.3-.8 0-1.4-.5-1.4-1.3 0-.7.6-1.3 1.4-1.3z" fill="#ffffff"/>');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="geometricPrecision"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/>${rects.join('')}</svg>`;
}

export function downloadQrisPng(fund, info, fundTitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 720; canvas.height = 900;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 720, 900);
  ctx.fillStyle = fund === 'taklim' ? '#7d1845' : '#29903b'; ctx.fillRect(0, 0, 720, 110);
  ctx.fillStyle = '#ffffff'; ctx.font = '600 28px Inter, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('QRIS INFAQ MASJID BABUL JANNAH', 360, 52);
  ctx.font = '500 20px Inter, sans-serif'; ctx.fillText(`${fundTitle} · Mustika Park Place`, 360, 86);
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 110, 160, 500, 500);
    ctx.fillStyle = '#161917'; ctx.font = '600 22px Inter, sans-serif'; ctx.fillText(info.merchant, 360, 718);
    ctx.fillStyle = '#6c756f'; ctx.font = '500 18px Inter, sans-serif';
    ctx.fillText(`NMID: ${info.nmid}`, 360, 752);
    ctx.fillText('BSI · BCA · Mandiri · GoPay · OVO · DANA · ShopeePay', 360, 796);
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = `qris-babul-jannah-${fund}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(buildQrisSvg(info.seed));
}

export function downloadEventIcs(e, grpLabel) {
  const ymd = e.date.replace(/-/g, '');
  const m = String(e.time || '').match(/(\d{1,2})[.:](\d{2})/);
  const startH = m ? pad2(Number(m[1])) : (/subuh/i.test(e.time) ? '05' : (/maghrib/i.test(e.time) ? '18' : '09'));
  const startM = m ? m[2] : (/maghrib/i.test(e.time) ? '30' : '00');
  const endH = pad2((Number(startH) + 1) % 24);
  const escIcs = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Masjid Babul Jannah//Kegiatan PWA//ID',
    'BEGIN:VEVENT', `UID:bj-ev-${e.id}@babuljannah.local`, `DTSTART:${ymd}T${startH}${startM}00`, `DTEND:${ymd}T${endH}${startM}00`,
    `SUMMARY:${escIcs(`${e.kind} ${grpLabel}: ${e.title}`)}`,
    `DESCRIPTION:${escIcs(`Pemateri: ${e.speaker}${e.desc ? '\\n' + e.desc : ''}`)}`,
    `LOCATION:${escIcs(`${e.place}, Masjid Babul Jannah Mustika Park Place`)}`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `babul-jannah-${e.id}.ics`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
