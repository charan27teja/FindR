# FindR

A student remembers losing a red backpack at a festival. They know the festival name but have no idea which office has the bag. FindR lets them search by event, describe the backpack and answer a question about a detail the desk kept private.

![FindR on desktop and mobile with an illustrated backpack and separate options for lost and found items](docs/preview.webp)

[Desktop](docs/desktop.webp) · [Mobile](docs/mobile.webp)

[Hosted beta](https://findr-web-five.vercel.app/) · [Project requirements](FindR_requirement.md)

## Two ways to start

- **I lost an item** leads to a place or event search. Describe what went missing and check possible matches. Keep a distinctive detail, like the keychain on a zip, for the claim.
- **I found an item** opens the reporting flow for the selected place. Tell staff where you found it and where you handed it in. Leave personal details off public descriptions.

Google sign-in carries your choice through to the next page. Typing narrows the places already on screen. Press **Search** to look beyond that list, including events whose names differ from the organisation running them.

Staff can catalogue a find from a photo, review a claim and record the handover. The launch screen above is from this branch. The hosted beta may look different.

## Local setup

Use Node.js 22.18 or newer. From the repository root, run `npm ci`. Copy [.env.example](.env.example) to `apps/web/.env.local` and fill in the settings for your development services.

1. Connect a development Supabase project with the [migrations](supabase/migrations) applied. Keep the service role key on the server.
2. Enable Google sign-in in Supabase and allow the local return path `http://localhost:8000/auth/callback` with its query parameters. Set the site URL to `http://localhost:8000`.
3. Configure the model provider and admin settings for the flows you want to run. Use sample items for local testing.
4. Run `npm run dev` and open [localhost:8000/login](http://localhost:8000/login).

## Checks

~~~sh
npm test
npm run typecheck
npm run lint
npm run build
~~~
