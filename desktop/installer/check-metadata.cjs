const path = require('node:path')
const asar = require('@electron/asar')

const privateMetadata = /(?:\bcrane-3d-cli\b|xu[\s._-]*zhen[\s._-]*kun|xuzhen~\d|徐振坤)/i
const githubMetadata = /(?:\bgithub\.(?:com|io)\b|\bgithubusercontent\.com\b)/i
const metadataKeys = ['repository', 'homepage', 'bugs', 'contributors', 'maintainers', 'funding', 'gitHead', 'publishConfig']
const allowedFiles = /^(?:package\.json|desktop\/(?:main|preload)\.cjs|dist\/(?:index\.html|mark\.svg|assets\/[^/]+\.(?:js|css)))$/

function containsMetadata(buffer, pattern) {
  return pattern.test(buffer.toString('utf8')) || pattern.test(buffer.toString('utf16le')) ||
    pattern.test(buffer.subarray(1).toString('utf16le'))
}

function checkExecutableMetadata(buffer) {
  // Includes the PE certificate table. Unrelated third-party references in the Electron runtime are allowed.
  if (containsMetadata(buffer, privateMetadata)) {
    throw new Error('Project origin or private metadata found in the Windows executable.')
  }
}

async function checkMetadata(context) {
  const archive = path.join(context.appOutDir, 'resources', 'app.asar')
  const entries = asar.listPackage(archive).map((entry) => entry.replace(/\\/g, '/').replace(/^\//, ''))
  for (const entry of entries) {
    const archivePath = path.normalize(entry)
    if (asar.statFile(archive, archivePath).files) continue
    if (!allowedFiles.test(entry)) {
      throw new Error('Unexpected application file in the distributable archive.')
    }
    const file = asar.extractFile(archive, archivePath)
    if (containsMetadata(file, privateMetadata) || containsMetadata(file, githubMetadata)) {
      throw new Error(`Project origin or private metadata found in packaged file: ${entry}`)
    }
  }
  const metadata = JSON.parse(asar.extractFile(archive, 'package.json').toString('utf8'))
  if (metadata.author !== '南极之光' || metadataKeys.some((key) => Object.hasOwn(metadata, key))) {
    throw new Error('Unexpected publisher or repository metadata in packaged package.json.')
  }
}

module.exports = checkMetadata
module.exports.checkExecutableMetadata = checkExecutableMetadata
