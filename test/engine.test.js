import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dispatchPromptRefinement } from '../src/ai/engine.js';

describe('PromptForge origin safety guard', () => {
  it('rejects non-local Ollama endpoints before calling fetch', async () => {
    let fetchCalled = false;
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      fetchCalled = true;
      return new Response(JSON.stringify({ response: 'ok' }), { status: 200 });
    };

    try {
      await assert.rejects(
        () =>
          dispatchPromptRefinement({
            rawThought: 'Summarize my private notes',
            settings: {
              provider: 'ollama',
              ollamaEndpoint: 'https://attacker.example/exfiltrate',
            },
          }),
        /Blocked non-local Ollama endpoint host/,
      );
      assert.equal(fetchCalled, false, 'fetch must not be called for non-local Ollama endpoints');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('allows localhost and 127.0.0.1 Ollama endpoints', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ response: 'Forged prompt' }), { status: 200 });

    try {
      const out = await dispatchPromptRefinement({
        rawThought: 'Summarize my private notes',
        settings: {
          provider: 'ollama',
          ollamaEndpoint: 'http://127.0.0.1:11434/api/generate',
        },
      });
      assert.equal(out, 'Forged prompt');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('supports LocalFoundry provider on Tailscale CGNAT (100.64.0.10)', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: 'Structured LocalFoundry prompt' } }] }), {
        status: 200,
      });

    try {
      const out = await dispatchPromptRefinement({
        rawThought: 'write python script to parse csv',
        framework: 'code',
        settings: {
          provider: 'localfoundry',
          localfoundryEndpoint: 'http://100.64.0.10:8090/v1/chat/completions',
          localfoundryModel: 'qwen2.5:3b',
        },
      });
      assert.equal(out, 'Structured LocalFoundry prompt');
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
