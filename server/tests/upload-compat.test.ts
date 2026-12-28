import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { connect, type AddressInfo } from 'node:net';
import { readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { SarvamService } from '../src/services/sarvam.service.js';
import { detectAudioFormat } from '../src/schemas/transcription.schema.js';
import { parsePdfPageCount } from '../src/schemas/document.schema.js';
import {
  clearDocumentTempDir,
  clearTranscriptionTempDir,
  createTestLogger,
  createWavBuffer,
  makeTestConfig,
  postMultipart,
  sarvamDocumentParseSuccessBody,
  sarvamTranscriptionSuccessBody,
  startMockSarvam,
  startTestApp,
  type CapturedSarvamRequest,
} from './helpers.js';
import type { AppConfig } from '../src/config/env.js';

// Synthetic files made with ffmpeg, reportlab and qpdf. Compiled tests run from dist/tests.
const FIXTURES = fileURLToPath(new URL('../../tests/fixtures/', import.meta.url));
const fixture = (name: string) => readFile(join(FIXTURES, name));
const AUDIO_ROUTE = '/api/ai/transcribe-audio';
const DOCUMENT_ROUTE = '/api/ai/parse-document';
const AUDIO_DIR = join(tmpdir(), 'scamsaathi-transcription');
const DOCUMENT_DIR = join(tmpdir(), 'scamsaathi-document');
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function reset() {
  await clearTranscriptionTempDir();
  await clearDocumentTempDir();
}

async function list(dir: string): Promise<string[]> {
  return readdir(dir).catch(() => []);
}

/** Waits briefly, because removal runs as the response closes. */
async function assertNoTempFiles(label = '') {
  let left: string[] = [];
  for (let i = 0; i < 40; i += 1) {
    left = [...(await list(AUDIO_DIR)), ...(await list(DOCUMENT_DIR))];
    if (left.length === 0) return;
    await sleep(25);
  }
  assert.fail(`${label}: temporary files left behind: ${left.join(', ')}`);
}

async function assertAlive(baseUrl: string) {
  assert.equal((await fetch(`${baseUrl}/api/health`)).status, 200);
}

async function setup(overrides: Partial<AppConfig> = {}, status?: number) {
  await reset();
  const mock = await startMockSarvam((req, res) => {
    const audio = req.url === '/speech-to-text';
    res.writeHead(status ?? 200, { 'Content-Type': 'application/json' });
    res.end(status ? '{}' : audio ? sarvamTranscriptionSuccessBody() : sarvamDocumentParseSuccessBody());
  });
  const app = await startTestApp(makeTestConfig({ sarvamBaseUrl: mock.url, ...overrides }));
  return { mock, app, close: async () => { await app.close(); await mock.close(); } };
}

interface Upload {
  bytes: Buffer;
  name: string;
  type: string;
  consent?: string;
  field?: string;
  extra?: Record<string, string>;
}

function send(baseUrl: string, route: string, upload: Upload) {
  const isAudio = route === AUDIO_ROUTE;
  return postMultipart(`${baseUrl}${route}`, {
    [upload.field ?? (isAudio ? 'audio' : 'file')]: {
      data: new Blob([new Uint8Array(upload.bytes)], { type: upload.type }),
      filename: upload.name,
    },
    consent: upload.consent ?? 'true',
    ...(isAudio ? {} : { content_type: 'printed' }),
    ...upload.extra,
  });
}

async function sentFile(request: CapturedSarvamRequest): Promise<File> {
  const form = await new Response(new Uint8Array(request.body), {
    headers: { 'content-type': String(request.headers['content-type']) },
  }).formData();
  return form.get('file') as File;
}

const code = (json: unknown) => (json as { error: { code: string } }).error.code;

// [fixture, declared browser type, type expected upstream]
const SUPPORTED: Array<[string, string, string]> = [
  ['tone.wav', 'audio/wav', 'audio/wav'],
  ['tone.wav', 'audio/x-wav', 'audio/wav'],
  ['tone.mp3', 'audio/mpeg', 'audio/mpeg'],
  ['tone-id3.mp3', 'audio/mp3', 'audio/mpeg'],
  ['tone.aac', 'audio/vnd.dlna.adts', 'audio/aac'],
  ['tone.aiff', 'audio/x-aiff', 'audio/aiff'],
  ['tone.opus', 'audio/ogg', 'audio/opus'],
  ['tone.opus', 'application/octet-stream', 'audio/opus'],
  ['tone-opus.ogg', 'audio/ogg; codecs=opus', 'audio/ogg'],
  ['tone-vorbis.ogg', 'audio/ogg', 'audio/ogg'],
  ['tone.flac', 'audio/x-flac', 'audio/flac'],
  ['tone.m4a', 'audio/x-m4a', 'audio/x-m4a'],
  ['tone.m4a', 'audio/mp4', 'audio/x-m4a'],
  ['tone-3gp.m4a', 'audio/x-m4a', 'audio/x-m4a'],
  ['tone.mp4', 'video/mp4', 'audio/mp4'],
  ['tone.amr', 'audio/amr', 'audio/amr'],
  ['tone.wma', 'audio/x-ms-wma', 'audio/x-ms-wma'],
  ['tone.webm', 'video/webm', 'audio/webm'],
];

for (const [name, declared, expected] of SUPPORTED) {
  test(`supported audio: ${name} declared as ${declared}`, async (t) => {
    const s = await setup();
    t.after(s.close);
    const bytes = await fixture(name);
    const response = await send(s.app.baseUrl, AUDIO_ROUTE, { bytes, name, type: declared });
    assert.equal(response.status, 200, response.text);
    const file = await sentFile(s.mock.requests[0]!);
    assert.ok(Buffer.from(await file.arrayBuffer()).equals(bytes));
    assert.equal(file.name, `audio.${name.split('.').pop()}`);
    assert.equal(file.type, expected);
    await assertNoTempFiles(name);
  });
}

test('supported audio: MP3 whose ID3 tag is larger than 64 KB', async (t) => {
  const s = await setup();
  t.after(s.close);
  const size = 100_000;
  const header = Buffer.from([
    0x49, 0x44, 0x33, 3, 0, 0,
    (size >> 21) & 0x7f, (size >> 14) & 0x7f, (size >> 7) & 0x7f, size & 0x7f,
  ]);
  const bytes = Buffer.concat([header, Buffer.alloc(size, 1), await fixture('tone.mp3')]);
  const response = await send(s.app.baseUrl, AUDIO_ROUTE, { bytes, name: 'a.mp3', type: 'audio/mpeg' });
  assert.equal(response.status, 200, response.text);
  assert.ok(Buffer.from(await (await sentFile(s.mock.requests[0]!)).arrayBuffer()).equals(bytes));
});

test('unsupported or mislabelled audio gets a clear error and is never sent', async (t) => {
  const s = await setup();
  t.after(s.close);
  const cases: Array<[string, string, string]> = [
    ['video.avi', 'voice.wav', 'audio/wav'],
    ['audio.mkv', 'voice.webm', 'audio/webm'],
    ['clip.mov', 'voice.mp4', 'video/mp4'],
    ['flac-in-ogg.ogg', 'voice.ogg', 'audio/ogg'],
    ['small.pdf', 'voice.mp3', 'audio/mpeg'],
    ['tone.wav', 'voice.mp3', 'audio/mpeg'], // real WAV renamed to .mp3
    ['tone.wav', 'voice.wav', 'audio/mpeg'], // declared type contradicts the bytes
    ['tone.mp3', 'voice.3gp', 'audio/3gpp'], // extension not supported
  ];
  for (const [source, name, type] of cases) {
    const response = await send(s.app.baseUrl, AUDIO_ROUTE, { bytes: await fixture(source), name, type });
    assert.equal(response.status, 400, `${source} as ${name}: ${response.text}`);
    assert.equal(code(response.json), 'TRANSCRIPTION_UNSUPPORTED_FORMAT');
  }
  assert.equal(s.mock.requests.length, 0);
  await assertNoTempFiles();
  await assertAlive(s.app.baseUrl);
});

test('headerless data is not identified as audio', async () => {
  for (const bytes of [Buffer.alloc(4096), Buffer.from('plain text, not audio'), Buffer.from('ID3')]) {
    assert.equal(await detectAudioFormat(bytes, async () => Buffer.alloc(0)), null);
  }
});

for (const [name, pages] of [
  ['small.pdf', 2],
  ['large.pdf', 3],
  ['large-objstm.pdf', 3],
  ['large-20-pages.pdf', 20],
  ['large-20-pages-objstm.pdf', 20],
] as const) {
  test(`PDF accepted: ${name} (${pages} pages)`, async (t) => {
    const s = await setup();
    t.after(s.close);
    const bytes = await fixture(name);
    assert.equal(bytes.length > 64 * 1024, name.startsWith('large'));
    assert.equal(parsePdfPageCount(bytes), pages);
    const response = await send(s.app.baseUrl, DOCUMENT_ROUTE, { bytes, name, type: 'application/pdf' });
    assert.equal(response.status, 201, response.text);
    assert.ok(Buffer.from(await (await sentFile(s.mock.requests[0]!)).arrayBuffer()).equals(bytes));
    await assertNoTempFiles(name);
  });
}

test('PDF page limit, encrypted, damaged and fake PDFs are rejected', async (t) => {
  const s = await setup();
  t.after(s.close);
  const cases: Array<[Buffer, string]> = [
    [await fixture('large-21-pages.pdf'), 'DOCUMENT_TOO_LONG'],
    [await fixture('large-21-pages-objstm.pdf'), 'DOCUMENT_TOO_LONG'],
    [await fixture('encrypted.pdf'), 'DOCUMENT_INVALID_INPUT'],
    [(await fixture('large-objstm.pdf')).subarray(0, 100), 'DOCUMENT_INVALID_INPUT'],
    [await fixture('tone.wav'), 'DOCUMENT_UNSUPPORTED_FORMAT'],
  ];
  for (const [bytes, expected] of cases) {
    const response = await send(s.app.baseUrl, DOCUMENT_ROUTE, { bytes, name: 'a.pdf', type: 'application/pdf' });
    assert.equal(response.status, 400, response.text);
    assert.equal(code(response.json), expected);
  }
  assert.equal(s.mock.requests.length, 0);
  await assertNoTempFiles();
});

const ROUTES = [
  { route: AUDIO_ROUTE, sample: 'tone.wav', type: 'audio/wav', name: 'a.wav' },
  { route: DOCUMENT_ROUTE, sample: 'large.pdf', type: 'application/pdf', name: 'a.pdf' },
];

for (const r of ROUTES) {
  const good = async (): Promise<Upload> => ({ bytes: await fixture(r.sample), name: r.name, type: r.type });
  const label = r.route.split('/').pop()!;

  test(`cleanup after validation failures: ${label}`, async (t) => {
    const s = await setup({ rateLimitMax: 100 });
    t.after(s.close);
    const big = Buffer.alloc(300_000, 1);
    const cases: Array<[string, Partial<Upload>, number]> = [
      ['missing consent', { consent: 'false' }, 400],
      ['empty file', { bytes: Buffer.alloc(0) }, 400],
      ['bad signature', { bytes: big }, 400],
      ['wrong extension', { bytes: big, name: 'payload.exe' }, 400],
      ['wrong field name', { field: 'other' }, 400],
    ];
    if (r.route === DOCUMENT_ROUTE) cases.push(['bad content_type', { extra: { content_type: 'x' } }, 400]);
    else cases.push(['too long', { bytes: createWavBuffer(31) }, 400]);
    // Repeated, because early rejection previously reset reused connections.
    for (let round = 0; round < 3; round += 1) {
      for (const [what, change, status] of cases) {
        const response = await send(s.app.baseUrl, r.route, { ...(await good()), ...change });
        assert.equal(response.status, status, `${what}: ${response.text}`);
        await assertNoTempFiles(what);
      }
    }
    assert.equal(s.mock.requests.length, 0);
    await assertAlive(s.app.baseUrl);
  });

  test(`cleanup after malformed and oversized uploads: ${label}`, async (t) => {
    const s = await setup({ maxAudioSizeBytes: 1024, maxDocumentSizeBytes: 1024 });
    t.after(s.close);
    const oversized = await send(s.app.baseUrl, r.route, await good());
    assert.equal(oversized.status, 413, oversized.text);
    await assertNoTempFiles('oversized');
    const malformed = await fetch(`${s.app.baseUrl}${r.route}`, {
      method: 'POST',
      headers: { 'content-type': 'multipart/form-data; boundary=x' },
      body: '--x\r\nContent-Disposition: form-data; name="consent"\r\n\r\ntr',
    });
    assert.equal(malformed.status, 400);
    await assertNoTempFiles('malformed');
    await assertAlive(s.app.baseUrl);
  });

  for (const status of [200, 400, 401, 500]) {
    test(`cleanup after provider HTTP ${status}: ${label}`, async (t) => {
      const s = await setup({}, status === 200 ? undefined : status);
      t.after(s.close);
      const response = await send(s.app.baseUrl, r.route, await good());
      assert.ok(status === 200 ? response.status < 300 : response.status >= 500, response.text);
      await assertNoTempFiles();
      await assertAlive(s.app.baseUrl);
    });
  }

  test(`cleanup after timeout and unreachable provider: ${label}`, async (t) => {
    await reset();
    const silent = await startMockSarvam(() => {});
    const slow = await startTestApp(makeTestConfig({ sarvamBaseUrl: silent.url, sarvamTimeoutMs: 200 }));
    const dead = await startTestApp(makeTestConfig());
    t.after(async () => { await slow.close(); await dead.close(); await silent.close(); });
    assert.equal((await send(slow.baseUrl, r.route, await good())).status, 504);
    assert.equal((await send(dead.baseUrl, r.route, await good())).status, 503);
    await assertNoTempFiles();
    await assertAlive(slow.baseUrl);
  });

  test(`cleanup after an unexpected exception, without logging private data: ${label}`, async (t) => {
    await reset();
    const capture = createTestLogger();
    const config = makeTestConfig();
    const broken = new SarvamService({
      apiKey: config.sarvamApiKey,
      baseUrl: config.sarvamBaseUrl,
      model: config.sarvamModel,
      timeoutMs: 1000,
      maxRetries: 0,
      retryBaseDelayMs: 0,
      logger: capture.logger,
    });
    const fail = async (): Promise<never> => { throw new Error('PRIVATE-CONTENT'); };
    broken.transcribeAudio = fail;
    broken.parseDocument = fail;
    const server = createServer(createApp({ config, logger: capture.logger, sarvamService: broken }));
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    t.after(() => { server.closeAllConnections(); server.close(); });
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const upload = await good();
    const response = await send(base, r.route, { ...upload, name: `PRIVATE-NAME.${upload.name.split('.').pop()}` });
    assert.equal(response.status, 500);
    await assertNoTempFiles();
    await assertAlive(base);
    for (const entry of capture.entries) assert.ok(!entry.raw.includes('PRIVATE'), entry.raw);
  });

  for (const phase of ['during upload', 'during the provider call'] as const) {
    test(`cleanup when the client disconnects ${phase}: ${label}`, async (t) => {
      await reset();
      const silent = await startMockSarvam(() => {});
      const app = await startTestApp(makeTestConfig({ sarvamBaseUrl: silent.url, sarvamTimeoutMs: 3000, sarvamMaxRetries: 0 }));
      t.after(async () => { await app.close(); await silent.close(); });
      const upload = await good();
      const field = r.route === AUDIO_ROUTE ? 'audio' : 'file';
      const part = (name: string, value: string) =>
        `--b\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`;
      const body = Buffer.concat([
        Buffer.from(
          part('consent', 'true') +
            (r.route === DOCUMENT_ROUTE ? part('content_type', 'printed') : '') +
            `--b\r\nContent-Disposition: form-data; name="${field}"; filename="${upload.name}"\r\nContent-Type: ${upload.type}\r\n\r\n`,
        ),
        upload.bytes,
        Buffer.from('\r\n--b--\r\n'),
      ]);
      const socket = connect(Number(new URL(app.baseUrl).port), '127.0.0.1');
      await new Promise<void>((resolve) => socket.on('connect', resolve));
      socket.write(
        `POST ${r.route} HTTP/1.1\r\nHost: test\r\nContent-Type: multipart/form-data; boundary=b\r\nContent-Length: ${body.length}\r\n\r\n`,
      );
      socket.write(phase === 'during upload' ? body.subarray(0, Math.floor(body.length / 2)) : body);
      const dir = r.route === AUDIO_ROUTE ? AUDIO_DIR : DOCUMENT_DIR;
      const reached = async () =>
        (await list(dir)).length === 1 && (phase === 'during upload' || silent.requests.length === 1);
      for (let i = 0; i < 80 && !(await reached()); i += 1) await sleep(25);
      assert.ok(await reached(), 'precondition: the temporary file exists');
      socket.destroy();
      // Well inside the provider timeout: removal must follow the disconnect itself.
      await assertNoTempFiles(phase);
      await assertAlive(app.baseUrl);
    });
  }
}
