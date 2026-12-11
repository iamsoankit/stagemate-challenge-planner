'use strict';
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '..', 'docs', 'evidence-pack.md');
const content = fs.readFileSync(file, 'utf8');
const stages = ['Understand', 'Plan', 'Build', 'Test', 'Review', 'Document', 'Ship', 'Automate'];
const missing = stages.filter(function (stage) { return !new RegExp('^## ' + stage + '$', 'm').test(content); });
if (missing.length) {
  process.stderr.write('Evidence pack missing lifecycle sections: ' + missing.join(', ') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('Evidence pack includes all eight lifecycle stages.\n');
}
