# Shared progress

A Cloudflare Worker with its own D1 database. It keeps mission progress by username, so a player sees the same progress on every device. It is separate from any other Worker and database in the account.

**There is no password.** Anyone who knows or guesses a username can see and change its progress. It stores only usernames, missions, attempts and times.

Limits: 30 requests a minute per address, 500 usernames, 8 KB per request. It shares the account's free daily quota with the other Workers, so heavy abuse here could use that up. To switch it off, delete the Worker in the Cloudflare dashboard. The guide then goes back to saving in the browser.

## Turn it on

1. Create a Cloudflare API token that can edit Workers scripts and D1.
2. Add it to this repository as an Actions secret called `CLOUDFLARE_API_TOKEN`.
3. Run the workflow "Deploy progress service" from the Actions page. It creates the database on the first run.
4. Put the Worker's address in `the-crew/config.js`.

## Try it locally

    npx wrangler d1 migrations apply DB --local
    npx wrangler dev --var SITE:http://localhost:8000
