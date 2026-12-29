# Sign-up list (`/admin`)

A private page that lists everyone who joined through the form, newest first, with a search box.
It needs the database (`MONGODB_URI`) and a login. Only the emails in `ADMIN_EMAILS` can get in.

## Set it up on Vercel

Project → Settings → Environment Variables. Add these for Production, then redeploy.

| Name | Value |
| --- | --- |
| `ADMIN_EMAILS` | Your email. Several can be listed, separated by commas. |
| `ADMIN_PASSWORD` | A long password for the email and password sign-in. |
| `AUTH_SECRET` | A random string that signs the login cookie. Make one with `openssl rand -base64 32`. |
| `MONGODB_URI` | The database connection string (already set if sign-ups are saved). |

Open `https://<your-site>/admin`, sign in, and the list appears.

## Add "Continue with Google" (optional)

1. Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.
2. Authorised redirect URI: `https://<your-site>/api/auth/callback/google`
   (for local testing also `http://localhost:3000/api/auth/callback/google`).
3. Copy the client ID and secret into Vercel as `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, then redeploy.

The Google button only appears when `AUTH_GOOGLE_ID` is set. A Google account still has to be on `ADMIN_EMAILS` and have a verified email.

## Numbers

Above the list the page shows all-time, last-30-day and last-7-day totals, a bar chart of the last 14 days (UTC) and a breakdown by role. They come from the sign-ups already in the database; nothing extra is tracked. The chart counts the newest 1000 sign-ups.

## Notes

- A login lasts 8 hours.
- Password tries are limited to 6 per 10 minutes per address.
- The pages are marked `noindex`, are blocked in `robots.txt` and are never cached by the service worker.
- The list shows the newest 1000 sign-ups.
