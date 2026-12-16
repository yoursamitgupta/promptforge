import test from 'node:test';
import assert from 'node:assert/strict';
import { distillPrompt } from '../src/utils/distiller.js';

test('distillPrompt strips filler and deduplicates logs while preserving code blocks', () => {
  const bulky = [
    'Hey there, I was wondering if you could please help me debug this issue. Basically, to be honest, my service keeps crashing.',
    'My service keeps crashing on startup after upgrading dependencies.',
    'My service keeps crashing on startup after upgrading dependencies.',
    '2026-01-01T10:00:01Z INFO retrying connection to database pool worker-1',
    '2026-01-01T10:00:02Z INFO retrying connection to database pool worker-1',
    '2026-01-01T10:00:03Z INFO retrying connection to database pool worker-1',
    '2026-01-01T10:00:04Z INFO retrying connection to database pool worker-1',
    '```python\ndef connect(url: str) -> None:\n    raise TimeoutError("pool exhausted")\n```',
    'Thanks in advance! Please let me know what you think as soon as possible.',
  ].join('\n');

  const res = distillPrompt(bulky, { minTokens: 20 });
  assert.equal(res.applied, true);
  assert.ok(res.savedTokens > 20, `expected >20 saved tokens, got ${res.savedTokens}`);
  assert.equal(res.preservedCodeBlocks, 1);
  assert.ok(res.distilledPrompt.includes('raise TimeoutError("pool exhausted")'));
  assert.ok(res.distilledPrompt.includes('repeated 3 more time(s)'));
});

test('distillPrompt leaves short focused prompts untouched', () => {
  const shortPrompt = 'Explain Python asyncio gather in 3 bullets.';
  const res = distillPrompt(shortPrompt);
  assert.equal(res.applied, false);
  assert.equal(res.distilledPrompt, shortPrompt);
  assert.equal(res.savedTokens, 0);
});
