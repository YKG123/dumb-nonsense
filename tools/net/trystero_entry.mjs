// Entry for tools/net/build_trystero.sh: exposes Trystero's Nostr strategy as a plain global (the game has no build step / modules).
import { joinRoom, selfId } from 'trystero/nostr';
window.Trystero = { joinRoom, selfId };
