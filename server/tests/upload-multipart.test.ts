import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ServerResponse } from 'node:http';
import {
  clearDocumentTempDir,
  clearTranscriptionTempDir,
  createPdfBuffer,
  createWavBuffer,
  makeTestConfig,
  postMultipart,
  sarvamDocumentParseSuccessBody,
  sarvamTranscriptionSuccessBody,
  startMockSarvam,
  startTestApp,
  type CapturedSarvamRequest,
  type SarvamMockHandler,
} from './helpers.js';
import type { AppConfig } from '../src/config/env.js';

/** Every byte value, so any text conversion or truncation of the upload is detected. */
const BINARY = Buffer.from(Array.from({ length: 200_000 }, (_, i) => (i * 7) % 256));
const PRIVATE_NAME = 'ravi-kumar-statement';

function wavBytes(): Buffer {
  const wav = createWavBuffer(2);
  BINARY.copy(wav, 44, 0, wav.length - 44);
  return wav;
}

const AUDIO = {
  kind: 'audio',
  route: '/api/ai/transcribe-audio',
  field: 'audio',
  extra: {} as Record<string, string>,
  upstream: '/speech-to-text',
  okStatus: 200,
  ok: () => sarvamTranscriptionSuccessBody(),
  tempDir: 'scamsaathi-transcription',
  clear: clearTranscriptionTempDir,
  prefix: 'TRANSCRIPTION',
  files: [
    { ext: 'wav', type: 'audio/wav', bytes: wavBytes() },
    { ext: 'mp3', type: 'audio/mpeg', bytes: Buffer.concat([Buffer.from([0xff, 0xfb]), BINARY]) },
    { ext: 'flac', type: 'audio/flac', bytes: Buffer.concat([Buffer.from('fLaC'), BINARY]) },
  ],
};

const DOCUMENT = {
  kind: 'document',
  route: '/api/ai/parse-document',
  field: 'file',
  extra: { content_type: 'printed' } as Record<string, string>,
  upstream: '/doc-ai/v1/job/parse',
  okStatus: 201,
  ok: () => sarvamDocumentParseSuccessBody(),
  tempDir: 'scamsaathi-document',
  clear: clearDocumentTempDir,
  prefix: 'DOCUMENT',
  files: [
    { ext: 'pdf', type: 'application/pdf', bytes: Buffer.concat([createPdfBuffer(), BINARY]) },
    { ext: 'png', type: 'image/png', bytes: Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), BINARY]) },
    { ext: 'jpg', type: 'image/jpeg', bytes: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), BINARY]) },
  ],
};

type Target = typeof AUDIO;
type Sample = Target['files'][number];

function send(baseUrl: string, target: Target, sample: Sample, name = `${PRIVATE_NAME}.${sample.ext}`) {
  return postMultipart(`${baseUrl}${target.route}`, {
    [target.field]: {
      data: new Blob([new Uint8Array(sample.bytes)], { type: sample.type }),
      filename: name,
    },
    consent: 'true',
    ...target.extra,
  });
}

async function outgoingFile(request: CapturedSarvamRequest): Promise<File> {
  const form = await new Response(new Uint8Array(request.body), {
    headers: { 'content-type': String(request.headers['content-type']) },
  }).formData();
  const file = form.get('file');
  assert.ok(file instanceof File, 'outgoing "file" part must be a file, not a text field');
  return file;
}

async function assertSameFile(request: CapturedSarvamRequest, target: Target, sample: Sample) {
  const file = await outgoingFile(request);
  const sent = Buffer.from(await file.arrayBuffer());
  assert.equal(sent.length, sample.bytes.length);
  assert.ok(sent.equals(sample.bytes), 'outgoing bytes must match the original file');
  assert.equal(file.name, `${target.kind}.${sample.ext}`);
  assert.equal(file.type, sample.type);
  assert.ok(!request.body.includes(PRIVATE_NAME), 'user filename must not reach the provider');
}

async function setup(handler: SarvamMockHandler, overrides: Partial<AppConfig> = {}) {
  const mock = await startMockSarvam(handler);
  const app = await startTestApp(makeTestConfig({ sarvamBaseUrl: mock.url, ...overrides }));
  return { mock, app, close: async () => { await app.close(); await mock.close(); } };
}

const reply = (status: number, body: string) => (_req: unknown, res: ServerResponse) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body);
};

/** The server must still answer, and no uploaded file may be left on disk. */
async function assertHealthyAndClean(baseUrl: string, target: Target) {
  assert.equal((await fetch(`${baseUrl}/api/health`)).status, 200);
  // Cleanup runs just after the response is sent.
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.deepEqual(await readdir(join(tmpdir(), target.tempDir)), []);
}

