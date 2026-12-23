'use strict';
const Report = (() => {
  // Order matches Duskbyte 2.0's base genres and research paths.
  const genres = ['Action','RPG','Strategy','Simulation','Adventure','Puzzle',
    'Platformer','Horror','Racing','Sports','Rhythm','Cozy','Fighting','Stealth',
    'Shooter','Management','Visual novel','Survival','Roguelike','Immersive sim',
    'Battle royale','City builder','Open world','MMO'];
  const bands = [[97,'S'],[93,'A+'],[90,'A'],[87,'A−'],[85,'B+'],[80,'B'],[77,'B−'],
    [75,'C+'],[70,'C'],[67,'C−'],[60,'D'],[0,'F']];
  const grade = rating => bands.find(([min]) => rating >= min)[1];
  const amount = value => Number.isSafeInteger(value) && value >= 0;
  const validGenre = n => Number.isInteger(n) && n >= 0 && n < genres.length;

  // Copy only the fields the report needs. Never modify a player's save.
  function parse(data) {
    if (data?.version !== 2 || typeof data.name !== 'string' || !amount(data.week) ||
        !Array.isArray(data.games) || data.games.length > 10000) {
      throw Error('Choose a Duskbyte version 2 save exported from Settings.');
    }
    const games = data.games.map((g,i) => {
      if (!g || typeof g.title !== 'string' || !validGenre(g.genre) ||
          ![g.w,g.sold,g.income,g.spent,g.rating].every(amount) || g.rating > 100) {
        throw Error('Invalid release data at game ' + (i+1) + '.');
      }
      const blend = validGenre(g.secondary) && g.secondary !== g.genre;
      return { title:g.title, w:g.w, sold:g.sold, rating:g.rating, grade:grade(g.rating),
        genre:genres[g.genre] + (blend ? ' × '+genres[g.secondary] : ''),
        income:g.income, spent:g.spent, net:g.income-g.spent };
    });
    const records = data.lab?.history ?? [];
    if (!Array.isArray(records)) throw Error('Invalid sales history.');
    const history = records.slice(-24).map(item => {
      if (!amount(item?.copies) || !amount(item?.income)) throw Error('Invalid weekly totals.');
      return {copies:item.copies, income:item.income};
    });
    const totals = { income:0, spent:0, net:0, sold:0 };
    for (const g of games) {
      for (const k of Object.keys(totals)) {
        totals[k] += g[k];
        if (!Number.isSafeInteger(totals[k])) throw Error('Totals exceed report limits.');
      }
    }
    const winner = games.reduce((top,g) => !top || g.net > top.net ? g : top,null);
    return { name:data.name, week:data.week, games, history, totals, winner };
  }

  function csv(games) {
    const quote = s => '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"';
    return ['title,week,genre,rating,grade,copies,receipts,cost,net', ...games.map(g =>
      [quote(g.title),g.w,quote(g.genre),g.rating,g.grade,g.sold,g.income,g.spent,g.net].join(',')
    )].join('\r\n');
  }
  return { parse, grade, csv };
})();
if (typeof module !== 'undefined') module.exports = Report;
