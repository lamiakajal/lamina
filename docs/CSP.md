# Content-Security-Policy

The site sends a `Content-Security-Policy-Report-Only` header. In this mode the browser only **reports** what the policy would block, in the console, and blocks nothing. It cannot break the site.

## Check it

1. Open the deployed site in Chrome, press F12, open the **Console**.
2. Use the site for a minute: scroll the whole dive, turn on submarine mode, open the field guide, change language, use the sound controls, open a species page.
3. Look for messages that start with `[Report Only] Refused to ...`.

No such messages means the policy is safe to enforce.

## Enforce it

In `next.config.ts` change the header name `Content-Security-Policy-Report-Only` to `Content-Security-Policy`. If a message did appear, add that source to the matching directive first (for example a new image host to `img-src`).

Things to know before enforcing:

- Inline scripts and styles stay allowed, because Next.js writes some. A stricter policy needs per-request nonces, which is a bigger change.
- Everything else (images, video, audio, fonts, connections) is limited to the site's own address. Vercel Analytics is served from the same address, so it needs nothing extra.
- The admin sign-in sends people to Google, which is why `form-action` lists `https://accounts.google.com`.
- If the site is ever shown inside another site, that is controlled separately by `frame-ancestors` (see `docs/EMBED.md`).