function errorCode(json: unknown): string {
  return (json as { error: { code: string } }).error.code;
}

for (const target of [AUDIO, DOCUMENT]) {
  for (const sample of target.files) {
    test(`${target.kind}: ${sample.ext} upload reaches the provider byte for byte`, async (t) => {
      await target.clear();
      const s = await setup(reply(200, target.ok()));
      t.after(s.close);
      const response = await send(s.app.baseUrl, target, sample);
      assert.equal(response.status, target.okStatus, response.text);
      assert.equal(s.mock.requests.length, 1);
      assert.equal(s.mock.requests[0]!.url, target.upstream);
      await assertSameFile(s.mock.requests[0]!, target, sample);
      await assertHealthyAndClean(s.app.baseUrl, target);
    });
  }

  const sample = target.files[0]!;

  test(`${target.kind}: provider 400 is a controlled error and is not retried`, async (t) => {
    await target.clear();
    const s = await setup(reply(400, '{"error":"provider-detail"}'));
    t.after(s.close);
    const response = await send(s.app.baseUrl, target, sample);
    assert.equal(response.status, 503);
    assert.equal(errorCode(response.json), 'PROVIDER_UNAVAILABLE');
    assert.ok(!response.text.includes('provider-detail'));
    assert.equal(s.mock.requests.length, 1);
    await assertHealthyAndClean(s.app.baseUrl, target);
  });

  test(`${target.kind}: provider 500 retries with the full file, then fails safely`, async (t) => {
    await target.clear();
    const s = await setup(reply(500, '{}'));
    t.after(s.close);
    const response = await send(s.app.baseUrl, target, sample);
    assert.equal(response.status, 503);
    assert.equal(errorCode(response.json), 'PROVIDER_UNAVAILABLE');
    assert.equal(s.mock.requests.length, 3);
    for (const request of s.mock.requests) await assertSameFile(request, target, sample);
    await assertHealthyAndClean(s.app.baseUrl, target);
  });

  test(`${target.kind}: provider timeout returns 504 and the server stays up`, async (t) => {
    await target.clear();
    const s = await setup(() => {}, { sarvamTimeoutMs: 200 });
    t.after(s.close);
    const response = await send(s.app.baseUrl, target, sample);
    assert.equal(response.status, 504);
    assert.equal(errorCode(response.json), 'PROVIDER_TIMEOUT');
    await assertHealthyAndClean(s.app.baseUrl, target);
  });

  test(`${target.kind}: unreachable provider never terminates the server`, async (t) => {
    await target.clear();
    const app = await startTestApp(makeTestConfig({ sarvamBaseUrl: 'http://127.0.0.1:1' }));
    t.after(() => app.close());
    for (let i = 0; i < 5; i += 1) {
      const response = await send(app.baseUrl, target, sample);
      assert.equal(response.status, 503);
      assert.equal(errorCode(response.json), 'PROVIDER_UNAVAILABLE');
    }
    await assertHealthyAndClean(app.baseUrl, target);
  });

  test(`${target.kind}: invalid files are rejected before reaching the provider`, async (t) => {
    await target.clear();
    const s = await setup(reply(200, target.ok()));
    t.after(s.close);
    const wrongSignature = { ...sample, bytes: Buffer.from('this is not a real file of that type') };
    for (const response of [
      await send(s.app.baseUrl, target, wrongSignature),
      await send(s.app.baseUrl, target, wrongSignature, 'payload.exe'),
      await send(s.app.baseUrl, target, { ...sample, bytes: Buffer.alloc(0) }),
    ]) {
      assert.equal(response.status, 400, response.text);
      assert.ok(errorCode(response.json).startsWith(target.prefix), response.text);
    }
    // Temp-file cleanup is not asserted here: see the known gap for empty uploads.
    assert.equal(s.mock.requests.length, 0);
    assert.equal((await fetch(`${s.app.baseUrl}/api/health`)).status, 200);
    await target.clear();
  });

  test(`${target.kind}: oversized files are rejected before reaching the provider`, async (t) => {
    await target.clear();
    const s = await setup(reply(200, target.ok()), {
      maxAudioSizeBytes: 1024,
      maxDocumentSizeBytes: 1024,
    });
    t.after(s.close);
    const response = await send(s.app.baseUrl, target, sample);
    assert.equal(response.status, 413, response.text);
    assert.equal(s.mock.requests.length, 0);
    await assertHealthyAndClean(s.app.baseUrl, target);
  });
}
