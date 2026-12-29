# Leaderboard

The "Top divers" board (`src/components/Leaderboard.tsx`, `/api/board`) lists the 20 best visitors by animals met, then deepest point, then best quiz score.

## What is stored

One row per browser: a random id, a made-up name (adjective + sea animal + number, for example "Brave Narwhal 482"), and three numbers (animals met, deepest metres, best quiz score). No account, no email, no address, no free text. The server only accepts names that `makeName()` in `src/lib/leaderboard.ts` can produce, so nothing typed by a visitor can reach the board.

## What it is not

The numbers are sent by the visitor's own browser, so anyone who tries can send a made-up score. The server keeps them inside the possible ranges and only lets a score go up, but it cannot prove them. Treat the board as a bit of fun, not a contest with prizes.

## Limits

- 8 saves per IP per hour (in memory, resets when the server restarts).
- At most 5000 rows. A new browser is refused when the board is full.
- It needs `MONGODB_URI`. Without it the board shows "not switched on yet".

## Removing someone

Delete the row by hand in MongoDB (collection `scores`, match on `name`). There is no admin button for it yet.
