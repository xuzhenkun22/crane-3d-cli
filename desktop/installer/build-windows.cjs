const fs = require('node:fs/promises')
const path = require('node:path')
const { Arch, Packager, Platform } = require('app-builder-lib')
const { build: { productName }, version } = require('../../package.json')
const { checkExecutableMetadata } = require('./check-metadata.cjs')

async function main(output) {
  if (!output) throw new Error('No Windows output directory was provided.')
  const mac = process.env.CRANE_INSTALLER_TARGET_MAC
  if (mac?.length !== 12 || !/^[0-9A-F][02468ACE][0-9A-F]{10}$/.test(mac) || mac === '000000000000') {
    throw new Error('No valid target MAC address. Use npm run desktop:package.')
  }
  const packager = new Packager({
    targets: Platform.WINDOWS.createTarget(['nsis'], Arch.x64),
    publish: 'never',
    config: { directories: { output } },
  })
  // Do not let electron-builder discover the repository through .git/config.
  await packager.build({ user: '', project: '' })

  for (const executable of [
    path.join(output, `Crane-3D-Setup-${version}-x64.exe`),
    path.join(output, 'win-unpacked', `${productName}.exe`),
  ]) {
    checkExecutableMetadata(await fs.readFile(executable))
  }
}

main(process.argv[2]).catch((error) => {
  console.error(error)
  process.exitCode = 1
})
