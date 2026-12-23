'use strict';
const $ = id => document.getElementById(id);
const num = n => n.toLocaleString('en-US');
const money = n => (n < 0 ? '−' : '') + '$' + num(Math.abs(n));
let report, sorted;

function graph() {
  const metric = $('metric').value;
  const series = report.history.map(h => h[metric]);
  if (!series.length) {
    $('plot').textContent = 'No completed weeks to show.';
    $('range').textContent = '';
    return;
  }
  const peak = Math.max(...series);
  const fmt = metric === 'copies' ? num : money;
  const pts = series.map((n,i) => [series.length === 1 ? 300 : 8+i*584/(series.length-1),146-(n/(peak||1))*132]);
  const path = pts.map(([x,y],i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
  $('plot').innerHTML = `<svg role="img" aria-label="${series.length} weeks of ${metric}. Peak ${fmt(peak)}." viewBox="0 0 600 160">
    <defs><linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#728cff" stop-opacity=".46"/><stop offset="1" stop-color="#728cff" stop-opacity=".04"/>
    </linearGradient></defs>
    <path stroke="#e5e6f0" stroke-dasharray="4 4" d="M0 14H600M0 58H600M0 102H600M0 146H600"/>
    <path d="${path} L${pts.at(-1)[0]} 146 L${pts[0][0]} 146Z" fill="url(#sky)"/>
    <path d="${path}" stroke="#4352cf" stroke-width="3" fill="none" stroke-linejoin="round"/>
    ${pts.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="4" fill="#4352cf" stroke="white">
      <title>${series.length-i}w ago · ${fmt(series[i])}</title></circle>`).join('')}
  </svg>`;
  $('range').textContent = 'Last '+series.length+' completed weeks · Peak '+fmt(peak)+' · Latest '+fmt(series.at(-1));
}

function table() {
  const key = $('sort').value;
  sorted = [...report.games].sort((a,b) => b[key]-a[key]);
  const body = document.querySelector('tbody');
  body.replaceChildren();
  for (const g of sorted) {
    const row = body.insertRow();
    // User-entered titles are text, including when they contain markup.
    for (const value of [g.title,g.genre,g.grade,num(g.sold),money(g.income),money(g.spent),money(g.net)]) {
      row.insertCell().textContent = value;
    }
    row.lastChild.className = g.net < 0 ? 'loss' : 'gain';
  }
  $('empty').hidden = sorted.length > 0;
  $('csv').disabled = !sorted.length;
}

function show(data, sample) {
  report = Report.parse(data);
  const { name,week,games,totals,winner } = report;
  $('studio').textContent = name;
  $('tag').textContent = (sample ? 'Sample career' : 'Local save') + '  /  Week ' + week;
  $('note').textContent = sample ? 'In Duskbyte, choose Settings → Manage → Export. Open that JSON file here.' :
    'Read locally. Your original save is unchanged.';
  $('stats').innerHTML = [['Releases',num(games.length)],['Copies sold',num(totals.sold)],
    ['Receipts',money(totals.income)],['Net before overhead',money(totals.net)]]
    .map(([label,value]) => `<div>${label}<strong>${value}</strong></div>`).join('');
  $('winner').textContent = winner?.title ?? 'Awaiting launch';
  $('highlight').textContent = winner ? money(winner.net) : '—';
  $('story').textContent = winner ? winner.genre+'  ·  '+num(winner.sold)+' copies  ·  Grade '+winner.grade :
    'Your strongest title will appear here.';
  table();
  graph();
}
$('open').onclick = () => $('file').click();
$('file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 8*1024*1024) throw Error('Please choose a save smaller than 8 MB.');
    show(JSON.parse(await file.text()),false);
  } catch (e) {
    $('note').textContent = (e instanceof SyntaxError ? 'Invalid JSON file.' : e.message) +
      ' Still showing the previous report.';
  }
};
$('demo').onclick = () => show(sampleCareer,true);
$('sort').onchange = table;
$('metric').onchange = graph;
$('csv').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([Report.csv(sorted)],{type:'text/csv'}));
  link.download = 'duskbyte-releases.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
};
show(sampleCareer,true);
