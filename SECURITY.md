# Security policy

## Supported versions

Only the latest version on `main` is supported.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub's
[private vulnerability reporting](https://github.com/lamiakajal/lamina/security/advisories/new)
for this repository, and include steps to reproduce.

You can expect a first reply within a few days.

## Scope

The join form posts to `/api/join`. It validates input and is rate limited per client. If you set `MONGODB_URI`, keep it in `.env.local` or in your host's environment settings and never commit it.
