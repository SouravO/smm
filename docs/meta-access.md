# Meta access

Researched from Meta's developer docs on 2026-12-27. Nothing has been submitted or tested live.

## Who needs what
- One Meta app for the whole platform. Clients connect to it; they do not create their own.
- [Standard Access](https://developers.facebook.com/docs/graph-api/overview/access-levels/): only people with a role on the app. No App Review.
- Client-owned businesses need Advanced Access: [App Review](https://developers.facebook.com/docs/app-review) per permission and [Business Verification](https://developers.facebook.com/docs/development/release/business-verification/).
- [Platform Terms](https://developers.facebook.com/terms) 5.a and [Developer Policies](https://developers.facebook.com/devpolicy/) 10.7: a service provider may process the data only on our behalf, and ads data may be used only in aggregate to assess that advertiser's campaigns. Do not send pulled data to free-tier Gemini.

## Test pull (read-only)
1. Create an app at developers.facebook.com, then open Graph API Explorer.
   A permission missing in Explorer has to be added first: app > Use cases > Customize > Add. On 2026-12-27 `instagram_basic` and `instagram_manage_insights` were added to the `LeadPilot` app this way.
2. Generate a token with `pages_show_list`, `pages_read_engagement`, `read_insights`, `instagram_basic`, `instagram_manage_insights`, `ads_read`. It lasts about one to two hours.
3. Put it in `.env` as `META_ACCESS_TOKEN`. Run `npm run pull:meta` to list IDs.
4. Set `META_PAGE_ID` and `META_AD_ACCOUNT_ID` (with its `act_` prefix), then `npm run pull:meta -- <business>`.

Use only accounts you manage, or with the owner's written permission.

## Connect from the app
1. Put `META_APP_ID` and `META_APP_SECRET` in `frontend/.env.local`, then restart `npm run dev`.
2. Open `http://localhost:3000/businesses` > Connect Facebook, then add a business and pick its Page.
   Meta leaves Pages held by a business portfolio out of `me/accounts`; the app reads them by ID from `debug_token` (seen live 2026-12-27, no `business_management` needed).
3. A different Facebook login needs a role on the app first (app > App roles).

## Unverified
- `me/adaccounts`, post metric names, and the `action_type` values for leads and purchases.
- Whether ad accounts held by a business portfolio need `business_management` (Pages do not).
- The Explorer screens (they require a login).
