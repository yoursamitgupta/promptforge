/**
 * PromptForge Bulky Prompt Distiller (Stage 1 — Zero-Latency Deterministic)
 *
 * Compresses noisy, rambling, or log-heavy prompts into concise backend-ready
 * prompts while strictly preserving fenced code blocks, error tracebacks,
 * URLs, file paths, and numeric constraints.
 */

const FILLER_PATTERNS = [
  /\b(?:hey there|hi there|hello there|good morning|good afternoon|good evening)[,!\s]*/gi,
  /\b(?:i was wondering if you could|could you please help me|can you please|would you mind|i would really appreciate it if you could)\b[,:\s]*/gi,
  /\b(?:to be honest|honestly speaking|basically|literally|in other words|as a matter of fact|for what it's worth|if that makes sense|hope that makes sense|thanks in advance|thank you so much in advance)\b[,.\s]*/gi,
  /\b(?:please let me know|let me know what you think|feel free to)\b[^.!?\n]*[.!?]?/gi,
];

export function estimateTokens(text) {
  if (!text) return 0;
  return Math.max(1, Math.ceil(String(text).length / 4));
}

function normalizeLogLine(line) {
  return line
    .replace(/\b\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?\b/g, '<TS>')
    .replace(/\b\d{2}:\d{2}:\d{2}(?:\.\d+)?\b/g, '<TIME>')
    .replace(/\b0x[0-9a-fA-F]+\b/g, '<HEX>')
    .replace(/\s+/g, ' ')
    .trim();
}

function collapseRepeatedLines(text) {
  const lines = text.split('\n');
  const out = [];
  let prevNorm = null;
  let repeatCount = 0;

  const flushRepeats = () => {
    if (repeatCount > 0) {
      out.push(`  [... similar line repeated ${repeatCount} more time(s)]`);
      repeatCount = 0;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      flushRepeats();
      if (out.length > 0 && out[out.length - 1] !== '') {
        out.push('');
      }
      prevNorm = null;
      continue;
    }

    const norm = normalizeLogLine(line);
    if (prevNorm !== null && norm === prevNorm && norm.length >= 16) {
      repeatCount += 1;
      continue;
    }

    flushRepeats();
    out.push(line);
    prevNorm = norm;
  }
  flushRepeats();
  return out.join('\n').trim();
}

function cleanProseSegment(segment) {
  let text = collapseRepeatedLines(segment);

  for (const re of FILLER_PATTERNS) {
    text = text.replace(re, ' ');
  }

  // Deduplicate identical sentences in rambling prose
  const paragraphs = text.split(/\n{2,}/);
  const cleanedParagraphs = [];
  const seenSentences = new Set();

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    // Preserve log/traceback or bullet blocks intact
    if (
      trimmed.includes('Traceback') ||
      trimmed.includes('Exception') ||
      trimmed.includes('Error:') ||
      /^[-*•\d]+[.)]?\s/m.test(trimmed)
    ) {
      cleanedParagraphs.push(trimmed.replace(/[ \t]{2,}/g, ' '));
      continue;
    }

    const sentences = trimmed.split(/(?<=[.!?])\s+/);
    const kept = [];
    for (const s of sentences) {
      const cleanS = s.replace(/[ \t]{2,}/g, ' ').trim();
      if (!cleanS) continue;
      const key = cleanS.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (key.length > 20 && seenSentences.has(key)) continue;
      if (key.length > 20) seenSentences.add(key);
      kept.push(cleanS);
    }
    if (kept.length > 0) {
      cleanedParagraphs.push(kept.join(' '));
    }
  }

  return cleanedParagraphs.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Distills a bulky prompt into a cleaner, shorter backend prompt while
 * preserving fenced code blocks and critical technical details verbatim.
 *
 * @param {string} rawText
 * @param {{ minTokens?: number }} [options]
 */
export function distillPrompt(rawText, options = {}) {
  const original = String(rawText || '').trim();
  const minTokens = options.minTokens ?? 40;
  const originalTokens = estimateTokens(original);

  if (!original || originalTokens < minTokens) {
    return {
      distilledPrompt: original,
      originalTokens,
      distilledTokens: originalTokens,
      savedTokens: 0,
      savedPct: 0,
      applied: false,
      preservedCodeBlocks: 0,
    };
  }

  // Extract fenced code blocks so they are NEVER altered
  const codeBlocks = [];
  const withPlaceholders = original.replace(/```[\s\S]*?```/g, (match) => {
    const idx = codeBlocks.length;
    codeBlocks.push(match);
    return `\n__PF_CODE_BLOCK_${idx}__\n`;
  });

  let distilled = cleanProseSegment(withPlaceholders);

  // Restore code blocks verbatim
  for (let i = 0; i < codeBlocks.length; i++) {
    distilled = distilled.replace(`__PF_CODE_BLOCK_${i}__`, codeBlocks[i]);
  }
  distilled = distilled.replace(/\n{3,}/g, '\n\n').trim();

  const distilledTokens = estimateTokens(distilled);
  if (!distilled || distilledTokens >= originalTokens) {
    return {
      distilledPrompt: original,
      originalTokens,
      distilledTokens: originalTokens,
      savedTokens: 0,
      savedPct: 0,
      applied: false,
      preservedCodeBlocks: codeBlocks.length,
    };
  }

  const savedTokens = Math.max(0, originalTokens - distilledTokens);
  const savedPct = originalTokens > 0 ? Math.round((savedTokens / originalTokens) * 100) : 0;

  return {
    distilledPrompt: distilled,
    originalTokens,
    distilledTokens,
    savedTokens,
    savedPct,
    applied: savedTokens > 0,
    preservedCodeBlocks: codeBlocks.length,
  };
}
