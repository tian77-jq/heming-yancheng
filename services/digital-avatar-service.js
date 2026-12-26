const router = require('./character-router')
const speechText = require('./speech-text-builder')
const voice = require('./voice-service')

const STATES = ['IDLE', 'LISTENING', 'THINKING', 'SPEAKING', 'HAPPY', 'ERROR']
const speakInFlight = new Map()

function prepare(result, question) {
  const answerText = String(result && (result.answerText || result.answer) || '')
  const explicit = result && (result.resolvedCharacter || result.character) && router.CHARACTERS[router.normalize(result.resolvedCharacter || result.character)] ? (result.resolvedCharacter || result.character) : ''
  const legacyHint = result && result.agent && result.agent.id
  const character = router.get(explicit || router.select(question, legacyHint))
  return Object.assign({}, result, { answerText, speakText: result && result.speakText || speechText.build(answerText, character), character: character.id, resolvedCharacter: character.id, answerCharacter: character.id, voiceCharacter: character.id, uiCharacter: character.id, agent: router.toAgent(character.id), characterProfile: character, emotion: result && result.emotion || 'friendly', action: result && result.action || 'SPEAK', avatarState: 'IDLE', ttsMode: 'GUIDE_AUDIO', ttsAvailable: true })
}

function speak(payload) {
  const value = payload || {}
  const text = value.speakText || value.answerText || ''
  const character = value.character || 'shaHu'
  const key = `${character}|${text}`
  if (speakInFlight.has(key)) return speakInFlight.get(key)
  const request = voice.synthesize(text, character, { assetId: value.voiceAssetId || '' }).then(result => {
    return Object.assign({}, value, {
      ttsMode: 'GUIDE_AUDIO',
      ttsAvailable: true,
      audio: { url: result.audio, fileId: result.audioFileId || '' },
      voiceCharacter: result.character || character,
      voiceProvider: result.provider || 'prebuilt-guide',
      voiceAssetId: result.assetId || value.voiceAssetId || '',
      subtitles: result.subtitles || [],
      avatarState: 'SPEAKING',
      voiceReason: ''
    })
  }).catch(error => {
    console.warn('[VOICE][SYNTH_FAIL]', { code: error && error.code || 'TTS_FAILED', message: error && error.message || '' })
    return Object.assign({}, value, {
      ttsMode: 'CAPTION_ONLY',
      ttsAvailable: false,
      audio: '',
      voiceCharacter: character,
      avatarState: 'HAPPY',
      voiceReason: error && error.code || 'TTS_FAILED',
      voiceError: error && error.message || ''
    })
  }).finally(() => speakInFlight.delete(key))
  speakInFlight.set(key, request)
  return request
}

module.exports = { STATES, prepare, speak }