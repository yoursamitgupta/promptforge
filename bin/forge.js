#!/usr/bin/env node
/**
 * PromptForge CLI — Optimize raw prompts locally (offline heuristics or LocalFoundry).
 */
import { dispatchPromptRefinement } from '../src/ai/engine.js';
import { distillPrompt } from '../src/utils/distiller.js';

const args = process.argv.slice(2);
let framework = 'balanced';
let provider = 'offline';
let mode = 'refine';
let asJson = false;
let endpoint = process.env.LOCALFOUNDRY_URL || 'http://127.0.0.1:8090/v1/chat/completions';
let model = process.env.LOCALFOUNDRY_MODEL || 'qwen2.5:3b';
const rest = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--framework' && args[i + 1]) {
    framework = args[++i];
  } else if (args[i] === '--provider' && args[i + 1]) {
    provider = args[++i];
  } else if (args[i] === '--endpoint' && args[i + 1]) {
    endpoint = args[++i];
  } else if (args[i] === '--model' && args[i + 1]) {
    model = args[++i];
  } else if (args[i] === '--distill') {
    mode = 'distill';
  } else if (args[i] === '--json') {
    asJson = true;
  } else {
    rest.push(args[i]);
  }
}

const rawThought = rest.join(' ').trim();
if (!rawThought) {
  console.error('Usage: node bin/forge.js [--distill] [--json] [--framework balanced|code|concise|reasoning] [--provider offline|localfoundry] "<raw prompt>"');
  process.exit(1);
}

if (mode === 'distill') {
  const report = distillPrompt(rawThought);
  console.log(asJson ? JSON.stringify(report, null, 2) : report.distilledPrompt);
  process.exit(0);
}

const out = await dispatchPromptRefinement({
  rawThought,
  framework,
  settings: {
    provider,
    localfoundryEndpoint: endpoint,
    localfoundryModel: model,
  },
});
console.log(out);
