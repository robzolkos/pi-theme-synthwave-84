import { readFileSync, existsSync } from 'node:fs';

const required = [
  'accent', 'border', 'borderAccent', 'borderMuted', 'success', 'error', 'warning', 'muted', 'dim', 'text', 'thinkingText',
  'selectedBg', 'userMessageBg', 'userMessageText', 'customMessageBg', 'customMessageText', 'customMessageLabel',
  'toolPendingBg', 'toolSuccessBg', 'toolErrorBg', 'toolTitle', 'toolOutput',
  'mdHeading', 'mdLink', 'mdLinkUrl', 'mdCode', 'mdCodeBlock', 'mdCodeBlockBorder', 'mdQuote', 'mdQuoteBorder', 'mdHr', 'mdListBullet',
  'toolDiffAdded', 'toolDiffRemoved', 'toolDiffContext',
  'syntaxComment', 'syntaxKeyword', 'syntaxFunction', 'syntaxVariable', 'syntaxString', 'syntaxNumber', 'syntaxType', 'syntaxOperator', 'syntaxPunctuation',
  'thinkingOff', 'thinkingMinimal', 'thinkingLow', 'thinkingMedium', 'thinkingHigh', 'thinkingXhigh',
  'bashMode'
];

const theme = JSON.parse(readFileSync('themes/synthwave-84.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const vars = theme.vars ?? {};
const colors = theme.colors ?? {};
const errors = [];

if (theme.name !== 'synthwave-84') errors.push('theme name must be synthwave-84');
if (!pkg.keywords?.includes('pi-package')) errors.push('package.json must include pi-package keyword');
if (!Array.isArray(pkg.pi?.themes) || !pkg.pi.themes.includes('./themes')) errors.push('package.json pi.themes must include ./themes');
if (!pkg.pi?.image?.startsWith('https://')) errors.push('package.json pi.image must be an https URL for gallery preview');
if (!existsSync('assets/preview.png')) errors.push('assets/preview.png is missing');

for (const key of required) {
  if (!(key in colors)) errors.push(`missing color token: ${key}`);
}
for (const key of Object.keys(colors)) {
  if (!required.includes(key)) errors.push(`unknown color token: ${key}`);
}

const hex = /^#[0-9a-fA-F]{6}$/;
for (const [key, value] of Object.entries(colors)) {
  const valid = value === '' || (Number.isInteger(value) && value >= 0 && value <= 255) || (typeof value === 'string' && (hex.test(value) || value in vars));
  if (!valid) errors.push(`invalid color value for ${key}: ${JSON.stringify(value)}`);
}

if (errors.length) {
  console.error(errors.map((e) => `- ${e}`).join('\n'));
  process.exit(1);
}

console.log('Pi package and synthwave-84 theme are valid.');
