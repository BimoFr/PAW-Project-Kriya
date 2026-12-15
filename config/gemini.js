const { GoogleGenAI } = require('@google/genai');

const PRIMARY_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

function getCandidateModels() {
  const list = [PRIMARY_MODEL, ...FALLBACK_MODELS].filter(Boolean);
  return [...new Set(list)];
}

async function generateGeminiText({ systemPrompt, userPrompt, temperature = 0.3 }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Uji 4A: Validasi jika GEMINI_API_KEY kosong / tidak tersedia di .env
  if (!apiKey) {
    const err = new Error('Konfigurasi layanan AI belum tersedia. Silakan hubungi pengelola.');
    err.status = 503;
    err.code = 'AI_CONFIG_MISSING';
    throw err;
  }

  // Opsi bantu untuk simulasi Uji 4B (kuota habis) saat praktikum
  if (process.env.SIMULATE_AI_QUOTA_ERROR === 'true') {
    const err = new Error('Kuota layanan AI sedang mencapai batas. Silakan coba beberapa saat lagi.');
    err.status = 429;
    err.code = 'AI_QUOTA_EXCEEDED';
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = getCandidateModels();
  let lastMappedError = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const modelName = modelsToTry[i];
    const startTime = Date.now();

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature,
        },
      });

      const latencyMs = Date.now() - startTime;
      const usage = response.usageMetadata || {};
      const text = (response.text || '').trim();

      if (!text) {
        const emptyErr = new Error('Asisten AI tidak mengembalikan jawaban. Silakan ulangi pertanyaan.');
        emptyErr.status = 502;
        emptyErr.code = 'AI_EMPTY_RESPONSE';
        throw emptyErr;
      }

      console.log(
        `[Gemini AI] model=${modelName} | latency=${latencyMs} ms | ` +
        `input=${usage.promptTokenCount ?? '-'} | output=${usage.candidatesTokenCount ?? '-'} | total=${usage.totalTokenCount ?? '-'}`
      );

      return {
        text,
        latencyMs,
        model: modelName,
        usage: {
          promptTokens: usage.promptTokenCount ?? null,
          completionTokens: usage.candidatesTokenCount ?? null,
          totalTokens: usage.totalTokenCount ?? null,
        },
      };
    } catch (error) {
      // Jika error sudah kita klasifikasikan sendiri sebelumnya, jangan ditimpa
      if (error && error.code && error.status) {
        throw error;
      }

      const rawMsg = String(error?.message || '');
      const status = Number(
        error?.status ||
        error?.statusCode ||
        error?.error?.code ||
        0
      );

      console.error(`[Gemini SDK Error | model=${modelName} | status=${status || '-'}]:`, rawMsg);

      // Tangani batas kuota / rate limit (429 RESOURCE_EXHAUSTED)
      if (status === 429 || rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.toLowerCase().includes('quota')) {
        const quotaErr = new Error('Kuota layanan AI sedang penuh. Silakan coba beberapa saat lagi.');
        quotaErr.status = 429;
        quotaErr.code = 'AI_QUOTA_EXCEEDED';
        lastMappedError = quotaErr;
        continue;
      }

      // Tangani API key tidak valid (401 / 403 / API_KEY_INVALID) tanpa membocorkan key
      if (status === 401 || status === 403 || rawMsg.includes('API_KEY_INVALID') || rawMsg.toLowerCase().includes('api key not valid')) {
        const authErr = new Error('Autentikasi layanan AI gagal. Periksa konfigurasi server.');
        authErr.status = 503;
        authErr.code = 'AI_AUTH_ERROR';
        throw authErr;
      }

      // Jika model tidak ditemukan (404), coba kandidat model berikutnya
      if (status === 404 || rawMsg.includes('404') || rawMsg.toLowerCase().includes('not found')) {
        const notFoundErr = new Error('Model AI yang dikonfigurasi tidak tersedia.');
        notFoundErr.status = 502;
        notFoundErr.code = 'AI_MODEL_NOT_FOUND';
        lastMappedError = notFoundErr;
        continue;
      }

      const upstreamErr = new Error('Layanan AI sedang tidak dapat dihubungi. Silakan coba lagi nanti.');
      upstreamErr.status = 502;
      upstreamErr.code = 'AI_UPSTREAM_ERROR';
      lastMappedError = upstreamErr;
    }
  }

  throw lastMappedError || Object.assign(
    new Error('Layanan AI sedang tidak dapat dihubungi. Silakan coba lagi nanti.'),
    { status: 502, code: 'AI_UPSTREAM_ERROR' }
  );
}

module.exports = { generateGeminiText };