import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  sarvamDocumentParseResponseSchema,
  sarvamDocumentResultsResponseSchema,
  sarvamDocumentStatusResponseSchema,
} from '../src/schemas/document.schema.js';

// Sample shapes follow the response types of the official `sarvamai` SDK (1.1.25).
test('accepts additive provider fields and drops them', () => {
  const parse = sarvamDocumentParseResponseSchema.parse({
    $schema: 'https://api.sarvam.ai/doc-ai/schemas/PublicJobBody.json',
    job_id: 'job-1',
    run_id: 'run-1',
    status: 'pending',
  });
  assert.deepEqual(Object.keys(parse).sort(), ['job_id', 'run_id', 'status']);

  const status = sarvamDocumentStatusResponseSchema.parse({
    $schema: 'x',
    job_id: 'job-1',
    run_id: 'run-1',
    status: 'failed',
    results_url: '/results',
    usage: { pages_total: 1, pages_selected: 1 },
    created_at: 'now',
    updated_at: 'now',
    documents: [
      {
        status: 'failed',
        error: { code: 'OCR_FAILED', message: 'No text', retryable: true, doc_url: 'x' },
      },
    ],
  });
  assert.equal('results_url' in status, false);
  assert.equal('doc_url' in (status.documents?.[0]?.error ?? {}), false);
});

test('accepts result blocks without a block_id and still checks field types', () => {
  const body = {
    $schema: 'x',
    type: 'digitise',
    job_id: 'job-1',
    status: 'completed',
    documents: [{ pages: [{ page_num: 1, blocks: [{ text: 'hello' }] }] }],
  };
  assert.equal(sarvamDocumentResultsResponseSchema.safeParse(body).success, true);
  assert.equal(
    sarvamDocumentResultsResponseSchema.safeParse({ ...body, documents: 'nope' }).success,
    false,
  );
});
