(function () {
  'use strict';

  var Core = window.StageMateCore;
  var STORAGE_KEY = 'stagemate.project.v1';
  var statusLabels = { 'not-started': 'Not started', 'in-progress': 'In progress', complete: 'Complete' };
  var statusOrder = { 'not-started': 0, 'in-progress': 1, complete: 2 };
  var state = loadState();

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === 1 && Array.isArray(saved.stages) && saved.stages.length === 8) return saved;
    } catch (error) {
      // Fall through to a clean local plan if storage is unavailable or malformed.
    }
    return Core.createProject();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      document.getElementById('save-status').textContent = 'Saved in this browser';
    } catch (error) {
      document.getElementById('save-status').textContent = 'Browser storage is unavailable; export a backup.';
    }
    renderSummary();
  }

  function download(filename, content, type) {
    var link = document.createElement('a');
    var objectUrl = URL.createObjectURL(new Blob([content], { type: type }));
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 1000);
  }

  function safeFilename(title) {
    return String(title || 'stagemate').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'stagemate';
  }

  function renderSummary() {
    var progress = Core.getProgress(state);
    var deadline = Core.addOneMonth(state.workshopDate);
    var remaining = Core.daysRemaining(new Date().toISOString().slice(0, 10), deadline);
    document.getElementById('project-heading').textContent = state.title || 'Your build plan';
    document.getElementById('progress-count').textContent = progress.completed + ' / ' + progress.total;
    document.getElementById('progress-fill').style.width = (progress.total ? progress.completed / progress.total * 100 : 0) + '%';
    document.getElementById('progress-label').textContent = progress.active + ' in progress · ' + progress.completed + ' complete';
    document.getElementById('deadline-value').textContent = deadline || 'Set workshop date';
    var remainingText = remaining == null ? 'Your one-month target appears here' : remaining < 0 ? Math.abs(remaining) + ' days past target' : remaining + ' days remaining';
    document.getElementById('deadline-note').textContent = remainingText;
    document.getElementById('download-ics').disabled = !deadline;
  }

  function renderStages() {
    var host = document.getElementById('stage-list');
    host.innerHTML = state.stages.map(function (stage, index) {
      var status = stage.status || 'not-started';
      var order = statusOrder[status] == null ? 0 : statusOrder[status];
      return '<details class="stage-card ' + (status === 'complete' ? 'is-complete' : '') + '" ' + (order === 1 ? 'open' : '') + '>' +
        '<summary><span class="stage-index">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<span class="stage-summary"><strong>' + escapeHtml(stage.name) + '</strong><small>' + escapeHtml(stage.prompt) + '</small></span>' +
        '<span class="status-badge status-' + escapeHtml(status) + '">' + escapeHtml(statusLabels[status] || statusLabels['not-started']) + '</span></summary>' +
        '<div class="stage-fields" data-index="' + index + '">' +
        '<label>Status<select data-field="status"><option value="not-started" ' + (status === 'not-started' ? 'selected' : '') + '>Not started</option><option value="in-progress" ' + (status === 'in-progress' ? 'selected' : '') + '>In progress</option><option value="complete" ' + (status === 'complete' ? 'selected' : '') + '>Complete</option></select></label>' +
        '<label>Model used<input data-field="model" value="' + escapeHtml(stage.model) + '" placeholder="Record the model you actually used"></label>' +
        '<label>Reasoning effort<select data-field="effort"><option value="">Not recorded</option><option ' + (stage.effort === 'low' ? 'selected' : '') + '>low</option><option ' + (stage.effort === 'medium' ? 'selected' : '') + '>medium</option><option ' + (stage.effort === 'high' ? 'selected' : '') + '>high</option><option ' + (stage.effort === 'xhigh' ? 'selected' : '') + '>xhigh</option></select></label>' +
        '<label class="wide">Evidence link<input data-field="evidence" type="url" value="' + escapeHtml(stage.evidence) + '" placeholder="https://…"></label>' +
        '<label class="wide">Notes<textarea data-field="notes" rows="3" placeholder="What did you do or learn in this stage?">' + escapeHtml(stage.notes) + '</textarea></label>' +
        '</div></details>';
    }).join('');
  }

  function render() {
    document.getElementById('project-title').value = state.title || '';
    document.getElementById('owner-name').value = state.owner || '';
    document.getElementById('workshop-date').value = state.workshopDate || '';
    document.getElementById('problem').value = state.problem || '';
    document.getElementById('submission-notes').value = state.submissionNotes || '';
    renderStages();
    renderSummary();
    updateWordCount();
  }

  function updateWordCount() {
    var count = Core.countWords(document.getElementById('submission-notes').value);
    document.getElementById('word-count').textContent = count + (count === 1 ? ' word' : ' words');
  }

  document.getElementById('project-form').addEventListener('input', function (event) {
    var field = event.target;
    if (field.id === 'project-title') state.title = field.value;
    if (field.id === 'owner-name') state.owner = field.value;
    if (field.id === 'workshop-date') state.workshopDate = field.value;
    if (field.id === 'problem') state.problem = field.value;
    saveState();
  });

  document.getElementById('stage-list').addEventListener('input', function (event) {
    var field = event.target;
    if (!field.dataset.field) return;
    var card = field.closest('.stage-fields');
    var stage = state.stages[Number(card.dataset.index)];
    stage[field.dataset.field] = field.value;
    saveState();
    if (field.dataset.field === 'status') renderStages();
  });

  document.getElementById('submission-notes').addEventListener('input', function (event) {
    state.submissionNotes = event.target.value;
    updateWordCount();
    saveState();
  });

  document.getElementById('download-evidence').addEventListener('click', function () {
    download(safeFilename(state.title) + '-evidence-pack.md', Core.buildEvidencePack(state), 'text/markdown;charset=utf-8');
  });

  document.getElementById('download-ics').addEventListener('click', function () {
    var ics = Core.buildCalendarReminder(state);
    if (ics) download(safeFilename(state.title) + '-deadline.ics', ics, 'text/calendar;charset=utf-8');
  });

  document.getElementById('export-json').addEventListener('click', function () {
    download(safeFilename(state.title) + '-backup.json', JSON.stringify(state, null, 2), 'application/json');
  });

  document.getElementById('import-json').addEventListener('change', function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var imported = JSON.parse(reader.result);
        if (imported.version !== 1 || !Array.isArray(imported.stages) || imported.stages.length !== 8) throw new Error('Unsupported plan file');
        state = imported;
        saveState();
        render();
        document.getElementById('save-status').textContent = 'Plan imported and saved';
      } catch (error) {
        document.getElementById('save-status').textContent = 'Could not import that plan file';
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  });

  document.getElementById('reset-plan').addEventListener('click', function () {
    if (!window.confirm('Start a fresh plan? Export a backup first if you want to keep this one.')) return;
    state = Core.createProject();
    saveState();
    render();
  });

  render();
}());
