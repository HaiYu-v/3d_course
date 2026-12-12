export interface SpeechRecognitionResultCallback {
  (transcript: string, isFinal: boolean): void
}

interface SpeechRecognitionInstance {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance

export function isWebSpeechSupported(): boolean {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition)
}

export function createSpeechRecognizer(
  onResult: SpeechRecognitionResultCallback,
  lang = 'zh-CN'
): SpeechRecognitionInstance | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition
  if (!Ctor) return null

  const recognition = new Ctor()
  recognition.lang = lang
  recognition.continuous = false
  recognition.interimResults = true
  recognition.onresult = (event) => {
    const last = event.results[event.results.length - 1]
    if (last && last[0]) {
      onResult(last[0].transcript, last.isFinal)
    }
  }
  return recognition
}
