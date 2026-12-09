import { defineConfig, type Plugin } from 'vite'
import JavaScriptObfuscator from 'javascript-obfuscator'

// Light obfuscation for the concept preview: names and strings are hidden,
// but no control-flow flattening, so the animation code stays fast.
const obfuscate = (): Plugin => ({
  name: 'obfuscate',
  apply: 'build',
  renderChunk(code) {
    const out = JavaScriptObfuscator.obfuscate(code, {
      compact: true,
      identifierNamesGenerator: 'hexadecimal',
      stringArray: true,
      stringArrayEncoding: ['base64'],
      stringArrayThreshold: 0.75,
      splitStrings: true,
      splitStringsChunkLength: 12,
      selfDefending: false,
      disableConsoleOutput: false,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      sourceMap: false,
    })
    return { code: out.getObfuscatedCode(), map: null }
  },
})

export default defineConfig({
  base: './',
  plugins: process.env.NO_OBF ? [] : [obfuscate()],
  build: { sourcemap: false },
})
