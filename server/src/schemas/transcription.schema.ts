import { z } from 'zod';

/**
 * Sarvam Saaras v4 speech-to-text transcription schema (Phase 21).
 *
 * Constants mirror the official Saaras v4 documentation (verified 2026-12-27):
 * - POST https://api.sarvam.ai/speech-to-text (multipart/form-data)
 * - model saaras:v4 (default, recommended)
 * - mode transcribe (default, the only mode implemented in this phase)
 * - REST limit: 30 seconds per request
 * - Supported formats: WAV, MP3, AAC, AIFF, OGG, OPUS, FLAC, MP4/M4A, AMR, WMA, WebM
 * - Automatic language detection supported (language_code 'unknown' or omitted)
 *
 * Duration validation note: Node.js built-ins do not include an audio decoder, and no audio
 * decoding dependency was added to keep the dependency surface minimal. Reliable server-side
 * duration validation is therefore implemented only for WAV (via RIFF header parsing, no
 * dependency). For other formats the strongest reliable upload controls are enforced (file
 * size cap, MIME type, extension, magic bytes) and Sarvam itself rejects audio over 30s
 * with HTTP 400, which this backend maps to a safe transcription error.
 */

export const SAARAS_MODEL = 'saaras:v4';
export const SAARAS_MODE = 'transcribe';
export const SAARAS_MAX_DURATION_SECONDS = 30;

/**
 * Conservative upload size cap (25 MB). Well above any 30-second audio clip even at high
 * bitrates, but bounded so oversized uploads are rejected before buffering into memory.
 */
export const TRANSCRIPTION_MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

/** Container families Saaras accepts that can be identified from their bytes. */
export interface AudioFormat {
  id: 'wav' | 'mp3' | 'aac' | 'aiff' | 'ogg' | 'flac' | 'mp4' | 'amr' | 'wma' | 'webm';
  extensions: string[];
  /** MIME types browsers and operating systems declare for this format. */
  mimes: string[];
}

export const SUPPORTED_AUDIO_FORMATS: AudioFormat[] = [
  { id: 'wav', extensions: ['.wav'], mimes: ['audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave'] },
  {
    id: 'mp3',
    extensions: ['.mp3'],
    mimes: ['audio/mpeg', 'audio/mp3', 'audio/mpeg3', 'audio/x-mpeg-3', 'audio/x-mp3', 'audio/x-mpeg'],
  },
  { id: 'aac', extensions: ['.aac'], mimes: ['audio/aac', 'audio/x-aac', 'audio/aacp', 'audio/vnd.dlna.adts'] },
  { id: 'aiff', extensions: ['.aiff', '.aif'], mimes: ['audio/aiff', 'audio/x-aiff'] },
  { id: 'ogg', extensions: ['.ogg', '.opus'], mimes: ['audio/ogg', 'audio/opus', 'audio/x-ogg', 'application/ogg'] },
  { id: 'flac', extensions: ['.flac'], mimes: ['audio/flac', 'audio/x-flac'] },
  {
    id: 'mp4',
    extensions: ['.m4a', '.mp4'],
    mimes: ['audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/mp4a-latm', 'video/mp4'],
  },
  { id: 'amr', extensions: ['.amr'], mimes: ['audio/amr', 'audio/amr-wb'] },
  { id: 'wma', extensions: ['.wma'], mimes: ['audio/wma', 'audio/x-ms-wma', 'video/x-ms-wma', 'video/x-ms-asf'] },
  { id: 'webm', extensions: ['.webm'], mimes: ['audio/webm', 'video/webm'] },
];

/** The type sent to Sarvam, chosen from its documented list by the validated extension. */
export const PROVIDER_AUDIO_MIME: Record<string, string> = {
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.aac': 'audio/aac',
  '.aiff': 'audio/aiff',
  '.aif': 'audio/aiff',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/opus',
  '.flac': 'audio/flac',
  '.m4a': 'audio/x-m4a',
  '.mp4': 'audio/mp4',
  '.amr': 'audio/amr',
  '.wma': 'audio/x-ms-wma',
  '.webm': 'audio/webm',
};

