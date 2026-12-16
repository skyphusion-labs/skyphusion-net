---
title: "Pagefeather off Cloudflare: experimental paths for Bunny.net, Wasmer Edge, Gcore FastEdge and Deno"
seoTitle: "Pagefeather on Bunny, Wasmer, FastEdge and Deno"
description: "Pagefeather's WordPress engine now has four experimental paths outside Cloudflare: Bunny.net Edge Scripting, Wasmer Edge on a WASIX build, Gcore FastEdge on standard WASI, and a local Deno runtime. What each one runs, what we measured, and what is not done."
seoDescription: "Four experimental Pagefeather paths: Bunny.net, Wasmer Edge (WASIX), Gcore FastEdge (WASI) and local Deno. What runs, what we measured, the limits."
pubDate: 2026-12-16T18:00:00.000Z
updatedDate: 2026-12-16T23:00:00.000Z
tags: ["wordpress", "woocommerce", "php", "cloudflare"]
draft: false
---

[Pagefeather](https://www.pagefeather.dev/) runs WordPress and WooCommerce as WebAssembly on Cloudflare Workers, in your own account. The [0.5.0 post](/blog/pagefeather-0-5-0/) said the supported paths run on Cloudflare only. That is still true. What changed since 0.5.0 is that the same engine now has four **experimental** paths on other platforms.

All four are on `main` and in no release. Use a throwaway account and test data. Do not run a real site or a real shop on them. Each one runs in an account you own, and there is no hosted Pagefeather service on any of them.

## Why look past Cloudflare at all

The engine is PHP compiled to WebAssembly plus a JavaScript host. Nothing in the PHP half knows it runs in a Worker. We wanted to know how much of the Cloudflare glue was real dependency and how much was habit. The fastest way to learn that is to move the engine and see what breaks.

The order was: a local Deno host first (no account, quick loop), then Bunny.net Edge Scripting (a Deno-based edge), then Wasmer Edge with a different build of PHP, then Gcore FastEdge on plain standard WASI. Each step reused what the one before it taught us.

## Deno, on your own machine

The [local Deno runtime](https://github.com/skyphusion-labs/pagefeather/blob/main/runtime/deno/README.md) ([#2365](https://github.com/skyphusion-labs/pagefeather/pull/2365)) runs one WordPress site on a loopback address. It uses the pinned engine and keeps WordPress data, uploads and login keys in one local SQLite database. Two commands install and serve it.

It is a lab, not a host. It has no scheduled jobs, no mail and no WooCommerce. Its value is speed of iteration: we rehearsed SQL driver batching ([#2393](https://github.com/skyphusion-labs/pagefeather/pull/2393)), query shapes and OPcache choices there before paying for a deploy.

The [OPcache benchmark](https://github.com/skyphusion-labs/pagefeather/blob/main/research/deno-opcache/README.md) is a good example of a result that is not a simple win. Seven samples per mode on macOS arm64:

| Mode | Boot + first page (median) | Second page (median) | Process memory after first page |
|------|---------------------------:|---------------------:|--------------------------------:|
| Default | 662 ms | 305 ms | 263.2 MiB |
| Shared OPcache | 859 ms | 104 ms | 297.5 MiB |
| Prebuilt compressed archive | 1,116 ms | 94 ms | 323.4 MiB |

OPcache makes the second page three times faster and the first page slower, and it costs memory. Which one is right depends on how long an instance lives. Process memory on a laptop also is not isolate memory on an edge, so these figures do not transfer as-is.

## Bunny.net Edge Scripting

Bunny's Edge Scripting runs Deno-flavoured JavaScript at the edge, so the Deno host moved over with few changes. The first proof was small: a WebAssembly import that suspends and resumes through JavaScript Promise Integration returned 42. The next was PHP 8.3 printing `echo-ok` from three cold starts, each booting in 383 to 535 ms. Then a WordPress publish ([#2421](https://github.com/skyphusion-labs/pagefeather/pull/2421)).

From there it grew into a [deployment path](https://github.com/skyphusion-labs/pagefeather/blob/main/deploy/bunny/README.md):

- **Two databases.** Bunny Database (SQLite) for basic experiments, or your own MySQL over verified TLS. Azure Database for MySQL is the tested option for WooCommerce.
- **An installer.** `deploy-example.py` builds the script, makes the Pull Zone and Shield rules, and installs WordPress. An experimental `pagefeather bunny` npm command wraps it ([#2526](https://github.com/skyphusion-labs/pagefeather/pull/2526)). The command runs from a trusted checkout and is not in a published package yet.
- **Storage and jobs.** Media and fonts go to private Bunny Storage. Optional Upstash Redis holds an object cache, and QStash drives WordPress cron and verified backups ([#2628](https://github.com/skyphusion-labs/pagefeather/pull/2628)).
- **Day-two work.** `check`, `backup`, restore into a new site, a custom hostname with a resumable install, and a guest HTML cache that bypasses cookies and query strings ([#2653](https://github.com/skyphusion-labs/pagefeather/pull/2653), [#2655](https://github.com/skyphusion-labs/pagefeather/pull/2655)).

What we measured ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#automated-bunny-edge-deployment)):

- The pinned WordPress browser suite at `c59f6ce6` (2026-12-14) passed **17 of 22 on Azure MySQL and 7 of 22 on Bunny Database**. An earlier full run on Azure from a New Jersey runner, at `2dcf0561`, passed 19 of 22; its three failures were cache header expectations. Each is one run, from different builds and vantages.
- On Azure MySQL, **7 of 7** offline test checkouts returned 200 and saved one order each.
- On Bunny Database, checkout returned one 200, two 503 and four 504 responses. All four timed-out requests still saved their orders. That is the worst kind of failure for a shop, so SQLite checkout is a test only.
- A SQLite site restored into a new site with 22 tables and 375 rows, and the source login, post, upload and font bytes all survived. An Azure MySQL restore kept both old orders and took a new checkout.
- 29 of 30 popular plugins on MySQL, and 26 of 30 on SQLite, installed, activated and deactivated.

The hardest problem was not PHP. It was the network between the edge and MySQL. Azure needs a firewall rule for every Bunny egress range, and one live test failed 6 of 15 probes until we found the one published address the requests actually left from. Reach from every Bunny location is still not verified.

Not done: the WooCommerce and Gutenberg suites have not run, guest cache invalidation across two regions is not verified, and checkout with the guest cache on is not tested. The guide lists [the release checks](https://github.com/skyphusion-labs/pagefeather/blob/main/deploy/bunny/README.md#single-site-release-checks) a single site still needs.

## Wasmer Edge, on a WASIX build

Wasmer was a different test. Bunny reuses the JavaScript host. Wasmer runs WASIX, so the engine itself had to be rebuilt ([engine/wasix](https://github.com/skyphusion-labs/pagefeather/blob/main/engine/wasix/README.md), [#2672](https://github.com/skyphusion-labs/pagefeather/pull/2672)). The WASIX build uses PHP's own MySQL and curl extensions over real sockets, in place of the JavaScript bridge. It keeps Pagefeather's lazy-body OPcache patch.

The [Wasmer path](https://github.com/skyphusion-labs/pagefeather/blob/main/research/wasmer-edge/README.md) connects to Azure MySQL with certificate and hostname checks. On Wasmer Free in Ashburn, with Azure B1ms in East US ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#wasix-wordpress-and-woocommerce-on-azure-mysql)):

- WordPress 7.2 installed, published a post and loaded the dashboard.
- A WooCommerce Store API checkout made a $12.00 order in 2,993 ms, and an independent query to Azure found it.
- 15 sequential requests per route, CDN cache off:

| Route | WordPress p50 / p95 | WooCommerce active p50 / p95 |
|-------|---------------------|------------------------------|
| Anonymous home page | 450 / 588 ms | 667 / 882 ms |
| REST posts | 296 / 323 ms | 584 / 717 ms |
| Store API product | n/a | 442 / 521 ms |

That is one client on macOS and one run, so read it as a first reading, not a benchmark.

Not done: the path serves through PHP's development HTTP server, and a supported path needs a production HTTP host. Media uploads need a Wasmer volume, which Wasmer offers in one region (Roubaix) today. Recovering uploads over Wasmer's S3 endpoint took four attempts to get a byte-exact check ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#wasix-wasmer-uploads-recovery-over-s3)). No conformance suite has run on this path.

## Gcore FastEdge, on standard WASI

FastEdge was the hardest test of the four. It runs a standard WASI HTTP component: no JavaScript host, no sockets, no server process, and a short execution limit for each request. The [standard WASI path](https://github.com/skyphusion-labs/pagefeather/blob/main/research/wasi-edge/README.md) builds PHP and WordPress into one component with the PHP embed SAPI. It uses a PHP 8.5 SDK, not the pinned Pagefeather engine.

A component keeps no state between requests. So each request loads a SQLite snapshot of the site, and a write saves a new snapshot through an HTTPS bridge to a D1 database in your Cloudflare account. Each write carries a revision number, so two writers cannot silently overwrite each other.

What we measured on FastEdge pay-as-you-go ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#standard-wasi-on-gcore-fastedge)):

- The seeded WordPress 7.2 home page passed **12 of 12** requests at concurrency four, median 447.7 ms.
- WordPress created a post in 545 ms, and a separate REST read after restore found it. Of two concurrent writes with the same revision, one committed and the other got HTTP 412.
- With an application password, a REST create returned 201 and an edit 200. A new app pointed at the same bridge served the saved post.
- Login, the dashboard and core CSS and JavaScript worked, with the runtime and the browser assets in separate apps. One app with both exceeded the plan's memory limit on the first page.
- A guest page cache served a hit in 220 ms against a 496 ms render, and cookies and authorization bypassed it.
- A PNG and a WOFF2 font saved and downloaded byte for byte. Mail goes through an HTTP relay, because the PHP SDK has no TCP sockets.

Not done: WooCommerce. A full bank-transfer checkout passed in the local runners, at the same 128 MiB limit. On hosted FastEdge, no checkout has completed in any of the 52 recorded WooCommerce runs, across many packing and memory variants. The usual answer was HTTP 532, the execution limit, and sometimes on the catalog or add-to-cart step too. There is no CLI path yet; the [readiness list](https://github.com/skyphusion-labs/pagefeather/blob/main/research/wasi-edge/HANDOFF.md) says what one needs ([#2710](https://github.com/skyphusion-labs/pagefeather/issues/2710)).

## What this means for Pagefeather

Nothing changes for the supported paths. The recommended setup is still MySQL on Azure, on Cloudflare Workers Paid. The built-in database path still runs [pagefeather.dev](https://www.pagefeather.dev/).

What the experiments bought is a cleaner engine. Code that was quietly Cloudflare-specific now sits behind a seam: SMTP submission is shared across Workers and Deno ([#2517](https://github.com/skyphusion-labs/pagefeather/pull/2517)), and the SQL driver work started in Deno. A path leaves "experimental" the same way the Cloudflare paths did: conformance runs against stock, a stranger run from the docs alone, and results rows for every claim. None of the four is there yet.

If you try one, use your own account and test data, and please tell us what broke in [#1557](https://github.com/skyphusion-labs/pagefeather/issues/1557).
