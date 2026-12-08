// Reconnaissance vocale hors ligne (Whisper), comme Handy : tout se passe sur l'appareil.
// Le modèle est téléchargé une seule fois, puis gardé en mémoire du navigateur.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
env.backends.onnx.wasm.wasmPaths = new URL('./lib/', self.location.href).href;
env.backends.onnx.wasm.numThreads = 1;
env.useBrowserCache = true;

var asr = null, nom = '';
// Phrases que Whisper invente parfois sur du silence ou du bruit
var FANTOMES = /sous-titr|amara\.org|merci d'avoir regard|abonnez-vous|n'oubliez pas de|♪|^\W*$/i;

self.onmessage = async function (e) {
  var m = e.data;
  try {
    if (m.type === 'charger') {
      if (asr && nom === m.modele) return self.postMessage({ type: 'pret' });
      asr = null; nom = m.modele;
      var vus = {};
      asr = await pipeline('automatic-speech-recognition', 'onnx-community/' + m.modele, {
        dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm',
        progress_callback: function (p) {
          if (p.status === 'progress' && p.total) { vus[p.file] = [p.loaded, p.total];
            var a = 0, b = 0; for (var k in vus) { a += vus[k][0]; b += vus[k][1]; }
            self.postMessage({ type: 'progression', pct: Math.round(100 * a / b), mo: Math.round(b / 1e6) }); }
        }
      });
      self.postMessage({ type: 'pret' });
    } else if (m.type === 'ecrire') {
      if (!asr) return self.postMessage({ type: 'texte', id: m.id, texte: '' });
      var t0 = Date.now();
      var out = await asr(m.audio, { language: 'french', task: 'transcribe' });
      var t = String(out && out.text || '').trim();
      if (FANTOMES.test(t)) t = '';
      self.postMessage({ type: 'texte', id: m.id, texte: t, ms: Date.now() - t0 });
    }
  } catch (err) {
    self.postMessage({ type: 'erreur', message: String(err && err.message || err) });
  }
};