export function isSupportedMime(mime: string): boolean {
  return SUPPORTED_AUDIO_FORMATS.some((f) => f.mimes.includes(mime));
}

export function isSupportedExtension(extension: string): boolean {
  return SUPPORTED_AUDIO_FORMATS.some((f) => f.extensions.includes(extension.toLowerCase()));
}

/** A declared type is only a consistency hint; "unknown" values are left to the byte check. */
export function isCompatibleDeclaredMime(mime: string, format: AudioFormat): boolean {
  const base = mime.split(';')[0]!.trim().toLowerCase();
  return base === '' || base === 'application/octet-stream' || format.mimes.includes(base);
}

const MP4_AUDIO_BRANDS = new Set([
  'M4A ', 'M4B ', 'mp41', 'mp42', 'isom', 'iso2', 'iso4', 'iso5', 'iso6', 'dash', '3gp4', '3gp5', '3gp6',
]);
const WMA_GUID = Buffer.from('3026b2758e66cf11a6d900aa0062ce6c', 'hex');

/** MPEG audio layer III frame header. */
function isMp3Frame(b: Buffer): boolean {
  return (
    b.length >= 4 &&
    b[0] === 0xff &&
    (b[1]! & 0xe0) === 0xe0 &&
    ((b[1]! >> 3) & 3) !== 1 &&
    ((b[1]! >> 1) & 3) === 1 &&
    b[2]! >> 4 !== 0x0f &&
    ((b[2]! >> 2) & 3) !== 3
  );
}

/** AAC ADTS frame header. */
function isAacFrame(b: Buffer): boolean {
  return b.length >= 4 && b[0] === 0xff && (b[1]! & 0xf6) === 0xf0;
}

/**
 * Identifies the audio format from file content. `readAt` is needed because ID3 tags (for
 * example with cover art) can push the first audio frame far beyond the file header.
 */
export async function detectAudioFormat(
  head: Buffer,
  readAt: (offset: number, length: number) => Promise<Buffer>,
): Promise<AudioFormat | null> {
  const format = (id: AudioFormat['id']) => SUPPORTED_AUDIO_FORMATS.find((f) => f.id === id)!;
  const ascii = (start: number, end: number) => head.subarray(start, end).toString('latin1');

  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return format('wav');
  if (ascii(0, 4) === 'FORM' && (ascii(8, 12) === 'AIFF' || ascii(8, 12) === 'AIFC')) return format('aiff');
  if (ascii(0, 4) === 'OggS') {
    const first = ascii(0, 256);
    return first.includes('OpusHead') || first.includes('\x01vorbis') ? format('ogg') : null;
  }
  if (ascii(0, 4) === 'fLaC') return format('flac');
  if (ascii(4, 8) === 'ftyp') {
    const boxEnd = Math.min(head.length >= 4 ? head.readUInt32BE(0) : 0, head.length, 256);
    const brands = [ascii(8, 12)];
    for (let i = 16; i + 4 <= boxEnd; i += 4) brands.push(ascii(i, i + 4));
    return brands.some((brand) => MP4_AUDIO_BRANDS.has(brand)) ? format('mp4') : null;
  }
  if (ascii(0, 6) === '#!AMR\n' || ascii(0, 9) === '#!AMR-WB\n') return format('amr');
  if (head.subarray(0, 16).equals(WMA_GUID)) return format('wma');
  if (head.subarray(0, 4).toString('hex') === '1a45dfa3') {
    return ascii(0, 64).includes('webm') ? format('webm') : null;
  }
  if (ascii(0, 3) === 'ID3' && head.length >= 10) {
    const size = head.subarray(6, 10);
    if (head[3]! < 2 || head[3]! > 4 || size.some((byte) => byte > 0x7f)) return null;
    const tagEnd = 10 + size.reduce((total, byte) => total * 128 + byte, 0) + (head[5]! & 0x10 ? 10 : 0);
    const after = await readAt(tagEnd, 4096);
    // Some writers leave zero padding after the declared tag.
    const start = after.findIndex((byte) => byte !== 0);
    const frame = start < 0 ? Buffer.alloc(0) : after.subarray(start);
    if (isMp3Frame(frame)) return format('mp3');
    return isAacFrame(frame) ? format('aac') : null;
  }
  if (isAacFrame(head)) return format('aac');
  return isMp3Frame(head) ? format('mp3') : null;
}

