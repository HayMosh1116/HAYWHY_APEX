# vv / vv2 fix notes

## What was broken
1. **Original message never looked up.** The bot already stores every incoming
   message (`mayel/messageStore.js`, bound in `index.js`), but `.vv`/`.vv2`
   never used it. When the arrival-time download missed (bot restart, cache
   expired after 1h, download failed, placeholder), the only fallback was the
   quoted copy — and WhatsApp strips the mediaKey from quoted view-once
   messages, so reveal failed with "media unavailable".
2. **No stream download fallback.** `mediaCache.prefetch` only tried
   `downloadMediaMessage`. If that failed, nothing else was attempted.
3. **No re-upload for expired links.** Media with no `url`/`directPath` was
   downloaded as-is instead of asking WhatsApp to re-upload first
   (`updateMediaMessage`).
4. **Ordinary media was revealed.** The handler never checked the view-once
   flag, so replying `.vv` to a normal photo revealed it too (his own test
   `test/viewOnce.test.js` expected rejection — it was failing).
5. **Sticker/document view-once rejected** even though the cache supports them.
6. **Reply context could pick the wrong contextInfo** (first found in the
   tree, not necessarily the one carrying the quoted stanzaId).

## What changed (3 files)
- `index.js` — exposes `Prince.loadMessage(jid, id)` backed by the existing
  message store.
- `prince/owner.js` (`revealViewOnce`) — original-message lookup via
  `Prince.loadMessage` trying chat JID + LID/PN alternate (`remoteJidAlt`);
  ordinary-media rejection; sticker/document support; caption null-guard.
- `mayel/mediaCache.js` — `downloadContentFromMessage` stream fallback after
  `downloadMediaMessage`; `updateMediaMessage` re-upload when the CDN link is
  gone; `getContextInfo` prefers the contextInfo that has a `stanzaId`.

Behavior kept: `.vv` sends to chat + bot DM, `.vv2` DM only, owner-only
(`isSuperUser`), caption preserved, placeholder-resend recovery untouched.
All changed files pass `node --check`. Bot was not run here — test live.

## Test steps
1. Replace the 3 files (or unzip over your copy), restart the bot.
2. Someone sends a view-once photo → reply `.vv` → media in chat + your DM.
3. View-once video → reply `.vv2` → media only in your DM, group sees nothing.
4. View-once voice note → `.vv` → voice note re-sent as voice note.
5. Reply `.vv` to a NORMAL photo → "That media is not marked as View Once."
6. Restart bot, then `.vv` an older view-once still in the store → reveals
   via original-message lookup.
