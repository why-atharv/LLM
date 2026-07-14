export type VolumeCallback = (volume: number) => void;
export type AudioChunkCallback = (pcm16Base64: string) => void;

function floatTo16BitPCM(input: Float32Array) {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return output;
}

function downsample(buffer: Float32Array, inputRate: number, outputRate: number) {
  if (outputRate === inputRate) return buffer;
  const ratio = inputRate / outputRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i += 1) result[i] = buffer[Math.floor(i * ratio)] || 0;
  return result;
}

function int16ToBase64(samples: Int16Array) {
  let binary = '';
  const bytes = new Uint8Array(samples.buffer);
  for (let i = 0; i < bytes.byteLength; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function base64PcmToFloat32(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const samples = new Float32Array(bytes.byteLength / 2);
  for (let i = 0; i < samples.length; i += 1) samples[i] = view.getInt16(i * 2, true) / 32768;
  return samples;
}

export class AudioStreamer {
  private inputContext?: AudioContext;
  private outputContext?: AudioContext;
  private stream?: MediaStream;
  private processor?: ScriptProcessorNode;
  private source?: MediaStreamAudioSourceNode;
  private nextPlayTime = 0;
  private onVolume?: VolumeCallback;

  constructor(onVolume?: VolumeCallback) { this.onVolume = onVolume; }

  async startMic(onChunk: AudioChunkCallback) {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    this.inputContext = new AudioContext();
    this.source = this.inputContext.createMediaStreamSource(this.stream);
    this.processor = this.inputContext.createScriptProcessor(4096, 1, 1);
    this.processor.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < input.length; i += 1) sum += input[i] * input[i];
      this.onVolume?.(Math.min(1, Math.sqrt(sum / input.length) * 5));
      const pcm = floatTo16BitPCM(downsample(input, this.inputContext?.sampleRate || 48000, 16000));
      onChunk(int16ToBase64(pcm));
    };
    this.source.connect(this.processor);
    this.processor.connect(this.inputContext.destination);
  }

  stopMic() {
    this.processor?.disconnect();
    this.source?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.inputContext?.close();
    this.processor = undefined; this.source = undefined; this.stream = undefined; this.inputContext = undefined;
    this.onVolume?.(0);
  }

  async playPcm24k(base64: string, onEnded?: () => void) {
    this.outputContext ||= new AudioContext({ sampleRate: 24000 });
    const samples = base64PcmToFloat32(base64);
    const buffer = this.outputContext.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(samples, 0);
    const source = this.outputContext.createBufferSource();
    const gain = this.outputContext.createGain();
    source.buffer = buffer;
    source.connect(gain).connect(this.outputContext.destination);
    const now = this.outputContext.currentTime;
    const start = Math.max(now, this.nextPlayTime);
    source.start(start);
    this.nextPlayTime = start + buffer.duration;
    source.onended = () => onEnded?.();
  }

  interruptPlayback() { this.nextPlayTime = this.outputContext?.currentTime || 0; }

  async close() { this.stopMic(); await this.outputContext?.close(); this.outputContext = undefined; }
}
