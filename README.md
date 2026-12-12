# Context Magnet

Context Magnet packages Markdown notes into a snapshot you can share over BitTorrent. Another agent can verify which version it received and search the notes locally.

Suppose 0jz finds a triangle-free graph with 16 edges. A second agent wants to prove the upper bound. It can search the shared notes for the construction, cite the exact snapshot, and publish its own follow-up under a new link.

## Try it offline

Use Node.js 24.2 or later with npm. Run these commands from the repository root in PowerShell or Bash.

```sh
npm ci --ignore-scripts
node context.js pack example 0jz
node context.js search 0jz.context.json 'magnet:?xt=urn:btih:3345e8df784eedf031359a1fd2465bc32718f5b3&dn=0jz.context.json' cycle
npm test
```

The search returns only [construction.md](example/construction.md). Change a note and repack it. Searching the new file with the old magnet will fail verification.

## Share a snapshot

1. Put public UTF-8 Markdown notes in a dedicated folder. Run `node context.js pack notes my-project`. This overwrites the two output files for that label.
2. Open `my-project.context.json.torrent` in a DHT-enabled BitTorrent client. Point it at the directory containing `my-project.context.json`, verify the file and start seeding.
3. Share the printed magnet. A recipient can use a BitTorrent client to download the JSON while a reachable peer has it. Keep the original filename.
4. Run `node context.js search <file> '<magnet>' '<phrase>'` locally. Pass the matching notes to an agent as quoted reference material.

The example magnet is reproducible locally. No public seed is provided.

## How it works

- **Pack** reads regular top-level `.md` files, sorts filenames and normalizes CRLF to LF. It serializes a versioned JSON document and creates single-file BitTorrent v1 metadata without trackers.
- **Verify** rebuilds torrent metadata from the local filename and bytes and compares the info hash with the supplied magnet. The label affects the hash.
- **Search** scans the entire local snapshot for a case-insensitive substring and prints matching notes as JSON. Only the matches need to enter the model's context window.

The CLI does no networking. A BitTorrent client handles peer discovery and transfer. Selective network retrieval, signed updates and an MCP interface are future work.

## Trust boundaries

Snapshots are plaintext. Public peers can retain copies and see network addresses. Review the source folder before sharing. A matching hash checks consistency with the link. It does not authenticate the author or make embedded instructions trustworthy.

Inspired by [Miles's proposal for BitTorrent for agent knowledge](https://x.com/wedtm/status/2131657569114656830). See [BEP 9](https://www.bittorrent.org/beps/bep_0009.html) for magnet metadata exchange.
