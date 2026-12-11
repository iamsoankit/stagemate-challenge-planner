'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../src/core.js');

test('creates the eight challenge lifecycle stages', function () {
  const project = Core.createProject();
  assert.deepEqual(project.stages.map(function (stage) { return stage.name; }), Core.STAGES.map(function (stage) { return stage[0]; }));
  assert.equal(project.stages.length, 8);
});

test('calculates the one-month target and clamps month ends', function () {
  assert.equal(Core.addOneMonth('2026-12-11'), '2027-01-11');
  assert.equal(Core.addOneMonth('2026-01-31'), '2026-02-28');
  assert.equal(Core.addOneMonth('2024-01-31'), '2024-02-29');
});

test('rejects malformed workshop dates', function () {
  assert.equal(Core.addOneMonth('not-a-date'), '');
  assert.equal(Core.addOneMonth('2026-02-30'), '');
});

test('counts words without counting empty whitespace', function () {
  assert.equal(Core.countWords('  Build\n something useful  '), 3);
  assert.equal(Core.countWords('   '), 0);
});

test('reports completed and active lifecycle stages', function () {
  const project = Core.createProject();
  project.stages[0].status = 'complete';
  project.stages[1].status = 'in-progress';
  assert.deepEqual(Core.getProgress(project), { completed: 1, active: 1, total: 8 });
});

test('exports an evidence pack with every stage and recorded model fields', function () {
  const project = Core.createProject({ title: 'StageMate', workshopDate: '2026-12-11', problem: 'Lost project evidence' });
  project.stages[0].model = 'GPT-6 via Codex';
  project.stages[0].effort = 'medium';
  const markdown = Core.buildEvidencePack(project);
  for (const stage of Core.STAGES) assert.match(markdown, new RegExp('### \\d+\\. ' + stage[0]));
  assert.match(markdown, /GPT-6 via Codex/);
  assert.match(markdown, /medium/);
  assert.match(markdown, /2027-01-11/);
});

test('evidence links accept web URLs and omit unsafe schemes', function () {
  const project = Core.createProject();
  project.stages[0].evidence = 'javascript:alert(1)';
  assert.match(Core.buildEvidencePack(project), /Not attached or not a web URL/);
  assert.equal(Core.webUrl('https://example.com/evidence'), 'https://example.com/evidence');
  assert.equal(Core.webUrl('https://user:pass@example.com'), '');
});

test('creates an all-day calendar reminder with escaped content', function () {
  const ics = Core.buildCalendarReminder(Core.createProject({ title: 'A, useful build', workshopDate: '2026-12-11' }));
  assert.match(ics, /DTSTART;VALUE=DATE:20270111/);
  assert.match(ics, /TRIGGER:-P7D/);
  assert.match(ics, /A\\, useful build/);
  assert.equal(Core.buildCalendarReminder(Core.createProject()), '');
});

test('calculates days remaining using UTC calendar dates', function () {
  assert.equal(Core.daysRemaining('2026-12-11', '2027-01-11'), 31);
  assert.equal(Core.daysRemaining('2027-01-12', '2027-01-11'), -1);
  assert.equal(Core.daysRemaining('', '2027-01-11'), null);
});
