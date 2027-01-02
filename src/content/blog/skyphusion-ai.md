---
title: "Skyphusion AI: Workers AI and AI Search on your WordPress site, fee zero"
seoTitle: "Skyphusion AI: Workers AI and AI Search for WordPress"
description: "Skyphusion AI for Cloudflare is a free GPL WordPress plugin. Put AI Search and Workers AI on your own Cloudflare account. Current release is v0.9.10."
seoDescription: "Free GPL WordPress plugin for Cloudflare AI Search, Workers AI, and AI Gateway. Plugin fee is zero. Current release is v0.9.10."
pubDate: 2026-11-08T19:00:00.000Z
updatedDate: 2027-01-02T01:27:00.000Z
tags: ["cloudflare", "wordpress", "woocommerce", "ai"]
draft: false
---

[Skyphusion AI](https://wordpress.org/plugins/skyphusion-ai/) is a WordPress plugin for [Workers AI](https://developers.cloudflare.com/workers-ai/), [AI Gateway](https://developers.cloudflare.com/ai-gateway/), and [AI Search](https://developers.cloudflare.com/ai-search/). Current release: [v0.9.10](https://github.com/skyphusion-labs/skyphusion-ai/releases/tag/v0.9.10), 1 January 2027. License: GPL-2.0-or-later. It needs WordPress 6.4 and PHP 8.0. The directory page lists it as tested up to WordPress 7.2.

Install it from WordPress.org, or from the [GitHub release zip](https://github.com/skyphusion-labs/skyphusion-ai/releases/tag/v0.9.10). Step by step setup and removal are in [the walkthrough post](/blog/skyphusion-ai-on-wordpress/).

## Why it exists

Other plugins did not meet the need. The harness should not be a paid product of its own. You already have a Cloudflare account. You should put AI Search and agent calls on WordPress or WooCommerce without a second vendor fee.

The plugin is free. It talks to Cloudflare services only. Past the allowances on a Cloudflare plan, the site pays Cloudflare. Nothing in the plugin sends content to Skyphusion.

## What changed since 0.7.0

The [changelog](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/readme.txt) and the [older changelog](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/docs/changelog.md) have every entry. The main changes are these.

**Shop and search**

- A new **Publish WooCommerce stock** setting decides which stock facts leave the site. A new install starts with it off. A site that had a saved AI Search address keeps its earlier behavior until you choose a mode, and that earlier mode includes hidden products and variations.
- A search for a SKU opens the product. Search results can link to a variation.
- The connection check can use a known product. A search-only setup needs no Workers AI token.
- The site assistant announces new answers to screen readers.
- Version 0.9.10: the site assistant shows result images as small thumbnails. The browser still loads the full image file. If you use a page cache, clear it.

**The assistant Worker**

- You can remove the Worker from the settings screen or with `wp skyphusion-ai worker remove`.
- The Worker answers only the site that deployed it. A deploy does not replace the Worker of another site unless you choose that.
- The Worker shows clear messages when it has no index or finds no matching page.

**The WordPress AI Client**

- Version 0.9.10: with only `CLOUDFLARE_API_KEY` and a known account ID, AI Client calls now work. Other plugins that use the WordPress AI Client can then spend neurons on your account. On a network, this is so on each site where the plugin is active and an account ID is known. Each site has its own daily limit.
- Version 0.9.10: AI Client calls use `CLOUDFLARE_API_KEY` before the Connectors token. If you have two different tokens, check the account and the permissions of that key before you update.

**The index**

- The plugin marks its index, so it does not store text in an index of another site. This check has [limits](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/docs/embed-cli.md).
- It checks a new index and stores entries again when needed. A Delete index button removes an index.
- After you change the Site Address, or copy the site, the plugin holds changes until you say which of the two happened.
- Version 0.9.10: a site with a changed address, and no index, Worker or record of them, can confirm the new address itself. It cannot do this when your web host sends the Cloudflare calls for the site.
- Version 0.9.10: `wp skyphusion-ai embed reconcile` also removes stored posts that are not public while an assistant Worker is live. `--dry-run` does not count them.

**Gateway and removal**

- With a gateway id, each kind of call has its own fallback. See the gateway section below.
- Uninstall now tries to remove the Worker also when the token is only on the Connectors screen. It deletes that saved token.
- Version 0.9.9: while a Worker is saved, or a deploy is not confirmed, the Plugins screen tells you to remove the Worker before you delete the plugin. `wp plugin uninstall` warns when it cannot confirm the removal.
- Version 0.9.9: the settings screen names the settings that the Worker does not apply.
- Version 0.9.9: the calls that your site sends to Cloudflare and to your Worker no longer follow a redirect. The search box in the browser of the visitor is a script from Cloudflare, and this does not change it.
- Version 0.9.10: uninstall deletes nothing of a site where another copy of the plugin is active. It does not see a must-use copy that is on only some of the other sites of a network, and those sites can lose data.
- Version 0.9.10: `wp plugin uninstall` also warns when the site has an incomplete Worker record or a deploy that is not confirmed, and no Worker is found on the account in the settings. With no record, this case gives no warning.

WordPress.org can offer a new version to a site some hours after the release. Check the version on your Plugins screen.

A plugin update does not change a live Worker. The Worker code did not change in 0.9.10, so a Worker that 0.9.8 or 0.9.9 deployed needs no new deploy. After an update, deploy the Worker again only when the [changelog](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/readme.txt) says that the Worker changed. The settings screen says when the live Worker is behind.

## What you get

Visitors get a search box. Ctrl+K or Command+K opens the same search. A chat button is optional and off until you turn it on.

WordPress and WooCommerce get a provider on the [WordPress AI Client](https://make.wordpress.org/ai/). The provider id is `skyphusion-ai`. It covers text, vision, JSON, tools, images, and speech. It registers on WordPress 7.0 and later. Search and embeddings still run without those interfaces.

```php
wp_ai_client_prompt( 'Write a product summary.' )
  ->using_provider( 'skyphusion-ai' );
```

Optional tools sit next to that provider. Embeddings go into your Vectorize index. A site assistant finds matching pages, answers, and lists them. An hourly job can fill empty alt text and empty SEO descriptions. Translation and internal-link suggestions are available. Each of those stays off until an admin turns it on. The public search box needs only an AI Search endpoint.

## Know the limits of the site assistant

Read these before you turn it on.

- The model gets the question and the **titles** of the matching pages. It does not get the page text ([issue 476](https://github.com/skyphusion-labs/skyphusion-ai/issues/476)). Check facts such as prices or opening times on the page itself.
- A deployed Worker does not apply your blocked topics, the safety check, your extra instructions, Turnstile, a changed assistant prompt, the setting that saves chats, the daily neuron budget, or the assistant daily limit. Since 0.9.9 the plugin names the settings in use that the Worker does not apply, on the settings screen and in `wp skyphusion-ai worker deploy`. It still does not apply them.
- The Worker has a [rate limit](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/docs/worker.md#rate-limit). A rate limit is not a spend cap. For a spend ceiling, save a gateway id before you deploy, and set a limit on that gateway in Cloudflare.
- Result images are small thumbnails. A product with no image shows its name only. The browser still loads the full image file for each thumbnail.
- Without a Worker, the form shows a box **Save this chat on this site.** It saves nothing unless you turn on the setting that saves chats.

## For a WooCommerce shop

The search card can show the product image, title, and description. When **Publish WooCommerce stock** allows a product, the plugin adds SKU, stock status, and the managed stock count to that description. Rank Math and Yoast both receive the sentence. After the next crawl, the dropdown can quote it.

The product page then also prints stock as plain text inside the page. A crawler that does not run JavaScript can index it. Checkout stays a person. The assistant and the chat button do not add a product to the cart.

## For WordPress 7 and agents

The plugin registers four read-only abilities: `skyphusion-ai/search`, `skyphusion-ai/related`, `skyphusion-ai/member-search`, and `skyphusion-ai/status`. Install the WordPress MCP Adapter when a client should call them. This plugin does not open an MCP server. Related pages return an empty list for a private post, a password post, or a post the caller cannot read.

`wp skyphusion-ai smoke` checks that the AI Client provider is present. It does not call Cloudflare.

## The token stays off the page

The search box is Cloudflare's own snippet. The page does not contain an API token. The settings screen says which token source is in use. It does not show the token.

Workers AI calls, and calls from the WordPress AI Client, use the first token that the plugin finds in this order:

1. `CLOUDFLARE_API_KEY` from the environment.
2. A PHP constant of the same name.
3. The token from Settings, then Connectors, or `SKYPHUSION_AI_API_KEY`.

For an AI Client call, the account ID comes from in front of the token in use (written `account:token`), then from the plugin settings, then from `CLOUDFLARE_ACCOUNT_ID`. With `CLOUDFLARE_API_KEY` set, an account ID that is only in front of the Connectors token is not used. Save it in the settings.

Since 0.9.10, a site with only `CLOUDFLARE_API_KEY` and a known account ID can spend neurons through other plugins that use the WordPress AI Client. Connectors can then show **Connected** with no token saved there. This does not mean that Cloudflare accepted the token.

Leave the gateway id blank and model calls go to `api.cloudflare.com`. Set one and chat calls go to `gateway.ai.cloudflare.com`. Embedding, text tool, image, and speech calls go to `api.cloudflare.com` and name the gateway in a header. If the gateway refuses a call with a refusal code, calls of that kind go direct to Workers AI for one hour. Chat calls also do this when the connection fails with no reply. A timeout does not start that hour, and a rate limit does not either. A direct call gets no gateway log, cache, rate limit, guardrail, or spend rule. If you count on a gateway limit, know that these direct calls are outside it.

## Connect a site

The order matters for step 5. Save the account ID before you save the token on Connectors. Without it, WordPress refuses a good token.

1. For visitor search, create an AI Search instance that crawls the site. Turn on its public endpoint.
2. In WordPress, open Settings, then Skyphusion AI.
3. Paste the endpoint (`https://something.search.ai.cloudflare.com/`).
4. Paste the account ID and save.
5. Open Settings, then Connectors. Save the Workers AI API token.
6. Choose the search box, keyboard search, and whether the chat button is on. Press Check connection.

The shortcode is `[cloudflare_ai_search]`. Placement can be the top of the page, or only where that shortcode sits.

## What stays on your account

You can store a published post in your Vectorize index. Press Count the posts before the first run. The count runs in small steps. Two embed steps never run at once.

Related pages use `[skyphusion_ai_related]`. Member search uses `[skyphusion_ai_member_search]`. Both need embeddings on. A logged-out visitor does not spend neurons on member search.

You can turn on an optional `/llms.txt` for AI crawlers. Unticking the box turns it off. The plugin serves that file only at the home path.

## Cloudflare free plans and their limits

The plugin fee is $0. You still need a Cloudflare account. Free plans work, inside their limits. The limits below are Cloudflare's. They come from Cloudflare's pricing pages, read on 1 January 2027. Confirm them there before you budget, because Cloudflare can change them.

### Workers AI

Both Workers Free and Workers Paid include [10,000 neurons a day](https://developers.cloudflare.com/workers-ai/platform/pricing/). The count resets at 00:00 UTC.

On Workers Free, past 10,000 neurons the next call fails until the next day. On Workers Paid, past 10,000 neurons you pay $0.011 per 1,000 neurons. Some models need a paid plan or AI Gateway credits. Check the pricing page for that list.

The plugin default daily budget is 10,000 neurons. At the budget, the plugin stops its Workers AI calls until 00:00 UTC, unless you choose another action for plain text calls. The public search box, the chat button, and a deployed Worker are outside that budget.

### AI Search

[AI Search](https://developers.cloudflare.com/ai-search/platform/limits-pricing/) billing started on 1 December 2026. Each month an account includes 5 million ingestion tokens, 10 GB-month of storage, 1,000 semantic queries, and 1,000 full-text queries. Past those amounts, the published rates are $0.75 per million ingestion tokens (plus $0.50 per million for images), $2.00 per GB-month, $0.75 per 1,000 semantic queries, and $0.10 per 1,000 full-text queries. The Free plan allows 100 instances and 500 crawled pages a day.

The chat button and the search-results answer generate text. That spends Workers AI neurons.

### Vectorize, Workers, and AI Gateway

- [Vectorize](https://developers.cloudflare.com/vectorize/platform/pricing/): Workers Free includes 30 million queried and 5 million stored dimensions a month. Workers Paid includes 50 million queried and 10 million stored, then $0.01 per million queried and $0.05 per 100 million stored.
- [Workers](https://developers.cloudflare.com/workers/platform/pricing/): Workers Free includes 100,000 requests a day with 10 ms of CPU time each. Workers Paid starts at $5 a month, includes 10 million requests, then charges $0.30 per million.
- [AI Gateway](https://developers.cloudflare.com/ai-gateway/reference/pricing/): core features are free. Credits bought through Unified Billing carry a 5% fee.

### What stays after removal

The plugin sends nothing to Skyphusion. There is no plugin subscription. Deleting the plugin leaves the Vectorize index in your Cloudflare account, and the API token stays valid at Cloudflare. The Worker can stay in some cases. See [the clean uninstall walkthrough](/blog/skyphusion-ai-on-wordpress/#walkthrough-3-a-clean-uninstall).

## Limits, stated plainly

This plugin does not edit posts by default. It does not install the MCP Adapter. It is not a help desk. It does not add items to a cart. Embeddings stay in Cloudflare Vectorize. The plugin does not send the site to another company.

Code: [github.com/skyphusion-labs/skyphusion-ai](https://github.com/skyphusion-labs/skyphusion-ai). Directory: [wordpress.org/plugins/skyphusion-ai](https://wordpress.org/plugins/skyphusion-ai/).
