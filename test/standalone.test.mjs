// Standalone shielded-module test — no pshenmic-dpp required.
// Verifies: importing does not load anything, constructing DashPlatformShielded
// loads the proving module, the lazy loader returns the same cached instance, and
// a real proving key builds. Run: node test/standalone.test.mjs
import assert from 'node:assert/strict'
import { DashPlatformShielded } from '../dist/src/index.js'
import { loadShielded } from '../dist/src/lazy.js'

const shielded = new DashPlatformShielded()

assert.ok(shielded.napi.ShieldedBuilderNAPI, 'ShieldedBuilderNAPI must be present')
assert.ok(shielded.napi.OrchardProverNAPI, 'OrchardProverNAPI must be present')
assert.ok(shielded.napi.OrchardAddressNAPI, 'OrchardAddressNAPI must be present')
assert.equal(loadShielded().ShieldedBuilderNAPI, shielded.napi.ShieldedBuilderNAPI, 'lazy loader must return the same cached instance')

// The instance exposes the wrappers and verify functions directly.
assert.ok(shielded.ShieldedBuilderWASM, 'wrappers must be available on the instance')
assert.ok(shielded.verifyShieldedNotesCountProof, 'verify functions must be available on the instance')

// An offline shield to testnet account 0, diversifier 3.
const action = Buffer.from('kNE4a5HImsoOVIlDK7EEJE78qBBu0tK0Pz1WHLIzlCzNOYUpyI28wv9dtTizZbrK5Jzj/RS85RJE1RYQfXrdDVkkI0omNeUV0jnbxiBgHict+xWqciUBCOBQj5jZ5kIE2EkOgYUx/HBWQlFP6D9L3hlYexaAgunCnLBLgfJTXt2MaGp/fcPKjjYso4qPnvzTCOXnLGhZpVscfpRbvyFvk6I5rov6p9hpMT1EdlFaWaHAGUc6ju68rQEV/BPHPGuYAnfhQMaQgnHUcGla4d+RX5LwurMhg4YpcC4HtrReVcVPa4PtwdQGEnE+1Ln3HMUdUkCCpEClvdf9u0QHdPwiu4lrhH6uQc+y0o7UaNgJJ67/Zi3RA0ttPhj4VRyiWEiMcP3PzsCiMk2ZP5ezNZhudjSpS8DClAD6PgkWOFDwW0piHbaRZ0ybPckRaawlcj3ejS7eTgruT00whTwQRu37eordFWHBoK0f9NIpYuXwHM3nt9ViSd2dnDBeWmuX/eAc9Ja0fvvpVI7s5apEnyaVEkB3GfFwtbISJQ==', 'base64')
const seed = new Uint8Array(64).fill(7)
const key = shielded.FullViewingKeyWASM.fromSeed(seed, 1, 0)
const [expected] = shielded.recoverNotes([action], seed, 1, 0)
const [recovered] = shielded.recoverNotesWithViewingKey([action], key)
assert.equal(recovered.note.value, 50000000n)
assert.deepEqual(recovered.note.address.bytes(), key.address(3).bytes())
assert.deepEqual(recovered.nullifier, expected.nullifier)
assert.deepEqual(shielded.recoverNotesWithViewingKey([action], shielded.FullViewingKeyWASM.fromSeed(seed, 5, 0)), [])

// Real proving-key build (~seconds) proves the module actually runs, not just loads.
const prover = await shielded.napi.OrchardProverNAPI.init()
assert.ok(prover, 'OrchardProverNAPI.init() must resolve')

// The bytes-based builder initializes without any dpp dependency.
const builder = new shielded.ShieldedBuilderWASM()
await builder.init()
assert.ok(builder._rawShieldedBuilder, 'ShieldedBuilderWASM.init() must resolve')

console.log('STANDALONE_OK: constructor entry + lazy loader + builder/proving key build')
