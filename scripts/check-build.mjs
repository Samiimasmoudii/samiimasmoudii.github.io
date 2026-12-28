import { readFileSync } from 'node:fs';

// Content gate: assert required strings are present in the built HTML.
// This list grows as sections land. Strings are verbatim from the built site.
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

const REQUIRED = [
  'Sami Masmoudi',
  'Download CV',
  'og:title',
  'application/ld+json',
  'Software Engineer · AI · Data Systems',
  'View work',
  'About',
  'Stackdrop',
  'Wayve Technologies',
  'US edtech platform',
  'reconciliation engine',
  'Concordia',
  'Dynatrace',
  'Two-Way HR Time-Off Sync',
  'Job-Cache',
  'Fraud Risk-Scoring',
  'shift-fulfillment',
  'Real-Time Analytics',
  'Facial Recognition',
  'Kafka',
  'TensorFlow',
  'SupClay',
  'Contact',
  'mailto:samiimasmoudii2@gmail.com',
];

const missing = REQUIRED.filter((s) => !html.includes(s));
if (missing.length) {
  console.error('check-build FAIL — missing:', missing);
  process.exit(1);
}

// The story page is built and linked from the project list.
const story = readFileSync(new URL('../dist/projects/build-with-a-spine/index.html', import.meta.url), 'utf8');
if (!html.includes('href="/projects/build-with-a-spine/"') || !story.includes('The final pipeline') || story.includes('NOTE FOR THE WEBSITE DEVELOPER')) {
  console.error('check-build FAIL — story page');
  process.exit(1);
}
console.log(`check-build OK — ${REQUIRED.length} assertions passed, story page present`);
