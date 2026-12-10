import { defineConfig, type Plugin } from 'vite'
import JavaScriptObfuscator from 'javascript-obfuscator'
import { resolve } from 'node:path'

// Light obfuscation for the concept preview: names and strings are hidden,
// but no control-flow flattening, so the animation code stays fast.
const obfuscate = (): Plugin => ({
  name: 'obfuscate',
  apply: 'build',
  // Runs on the final bundle, after chunk file names are filled in, so dynamic imports keep working.
  generateBundle(_, bundle) {
    for (const chunk of Object.values(bundle)) {
      if (chunk.type !== 'chunk' || chunk.moduleIds.some((id) => id.includes('node_modules/three'))) continue
      chunk.code = obfuscateCode(chunk.code)
    }
  },
})

function obfuscateCode(code: string) {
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
      reservedStrings: ['^\\./', '\\.js$'],
    })
    return out.getObfuscatedCode()
}

export default defineConfig({
  base: './',
  plugins: process.env.NO_OBF ? [] : [obfuscate()],
  build: {
    sourcemap: false,
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        tours: resolve(__dirname, 'tours.html'),
        tour: resolve(__dirname, 'tour.html'),
        places: resolve(__dirname, 'places.html'),
        place: resolve(__dirname, 'place.html'),
        planner: resolve(__dirname, 'planner.html'),
        options: resolve(__dirname, 'options.html'),
        cancel: resolve(__dirname, 'cancel.html'),
        faq: resolve(__dirname, 'faq.html'),
        blog: resolve(__dirname, 'blog.html'),
        post: resolve(__dirname, 'post.html'),
        apply: resolve(__dirname, 'apply.html'),
        contract: resolve(__dirname, 'contract.html'),
        contact: resolve(__dirname, 'contact.html'),
        about: resolve(__dirname, 'about.html'),
        privacy: resolve(__dirname, 'privacy.html'),
        legal: resolve(__dirname, 'legal.html'),
      },
    },
  },
})
