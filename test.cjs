const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('./report.js');
const fixture = require('./sample.js');

test('simulation totals and best game use direct production costs', () => {
  const r = R.parse(fixture);
  assert.deepEqual(r.totals,{income:1839628,spent:999000,net:840628,sold:61318});
  assert.equal(r.winner.title,'Signal Zero');
  assert.equal(r.winner.net,134840);
  assert.equal(r.history.length,24);
});
test('empty and loss-making studios are meaningful', () => {
  const input = {version:2,name:'Test',week:1,games:[]};
  assert.equal(R.parse(input).winner,null);
  input.games.push({...fixture.games[0],income:1,spent:15,secondary:23});
  const report = R.parse(input);
  assert.equal(report.winner.net,-14);
  assert.equal(report.winner.genre,'Action × MMO');
  assert.equal(input.games[0].net,undefined);
});
test('unsupported versions, incomplete releases and invalid numbers are rejected', () => {
  assert.throws(() => R.parse({...fixture,version:3}));
  assert.throws(() => R.parse({...fixture,games:[null]}));
  assert.throws(() => R.parse({...fixture,games:[{...fixture.games[0],sold:-2}]}));
});
test('rating thresholds match the game', () => {
  assert.deepEqual([59,60,75,85,97].map(R.grade),['F','D','C+','B+','S']);
});
test('CSV handles user titles', () => {
  const game = R.parse(fixture).games[0];
  game.title = '=1,"fun"';
  assert.ok(R.csv([game]).includes("'=1," + '""fun""'));
});
