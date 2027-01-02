---
title: "How Skyphusion AI fits on a normal WordPress site"
seoTitle: "How Skyphusion AI fits on a WordPress site"
description: "Three walkthroughs for the free Skyphusion AI plugin on WordPress and WooCommerce: first setup, the site assistant and its Worker, and a clean uninstall."
seoDescription: "Skyphusion AI walkthroughs for WordPress: first setup, store posts, deploy the assistant Worker, and uninstall cleanly."
pubDate: 2026-11-24T06:00:00.000Z
updatedDate: 2027-01-02T01:27:00.000Z
tags: ["cloudflare", "wordpress", "woocommerce", "ai"]
draft: false
---

If you run WordPress on a normal host, this plugin is for you. Same story if you run WooCommerce on that stack. You install it from [WordPress.org](https://wordpress.org/plugins/skyphusion-ai/) like any other plugin. You turn things on only when you want them.

The [overview post](/blog/skyphusion-ai/) covers what is new, price, limits, and Cloudflare plans. This post is the tour. Current release: [v0.9.10](https://github.com/skyphusion-labs/skyphusion-ai/releases/tag/v0.9.10). Needs WordPress 6.4 and PHP 8.0. License: GPL-2.0-or-later.

## How these walkthroughs were run

The three walkthroughs below were run on 1 January 2027 on a throwaway local WordPress 7.2 with WooCommerce 11.4.2 and the 0.9.10 zip from WordPress.org, with a Cloudflare account made for testing. The store and its posts are made up. The test site used http on localhost, so the screens show a warning about https. A real site needs https. In the screenshots, the account ID, the search address, and the Worker address are placeholders.

These steps were run with 0.9.10: the account ID and the Connectors token, the embedding sync, the assistant setting, a question before and after the Worker deploy, the deploy, the stock setting, **Remove the Worker**, and deactivate and delete.

The settings picture and the answer picture are from 0.9.10. The other pictures are from runs of the same day with 0.9.8 or 0.9.9, on a test store whose products can differ. Their screens were checked against 0.9.10.

These parts were not run with 0.9.10:

- The AI Search steps: the public endpoint, the visitor search box, and the chat button.
- A network (multisite) install, and a site with a second copy of the plugin.
- `wp plugin uninstall`, and the `wp skyphusion-ai` commands.
- A Worker deploy with no index.
- A token in `CLOUDFLARE_API_KEY`, and a changed Site Address.

The text about those parts comes from the plugin documentation.

## What changes on your site (and what does not)

Skyphusion AI does not replace your theme. It does not take over checkout. It does not force a new editor.

It adds a settings page. It can add a search box for visitors. It can offer helpers in wp-admin. Other plugins can ask it for AI help when WordPress supports that. Almost every extra tool starts **off**.

You need a Cloudflare account for the AI pieces. The plugin fee is $0. Cloudflare can charge past its included amounts.

## Walkthrough 1: first setup

### Make the token

In the Cloudflare dashboard, create an API token for your account. It needs access to Workers AI. For the next walkthrough it also needs access to Vectorize and to Workers Scripts. Keep the token private.

Copy your account ID too. It is 32 hex characters.

### Save the account ID first

1. In WordPress, go to **Settings, then Skyphusion AI**.
2. Paste the **Account ID**.
3. Leave **AI Gateway** blank, unless you already use a gateway.
4. Select **Save changes**.

If you use AI Search, paste its public endpoint in **AI Search address** on the same screen. To make one, create an AI Search instance that crawls your site and turn on its public endpoint.

![Settings, Skyphusion AI, with placeholder values for the search address and the account ID](/blog/skyphusion-ai/01-settings-connection.png)

*Settings, then Skyphusion AI. The address and the account ID here are placeholders.*

### Then save the token on Connectors

1. Go to **Settings, then Connectors**.
2. Find **Skyphusion AI for Cloudflare** and set it up.
3. Paste the API token and save.

The card shows **Connected**.

![The Connectors screen with the Skyphusion AI card marked Connected](/blog/skyphusion-ai/02-connectors.png)

*Settings, then Connectors, after the token is saved.*

Do this after the account ID. With no account ID, WordPress says it was not possible to connect with this key, although the key is good.

Treat the Connectors key field with care. It shows the key as plain text while you type or paste it.

## Walkthrough 2: store posts, turn on the assistant, deploy the Worker

Do these in order. The index must exist before you deploy. A deploy with no index fails. Since 0.9.9 the message says that the index does not exist, and to run the embedding sync first. For a very new index, Cloudflare can still answer with its own message.

### Store your posts

1. On the Skyphusion AI screen, find **Embeddings**.
2. Select **Count the posts**. The screen shows how many posts and passages a run would embed, and an estimate of neurons. No model is called.
3. Select **Run the embedding sync**. This creates the Vectorize index and sends your published posts and products.

Password-protected posts stay out. Private posts stay out unless you include them. The sync goes in steps, and WordPress cron runs the next step, so give it a few minutes on a quiet site.

![The Embeddings section with the post count, the Count the posts button, and the index name](/blog/skyphusion-ai/03-embeddings.png)

*Embeddings, after a run. Related posts stay off until you turn them on.*

### Turn on the assistant

1. Find **Site assistant**.
2. Tick **Show the site assistant**.
3. Set **Who can ask** to **Every visitor**. The Worker needs that choice.
4. Select **Save the assistant choice**.
5. Put `[skyphusion_ai_assistant]` on a page.

![The Site assistant section with the assistant on and Every visitor selected](/blog/skyphusion-ai/04-assistant.png)

*The assistant is off until you turn it on. The text above the boxes says what the model gets.*

### Deploy the Worker (optional)

The assistant works on your site without a Worker. A Worker streams the answer from your Cloudflare account.

**Before you deploy:** a deployed Worker does not apply blocked topics, the safety check, your extra instructions, Turnstile, a changed assistant prompt, the setting that saves chats, the daily neuron budget, or the assistant daily limit. The **Assistant Worker** section names the settings in use on your site that the Worker does not apply. Anyone who can reach your site can ask it, inside its [rate limit](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/docs/worker.md#rate-limit). The rate limit is not a spend cap. For a spend ceiling, save an AI Gateway id first, then set a limit on that gateway in Cloudflare.

1. Find **Assistant Worker**.
2. Select **Deploy the Worker**.

The screen then shows the Worker address. One Cloudflare account holds one Worker of this plugin. A plugin update does not change a live Worker. The Worker code did not change in 0.9.10, so a Worker that 0.9.8 or 0.9.9 deployed needs no new deploy.

![The Assistant Worker section after a deploy, with a placeholder Worker address](/blog/skyphusion-ai/05-worker.png)

*After a deploy. The Worker address and the account ID are placeholders.*

### Ask a question

Open the page with the shortcode and ask. This is the answer on the test store.

![An assistant answer that lists matching pages, two of them with small product thumbnails, and names the stoneware care page](/blog/skyphusion-ai/06-assistant-answer.png)

*The question was "Which page explains how to care for stoneware?" The serving bowl has no product image, so the list shows its name only.*

The assistant finds matching pages, answers, and lists them. The model gets your question and the **titles** of those pages, not their text ([issue 476](https://github.com/skyphusion-labs/skyphusion-ai/issues/476)). Do not rely on it for facts such as prices or opening times. Open the page.

Without a Worker, the form also shows a box **Save this chat on this site.** It saves nothing unless you turn on the setting that saves chats.

The list can hold pages that are only a loose match. Since 0.9.10, product images are small thumbnails. The browser still loads the full image file for each one. If you use a page cache, clear it after the update. Right after the sync, a question can miss pages. Cloudflare applies new index entries after a short delay.

## Walkthrough 3: a clean uninstall

Uninstall tries to remove the Worker once. The Plugins screen shows no message after **Delete** when that fails. So remove the Worker yourself first.

While a Worker is saved, or a deploy is not confirmed, the plugin shows this under the active plugin on the **Plugins** screen: "The assistant Worker can stay on your Cloudflare account after you delete this plugin. Before you deactivate and delete the plugin, open Settings, then Skyphusion AI, and select Remove the Worker." With WP-CLI, `wp plugin uninstall` warns when it cannot confirm the removal.

1. On the Skyphusion AI screen, find **Assistant Worker** and select **Remove the Worker**. The screen says that the Worker is not on the account now.
2. In the Cloudflare dashboard, open **Workers and Pages** and look for `skyphusion-ai`. If it is there and it is yours, delete it.
3. In WordPress, go to **Plugins**. Select **Deactivate**, then **Delete**, and confirm.

![The Plugins screen saying that Skyphusion AI for Cloudflare was successfully deleted](/blog/skyphusion-ai/07-uninstall.png)

*After Delete.*

On the test store, the Worker was gone, and the plugin settings and the saved Connectors token were deleted. These things stay:

- **The Vectorize index stays.** Delete it in the Cloudflare dashboard if you do not want it.
- **The API token stays valid at Cloudflare.** Delete it in the dashboard to end it.
- **A token in `wp-config.php` or in the environment stays.** Remove it yourself.
- **The Worker can stay** in some cases, for example when Cloudflare does not answer, the token is no longer valid, or the site is on hold. The [Worker document](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/docs/worker.md#upgrade-and-removal) lists the cases. Always check Workers and Pages.

Since 0.9.10, uninstall deletes nothing of a site where another copy of the plugin is active. Deleting the last copy deletes the token and the settings, and only tries to remove the Worker of the site where you uninstall.

With WP-CLI, `wp plugin uninstall` also warns when the site has an incomplete Worker record or a deploy that is not confirmed, and no Worker is found on the account in the settings. With no record, that case gives no warning.

On a multisite network, uninstall removes the Worker of one site only. Remove the Worker on each site first. Since 0.9.9, uninstall also tries to delete the settings and saved tokens of the other sites. It has limits: at most 1,000 sites, in about 20 seconds, and it skips a site where another copy of the plugin is active. The [Worker document](https://github.com/skyphusion-labs/skyphusion-ai/blob/v0.9.10/docs/worker.md#upgrade-and-removal) has the details. A must-use copy that is on only some of the other sites is not seen, and those sites can lose data. The Network Admin notice about the Worker shows only when the plugin is active on the network or on the main site. Since 0.9.10 it also shows when no site has a Worker.

## What your visitors notice

### A search box

With an AI Search endpoint saved, visitors can search the site. You can place the box with `[cloudflare_ai_search]`, or let the plugin place it. Keyboard search (Ctrl+K or Command+K) is optional. The search UI comes from Cloudflare.

### Chat is optional

The chat button starts off. When you turn it on, AI Search answers from your crawled pages. It is not a ticket desk. It will not add a product to the cart.

### Normal search results stay normal

Your usual WordPress or WooCommerce results stay as they are. One setting can put an AI answer above them. That setting also starts off.

## Shortcodes

| Shortcode | What it does |
| --- | --- |
| `[cloudflare_ai_search]` | The visitor search box |
| `[skyphusion_ai_related]` | Related links from your stored pages |
| `[skyphusion_ai_member_search]` | A page list for signed-in members in a role you choose |
| `[skyphusion_ai_assistant]` | A site assistant that answers and lists matching pages |

## For theme and plugin developers

On WordPress 7.0 and later, the plugin registers a provider named `skyphusion-ai` on the [WordPress AI Client](https://make.wordpress.org/ai/).

```php
wp_ai_client_prompt( 'Write a product summary.' )
  ->using_provider( 'skyphusion-ai' );
```

You can also call helpers from PHP:

```php
$vectors = skyphusion_ai_provider_embeddings( array( 'linen shirt' ) );
$answer  = skyphusion_ai_query( 'shipping times' );
```

`skyphusion_ai_query()` uses your public search endpoint. It does not put a token on the request. Themes can translate a string with `skyphusion_ai_translate()`.

With WP-CLI, `wp skyphusion-ai status` and `wp skyphusion-ai smoke` check the setup. Smoke only looks at WordPress. It does not call Cloudflare.

## WooCommerce shops

**Publish WooCommerce stock** is off on a new install. While it is off, the plugin publishes no stock. Turn it on and choose which products it covers. The product page then prints stock as plain text, so a search engine that does not run JavaScript can read it. It also adds SKU, stock status, and the managed count to the meta description.

![A product page with a Stock block that shows SKU, price, status, and count](/blog/skyphusion-ai/08-product-stock.png)

*A product page on the test store, with the storefront choice on.*

Checkout stays a person. Nothing in this plugin adds items to a cart.

## Helpful bits inside wp-admin

Each one is opt-in.

**Empty alt text and empty SEO descriptions.** An hourly job can fill blanks only. It does not replace text you wrote.

**Internal link ideas.** In the editor, the plugin can suggest a link when a phrase already matches another post. It does not change either post.

**Optional llms.txt.** One checkbox publishes a small file for AI crawlers. Untick it and it goes away.

## A daily AI budget you control

Cloudflare measures Workers AI use in neurons. The plugin has a daily stop, 10,000 neurons by default. The public search box, the chat button, and a deployed Worker are outside it. Numbers are in the [overview post](/blog/skyphusion-ai/#cloudflare-free-plans-and-their-limits).

Source: [github.com/skyphusion-labs/skyphusion-ai](https://github.com/skyphusion-labs/skyphusion-ai).
