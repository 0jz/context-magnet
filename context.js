import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, basename } from 'node:path'
import { promisify } from 'node:util'
import createTorrent from 'create-torrent'
import parseTorrent from 'parse-torrent'

export async function snapshot(folder) {
  const files = (await readdir(folder, { withFileTypes: true }))
    .filter(f => f.isFile() && f.name.endsWith('.md'))
    .map(f => f.name).sort()
  if (!files.length) throw Error('No Markdown files found')
  const notes = []
  for (const file of files) {
    const body = await readFile(join(folder, file), 'utf8')
    notes.push({ file, body: body.replace(/\r\n/g, '\n') })
  }
  return Buffer.from(JSON.stringify({ version: 1, notes }))
}

export async function identify(data, name) {
  const torrent = await promisify(createTorrent)(data, {
    name, announceList: [], creationDate: new Date(1000)
  })
  const { infoHash } = await parseTorrent(torrent)
  return { torrent, magnet: 'magnet:?xt=urn:btih:' + infoHash + '&dn=' + encodeURIComponent(name) }
}

export async function search(data, name, link, query) {
  const expected = await parseTorrent(link)
  const { magnet } = await identify(data, name)
  if ((await parseTorrent(magnet)).infoHash !== expected.infoHash) {
    throw Error('Snapshot does not match magnet')
  }
  const { version, notes } = JSON.parse(data)
  if (version !== 1) throw Error('Unsupported snapshot version')
  return notes.filter(n => n.body.toLowerCase().includes(query.toLowerCase()))
}

if (import.meta.main) {
  const [command, input, arg, query] = process.argv.slice(2)
  if (command === 'pack' && input && /^[a-zA-Z0-9_-]+$/.test(arg ?? '')) {
    const name = arg + '.context.json'
    const data = await snapshot(input)
    const { torrent, magnet } = await identify(data, name)
    await writeFile(name, data)
    await writeFile(name + '.torrent', torrent)
    console.log(magnet)
  } else if (command === 'search' && input && arg && query) {
    console.log(JSON.stringify(await search(await readFile(input), basename(input), arg, query), null, 2))
  } else {
    throw Error('Usage: pack <folder> <label> | search <snapshot> <magnet> <phrase>')
  }
}
