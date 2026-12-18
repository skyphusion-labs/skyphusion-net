---
title: "Pagefeather goes multi-edge: Preview and Research paths for Bunny.net, Azion, Wasmer Edge, Gcore FastEdge and Deno"
seoTitle: "Pagefeather multi-edge: Bunny, Wasmer, FastEdge, Azion"
description: "Pagefeather is becoming a multi-edge framework for WordPress. Beside the supported Cloudflare paths, the engine now has five more: Bunny.net Edge Scripting and Azion Functions in Preview, and Wasmer Edge on a WASIX build, Gcore FastEdge on standard WASI and a local Deno runtime in Research. What each one runs, what we measured, and what is not done."
seoDescription: "Pagefeather goes multi-edge: WordPress on Bunny.net and Azion (Preview), Wasmer Edge, Gcore FastEdge and Deno (Research). What runs, what we measured."
pubDate: 2026-12-16T18:00:00.000Z
updatedDate: 2026-12-18T11:59:00.000Z
tags: ["wordpress", "woocommerce", "php", "edge", "webassembly"]
draft: false
---

[Pagefeather](https://www.pagefeather.dev/) runs WordPress and WooCommerce as WebAssembly at the edge, in your own account. It started as WordPress on Cloudflare Workers, and Cloudflare is still the only supported target: the [0.5.0 post](/blog/pagefeather-0-5-0/) still holds. What changed since 0.5.0 is the shape of the project. The same engine now has five paths on other platforms, in two tiers, **Preview** and **Research**, and Pagefeather is becoming a multi-edge framework for WordPress: one PHP engine, and a thin host layer for each edge.

*Updated 2026-12-18:* we renamed the tiers. "Experimental" read as "not ready", and that undersold two of these paths. Every platform now has one of three tiers:

- **Supported:** in a release, measured against stock WordPress with the official test suites, installed by a stranger from the docs alone, and a results row for every claim. Cloudflare Workers.
- **Preview:** a `pagefeather` command installs a site in your own account, and installs, checkouts and recovery are measured. No conformance run yet. Bunny.net and Azion.
- **Research:** the engine runs there and we measure it, but there is no install path for a real site yet. Wasmer Edge, Gcore FastEdge and Deno.

*Updated 2026-12-17:* Azion Functions joined as a fifth path, FastEdge gained a CLI, and Wasmer gained managed MySQL, releases and a restore drill.

All five are on `main` and in no release, and no conformance suite has run on any of them. On a Preview path, read the limits below and keep a backup. The Research paths are for people who want to help build them. Each one runs in an account you own, and there is no hosted Pagefeather service on any of them.

## Why look past Cloudflare at all

The engine is PHP compiled to WebAssembly plus a JavaScript host. Nothing in the PHP half knows it runs in a Worker. We wanted to know how much of the Cloudflare glue was real dependency and how much was habit. The fastest way to learn that is to move the engine and see what breaks.

The order was: a local Deno host first (no account, quick loop), then Bunny.net Edge Scripting (a Deno-based edge), then Wasmer Edge with a different build of PHP, then Gcore FastEdge on plain standard WASI, then Azion Functions. Each step reused what the one before it taught us.

## Deno, on your own machine (Research)

The [local Deno runtime](https://github.com/skyphusion-labs/pagefeather/blob/main/runtime/deno/README.md) ([#2365](https://github.com/skyphusion-labs/pagefeather/pull/2365)) runs one WordPress site on a loopback address. It uses the pinned engine and keeps WordPress data, uploads and login keys in one local SQLite database. Two commands install and serve it.

It is a lab, not a host. It has no scheduled jobs, no mail and no WooCommerce. Its value is speed of iteration: we rehearsed SQL driver batching ([#2393](https://github.com/skyphusion-labs/pagefeather/pull/2393)), query shapes and OPcache choices there before paying for a deploy.

The [OPcache benchmark](https://github.com/skyphusion-labs/pagefeather/blob/main/research/deno-opcache/README.md) is a good example of a result that is not a simple win. Seven samples per mode on macOS arm64:

| Mode | Boot + first page (median) | Second page (median) | Process memory after first page |
|------|---------------------------:|---------------------:|--------------------------------:|
| Default | 662 ms | 305 ms | 263.2 MiB |
| Shared OPcache | 859 ms | 104 ms | 297.5 MiB |
| Prebuilt compressed archive | 1,116 ms | 94 ms | 323.4 MiB |

OPcache makes the second page three times faster and the first page slower, and it costs memory. Which one is right depends on how long an instance lives. Process memory on a laptop also is not isolate memory on an edge, so these figures do not transfer as-is.

## Bunny.net Edge Scripting (Preview)

Bunny's Edge Scripting runs Deno-flavoured JavaScript at the edge, so the Deno host moved over with few changes. The first proof was small: a WebAssembly import that suspends and resumes through JavaScript Promise Integration returned 42. The next was PHP 8.3 printing `echo-ok` from three cold starts, each booting in 383 to 535 ms. Then a WordPress publish ([#2421](https://github.com/skyphusion-labs/pagefeather/pull/2421)).

From there it grew into a [deployment path](https://github.com/skyphusion-labs/pagefeather/blob/main/deploy/bunny/README.md):

- **Two databases.** Bunny Database (SQLite) for basic experiments, or your own MySQL over verified TLS. Azure Database for MySQL is the tested option for WooCommerce.
- **An installer.** `deploy-example.py` builds the script, makes the Pull Zone and Shield rules, and installs WordPress. A `pagefeather bunny` npm command wraps it ([#2526](https://github.com/skyphusion-labs/pagefeather/pull/2526)). The command runs from a trusted checkout and is not in a published package yet.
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

## Wasmer Edge, on a WASIX build (Research)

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

Since then the path grew a day-two story on Wasmer-managed MySQL 8.4 in Roubaix ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#wasix-wasmer-storefront-and-recovery)):

- A private WooCommerce site saved an order and generated an image thumbnail. Media lives on a Wasmer volume that survived a staged release, its activation and a rollback.
- A full-site transfer restored into a fresh app and hostname. The administrator signed in with the original password, the order was there, and all three asset hashes matched.
- Home page median was 916 to 970 ms across those three checks, with four concurrent clients. That is slower than the Azure reading above; the two runs differ in region, database and client load, so do not compare them directly.
- A custom hostname passed TLS 1.3 with hostname verification ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#wasix-wasmer-custom-hostname-and-https)).

Not done: the path serves through PHP's development HTTP server, and a supported path needs a production HTTP host. Volumes exist in one region (Roubaix) today. Managed MySQL TLS runs with chain checks off, because Wasmer documents a private CA. Plugin installs in the lifecycle check returned HTTP 502, and a probe from Wasmer in Roubaix to Azure MySQL timed out. Recovering uploads over Wasmer's S3 endpoint took four attempts to get a byte-exact check ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#wasix-wasmer-uploads-recovery-over-s3)). No conformance suite has run on this path.

## Gcore FastEdge, on standard WASI (Research)

FastEdge was the hardest test of the four. It runs a standard WASI HTTP component: no JavaScript host, no sockets, no server process, and a short execution limit for each request. The [standard WASI path](https://github.com/skyphusion-labs/pagefeather/blob/main/research/wasi-edge/README.md) builds PHP and WordPress into one component with the PHP embed SAPI. It uses a PHP 8.5 SDK, not the pinned Pagefeather engine.

A component keeps no state between requests. So each request loads a SQLite snapshot of the site, and a write saves a new snapshot through an HTTPS bridge to a D1 database in your Cloudflare account. Each write carries a revision number, so two writers cannot silently overwrite each other.

What we measured on FastEdge pay-as-you-go ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#standard-wasi-on-gcore-fastedge)):

- The seeded WordPress 7.2 home page passed **12 of 12** requests at concurrency four, median 447.7 ms.
- WordPress created a post in 545 ms, and a separate REST read after restore found it. Of two concurrent writes with the same revision, one committed and the other got HTTP 412.
- With an application password, a REST create returned 201 and an edit 200. A new app pointed at the same bridge served the saved post.
- Login, the dashboard and core CSS and JavaScript worked, with the runtime and the browser assets in separate apps. One app with both exceeded the plan's memory limit on the first page.
- A guest page cache served a hit in 220 ms against a 496 ms render, and cookies and authorization bypassed it.
- A PNG and a WOFF2 font saved and downloaded byte for byte. Mail goes through an HTTP relay, because the PHP SDK has no TCP sockets.

Not done: WooCommerce. A full bank-transfer checkout passed in the local runners, at the same 128 MiB limit. On hosted FastEdge, no checkout has completed in any of the 52 recorded WooCommerce runs, across many packing and memory variants. The usual answer was HTTP 532, the execution limit, and sometimes on the catalog or add-to-cart step too.

New since the first version of this post: a `pagefeather fastedge` command ([#2752](https://github.com/skyphusion-labs/pagefeather/pull/2752), [guide](https://github.com/skyphusion-labs/pagefeather/blob/main/deploy/fastedge/README.md)). It adds a site on SQLite or on Azure MySQL through a relay, then checks, updates, rolls back and removes it. It keeps app credentials in FastEdge Secrets Manager. It still needs a prebuilt component and a relay you set up, and it runs from a trusted checkout. The [epic](https://github.com/skyphusion-labs/pagefeather/issues/2710) tracks the rest.

## Azion Functions, behind a Workers gateway (Preview)

Azion is the newest path ([#2790](https://github.com/skyphusion-labs/pagefeather/pull/2790) to [#2814](https://github.com/skyphusion-labs/pagefeather/pull/2814)). The pinned engine runs in Azion Functions. A generated Cloudflare Workers gateway sits in front of it and handles access, scheduled cron and mail handoff. The database is either a SQLite snapshot or a dedicated Azure MySQL schema through Hyperdrive. So this path is honestly two edges working together, not Azion alone.

It is also the most complete lifecycle of the five. The `pagefeather azion` command ([guide](https://github.com/skyphusion-labs/pagefeather/blob/main/deploy/azion/README.md)) covers `setup`, `add`, `update`, `check`, `backup`, `restore`, `rollback` and `remove`, and `remove` keeps your data.

What we measured, from a packed npm tarball ([rows](https://github.com/skyphusion-labs/pagefeather/blob/main/docs/results.md#persistent-azion-staging)):

- On both SQLite and managed MySQL, one `check` passed admin login, publishing, WooCommerce checkout and order readback, media, object cache, scheduled cron and a separate mail receipt.
- `rollback` reactivated the earlier release, and independent reads served the original revision after propagation.
- A SQLite backup restored into a new site byte for byte, and the restored site kept its login, post and WooCommerce order.

Not done: SQLite snapshots are capped at 1,900,000 bytes. On the restored SQLite site, a new cart write returned HTTP 503 before checkout. A first seed upload and a first dashboard read each needed a retry in some runs. MySQL recovery goes through the Azure workflow, not the CLI.

## What this means for Pagefeather

Nothing changes for the supported paths. The recommended setup is still MySQL on Azure, on Cloudflare Workers Paid. The built-in database path still runs [pagefeather.dev](https://www.pagefeather.dev/).

What the experiments bought is a cleaner engine and a new shape for the project. Code that was quietly Cloudflare-specific now sits behind a seam: SMTP submission is shared across Workers and Deno ([#2517](https://github.com/skyphusion-labs/pagefeather/pull/2517)), the SQL driver work started in Deno, and the CLI now has a subcommand per edge. That is what we mean by a multi-edge framework: WordPress stays WordPress, and each edge platform gets a host layer for requests, the database, media, cache, cron and mail.

It is not edge-neutral yet. FastEdge writes through D1, and Azion runs behind a Workers gateway with Hyperdrive, so Cloudflare still carries parts of two of the five. A path moves up a tier the same way the Cloudflare paths did: conformance runs against stock, a stranger run from the docs alone, and results rows for every claim. None of the five is Supported yet.

If you try one, use your own account, keep a backup, and please tell us what broke in [#1557](https://github.com/skyphusion-labs/pagefeather/issues/1557).
