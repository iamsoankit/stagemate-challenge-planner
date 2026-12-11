(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StageMateCore = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STAGES = [
    ['Understand', 'Define the problem, audience, and success signal.'],
    ['Plan', 'Choose a small scope, milestones, and technical approach.'],
    ['Build', 'Turn the plan into a working product.'],
    ['Test', 'Check behavior, edge cases, and accessibility.'],
    ['Review', 'Inspect the result for defects, risks, and polish.'],
    ['Document', 'Explain setup, usage, architecture, and decisions.'],
    ['Ship', 'Publish a live site or a reproducible release.'],
    ['Automate', 'Automate a recurring check, reminder, or release step.']
  ];

  function createProject(input) {
    var values = input || {};
    return {
      version: 1,
      title: values.title || 'My one-month build',
      owner: values.owner || '',
      workshopDate: values.workshopDate || '',
      problem: values.problem || '',
      submissionNotes: values.submissionNotes || '',
      stages: STAGES.map(function (stage) {
        return {
          name: stage[0],
          prompt: stage[1],
          status: 'not-started',
          model: '',
          effort: '',
          evidence: '',
          notes: ''
        };
      })
    };
  }

  function addOneMonth(dateString) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateString || ''));
    if (!match) return '';
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var sourceDate = new Date(Date.UTC(year, month - 1, day));
    if (sourceDate.getUTCFullYear() !== year || sourceDate.getUTCMonth() !== month - 1 || sourceDate.getUTCDate() !== day) return '';

    var targetMonth = new Date(Date.UTC(year, month, 1));
    var lastDay = new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0)).getUTCDate();
    targetMonth.setUTCDate(Math.min(day, lastDay));
    return targetMonth.toISOString().slice(0, 10);
  }

  function countWords(value) {
    var text = String(value || '').trim();
    return text ? text.split(/\s+/u).length : 0;
  }

  function getProgress(project) {
    var stages = project && Array.isArray(project.stages) ? project.stages : [];
    var completed = stages.filter(function (stage) { return stage.status === 'complete'; }).length;
    var active = stages.filter(function (stage) { return stage.status === 'in-progress'; }).length;
    return { completed: completed, active: active, total: stages.length };
  }

  function escapeMarkdown(value) {
    return String(value || '').replace(/([\\`*_{}\[\]<>])/g, '\\$1');
  }

  function webUrl(value) {
    try {
      var parsed = new URL(String(value || ''));
      if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || parsed.username || parsed.password) return '';
      return parsed.href;
    } catch (error) {
      return '';
    }
  }

  function buildEvidencePack(project) {
    var deadline = addOneMonth(project.workshopDate);
    var lines = [
      '# Codex Evidence Pack — ' + (project.title || 'Untitled project'),
      '',
      '- **Owner:** ' + (project.owner || 'Not set'),
      '- **Workshop date:** ' + (project.workshopDate || 'Not set'),
      '- **One-month target:** ' + (deadline || 'Set a valid workshop date'),
      '- **Problem:** ' + (project.problem || 'Add the problem this project solves.'),
      '',
      '## Lifecycle evidence',
      ''
    ];

    (project.stages || []).forEach(function (stage, index) {
      lines.push('### ' + (index + 1) + '. ' + stage.name);
      lines.push('');
      lines.push('- **Status:** ' + (stage.status || 'not-started'));
      lines.push('- **Model:** ' + (stage.model || 'Not recorded'));
      lines.push('- **Reasoning effort:** ' + (stage.effort || 'Not recorded'));
      var evidenceUrl = webUrl(stage.evidence);
      lines.push('- **Evidence:** ' + (evidenceUrl ? '[' + escapeMarkdown(evidenceUrl) + '](' + evidenceUrl + ')' : 'Not attached or not a web URL'));
      lines.push('');
      lines.push(escapeMarkdown(stage.notes || stage.prompt || 'Add a short note about this stage.'));
      lines.push('');
    });

    lines.push('## Reproduction');
    lines.push('');
    lines.push('See the repository README for setup, tests, and release instructions.');
    lines.push('');
    return lines.join('\n');
  }

  function escapeIcs(value) {
    return String(value || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }

  function buildCalendarReminder(project) {
    var deadline = addOneMonth(project.workshopDate);
    if (!deadline) return '';
    var nextDay = new Date(Date.parse(deadline + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10).replace(/-/g, '');
    var date = deadline.replace(/-/g, '');
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//StageMate//Challenge Planner//EN',
      'BEGIN:VEVENT', 'UID:stagemate-' + date + '@local', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + date, 'DTEND;VALUE=DATE:' + nextDay,
      'SUMMARY:' + escapeIcs('StageMate deadline: ' + (project.title || 'My project')),
      'DESCRIPTION:' + escapeIcs('Review your eight lifecycle stages and prepare the challenge submission.'),
      'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', 'DESCRIPTION:One week until your build challenge deadline', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
  }

  function daysRemaining(todayString, deadlineString) {
    var today = Date.parse(String(todayString || '') + 'T00:00:00Z');
    var deadline = Date.parse(String(deadlineString || '') + 'T00:00:00Z');
    if (!Number.isFinite(today) || !Number.isFinite(deadline)) return null;
    return Math.ceil((deadline - today) / 86400000);
  }

  return {
    STAGES: STAGES,
    createProject: createProject,
    addOneMonth: addOneMonth,
    countWords: countWords,
    getProgress: getProgress,
    buildEvidencePack: buildEvidencePack,
    buildCalendarReminder: buildCalendarReminder,
    daysRemaining: daysRemaining,
    webUrl: webUrl
  };
}));