/**
 * Parses a WAV RIFF header to estimate duration in seconds.
 * Returns null when the header is malformed or not a WAV file.
 * Structure: RIFF chunk (12 bytes) + fmt subchunk + data subchunk.
 * duration = dataChunkByteSize / (sampleRate * channels * bitsPerSample / 8)
 */
export function parseWavDurationSeconds(buffer: Buffer): number | null {
  if (buffer.length < 12) return null;
  const riff = buffer.slice(0, 4).toString('latin1');
  const wave = buffer.slice(8, 12).toString('latin1');
  if (riff !== 'RIFF' || wave !== 'WAVE') return null;

  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.slice(offset, offset + 4).toString('latin1');
    const chunkSize = buffer.readUInt32LE(offset + 4);
    offset += 8;

    if (chunkId === 'data') {
      // data subchunk found; need fmt subchunk for sample rate/channels/bits.
      // Scan earlier for fmt (usually precedes data). Re-scan from 12.
      let fmtOffset = 12;
      let sampleRate = 0;
      let channels = 0;
      let bitsPerSample = 0;
      let fmtFound = false;
      while (fmtOffset + 8 <= buffer.length && fmtOffset < offset) {
        const id = buffer.slice(fmtOffset, fmtOffset + 4).toString('latin1');
        const size = buffer.readUInt32LE(fmtOffset + 4);
        if (id === 'fmt ') {
          if (size >= 16) {
            sampleRate = buffer.readUInt32LE(fmtOffset + 12);
            channels = buffer.readUInt16LE(fmtOffset + 10);
            bitsPerSample = buffer.readUInt16LE(fmtOffset + 22);
            fmtFound = true;
          }
          break;
        }
        fmtOffset += 8 + size;
      }
      if (!fmtFound || sampleRate === 0 || channels === 0 || bitsPerSample === 0) {
        return null;
      }
      const bytesPerSample = (bitsPerSample / 8) * channels;
      if (bytesPerSample === 0) return null;
      return chunkSize / sampleRate / channels / (bitsPerSample / 8);
    }
    offset += chunkSize;
    // Pad byte for odd chunk sizes.
    if (chunkSize % 2 !== 0) offset += 1;
  }
  return null;
}

/** Strict validation of the multipart transcription request fields. */
export const transcribeAudioRequestSchema = z
  .object({
    consent: z.literal(true),
  })
  .strict();

export type TranscribeAudioRequest = z.infer<typeof transcribeAudioRequestSchema>;

/**
 * Strict validation of the Sarvam Saaras v4 /speech-to-text response.
 * Only documented response fields are accepted; raw provider body is never returned.
 */
export const sarvamTranscriptionResponseSchema = z
  .object({
    request_id: z.union([z.string().trim().min(1).max(256), z.null()]),
    transcript: z.string().refine((value) => value.trim().length > 0, {
      message: 'Transcript must not be empty.',
    }),
    language_code: z.union([z.string().trim().min(1).max(16), z.null()]),
    language_probability: z.union([z.number().min(0).max(1), z.null()]).optional(),
  })
  .strict();

export type SarvamTranscriptionResponse = z.infer<typeof sarvamTranscriptionResponseSchema>;

export interface TranscriptionResult {
  transcript: string;
  languageCode: string | null;
  languageProbability: number | null;
  requestId: string | null;
}
