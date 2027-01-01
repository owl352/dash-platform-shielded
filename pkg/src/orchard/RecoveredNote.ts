import type { RecoveredNoteNAPI } from '../../binaries/bindingsTypes.js'
import { shieldedProvider } from '../provider.js'
import type { FullViewingKeyWASM } from './FullViewingKey.js'
import { NoteWASM } from './Note.js'

/** A note recovered from a shielded action by trial-decryption. */
export class RecoveredNoteWASM {
  /** @private **/
  _rawRecoveredNote: RecoveredNoteNAPI

  /** The action's global leaf position in the commitment tree. */
  get index (): number {
    return this._rawRecoveredNote.index
  }

  get note (): NoteWASM {
    return NoteWASM.createFromRawInstance(this._rawRecoveredNote.note)
  }

  get nullifier (): Uint8Array {
    return this._rawRecoveredNote.nullifier
  }

  static createFromRawInstance (rawInstance: RecoveredNoteNAPI): RecoveredNoteWASM {
    const instance: RecoveredNoteWASM = Object.create(RecoveredNoteWASM.prototype)
    instance._rawRecoveredNote = rawInstance

    return instance
  }
}

/**
 * Recovers your own notes from a set of shielded actions by trial-decrypting
 * each with the viewing key derived from `seed` (ZIP-32 m/32'/coinType'/account').
 * Only actions addressed to you are returned; `index` is the global leaf position.
 */
export function recoverNotes (
  actions: Uint8Array[],
  seed: Uint8Array,
  coinType: number,
  account: number
): RecoveredNoteWASM[] {
  // Actions cross as consensus bytes; this package does not depend on dpp.
  return shieldedProvider.shielded
    .recoverNotes(actions, seed, coinType, account)
    .map(RecoveredNoteWASM.createFromRawInstance)
}

/** Trial-decrypts incoming notes and computes their nullifiers without the seed. */
export function recoverNotesWithViewingKey (
  actions: Uint8Array[],
  viewingKey: FullViewingKeyWASM
): RecoveredNoteWASM[] {
  return shieldedProvider.shielded
    .recoverNotesWithViewingKey(actions, viewingKey._rawFullViewingKey)
    .map(RecoveredNoteWASM.createFromRawInstance)
}
