---
title: "Pagefeather 0.8.0 is out, and the way ahead"
description: "Pagefeather 0.8.0 has a new PHP engine, working static files on new sites and safer failed requests. Also: what is already merged for the next version."
pubDate: 2026-12-31T10:30:00Z
tags: ["wordpress", "cloudflare", "mysql", "woocommerce"]
---

[Pagefeather 0.8.0](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.8.0) came out on December 26.
Pagefeather runs WordPress and WooCommerce on edge platforms, in your own accounts. Cloudflare Workers is the supported platform.

This release is pre-alpha. Test with it. Do not run a live shop on it yet.

## Update first if you have a 0.7.x site

In 0.7.x, a site from `site add` could serve pages with no CSS, JavaScript or images. In 0.8.0 the command uploads those files with the Worker, then reads some of them back. An existing 0.7.x site needs `site update` with the 0.8.0 package.

This covers the default Cloudflare edge, and Workers for Platforms with MySQL. It does not cover the built-in database on Workers for Platforms ([#4473](https://github.com/skyphusion-labs/pagefeather/issues/4473)), or a site that the one-click manager or the provisioning Worker makes ([#4495](https://github.com/skyphusion-labs/pagefeather/issues/4495)).

Before you update, check three things:

- **Object cache.** On the built-in database, the persistent object cache is now off by default. The update turns it off on a 0.7.x site. To keep it on, set `OBJECT_CACHE_L2=on` for the update.
- **Rollback.** Do not leave a site on an older release after a rollback from 0.8.0. An older release cannot replay some of the new undo log rows. [Read the limit](https://github.com/skyphusion-labs/pagefeather/blob/v0.8.0/docs/guide/limits.md#do-not-leave-a-site-on-an-older-release-after-a-rollback-from-080-4356).
- **Bunny.net with scheduled jobs.** An older release gave the site your QStash API token. Run `bunny update`, then rotate the token in Upstash. If the update cannot run, rotate the token now. See the [advisory](https://github.com/skyphusion-labs/pagefeather/security/advisories/GHSA-qrp2-f3g6-rjc8).

The [release notes](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.8.0) have the full steps, including the extra flag for Workers for Platforms sites that you update from a checkout.

## What is new in 0.8.0

### A new PHP engine

The new default engine frees the objects and closes the files that a request leaves open. The Worker also replaces a PHP runtime before it runs out of files, or after PHP was refused memory. A request that ends in a fatal error or a timeout can still leave objects in memory.

### Failed requests undo more of their work

This change is for the built-in database. In 0.7.2, a request could fail, show the visitor an error, and still keep some of its changes. In 0.8.0, if the request has sent nothing to an outside service, a failed write undoes its database changes.

The answer also tells you what happened. HTTP 503 with `x-write-loss: none` means the site can show that nothing was saved. HTTP 500 with `x-write-loss: unknown` means something may have stayed.

We tested this locally with injected failures, not on a hosted site. Some changes can still stay, for example those made before a table change.

### A lost visitor holds up a MySQL site for less time

On the MySQL path, a request whose visitor has left no longer keeps the PHP lock without a limit. This needs a Worker that gets the signal that the visitor left. We tested it live on Workers for Platforms only. A request can still wait behind a canceled MySQL run. In one load window with 100 clients, the longest wait was 48 seconds.

### Safer removal

On the default Cloudflare edge, `site remove` now checks that nothing else uses a resource before it deletes it. If it cannot prove that, it stops and deletes nothing. In 0.7.2 it deleted the Worker first and then reported what it kept.

### A management service, in Preview

`pagefeather manage` installs a service that answers for your sites over HTTP. In 0.8.0 its API cannot update, back up, restore or remove a site. Use the CLI for those.

### The one-click manager selects MySQL for a new store

This is the new default in the manager only. A direct API call that names no tier still gets the built-in database. WooCommerce on the built-in database is [experimental and unsupported](https://github.com/skyphusion-labs/pagefeather/blob/v0.8.0/docs/guide/limits.md#woocommerce-on-the-built-in-database-is-experimental-and-unsupported-4557). On that database, a checkout that fails part way can lead to a second order and a second payment.

## Test scores

We run the official WordPress and WooCommerce browser tests. These are the scores for 0.8.0, passed of expected:

| Setup | WordPress | WooCommerce | WooCommerce REST API |
| --- | --- | --- | --- |
| MySQL, standalone Worker | 103 of 118 | 217 of 229 | 214 of 214 |
| MySQL, Workers for Platforms | 103 of 118 | 216 of 229 | 214 of 214 |
| Built-in database, Workers for Platforms | 103 of 118 | not run | not run |
| Built-in database, standalone Worker | 103 of 118 | not run | not run |

Each score is from one run, on December 25. The runs used a checkout of `main`, not the published package. In an earlier run, a stock WordPress server passed 118 of 118 WordPress tests, 218 of 229 WooCommerce tests and 211 of 214 REST API tests.

One of the failures is a JPEG upload test. It is unstable, and we have not confirmed the cause. The [failing tests](https://github.com/skyphusion-labs/pagefeather/blob/v0.8.0/docs/results/failures/cqjdbq.md) are listed by name.

## Try it

Use Node.js 22 or later. Follow the [Workers Free guide](https://github.com/skyphusion-labs/pagefeather/blob/v0.8.0/docs/guide/start-here.md) to set up R2, your account ID and your API token. Then run this in an empty directory:

```sh
npx --yes pagefeather@0.8.0 site add my-blog --token-file ./my-blog.token
```

This makes a plain WordPress site with the built-in database. For MySQL, follow the [Workers Paid guide](https://github.com/skyphusion-labs/pagefeather/blob/v0.8.0/docs/guide/start-paid.md).

## The way ahead: the next version

The next version is close. We plan it for soon after January 1. It ships when a release candidate passes its test round, so that is a plan and not a promise. The last candidate round, on an earlier build, found new failures in the store tests.

The work has one theme: a site keeps its data, and it says so when something fails. These changes are already merged on `main`. They are not in 0.8.0.

**Your data**

- On the built-in database, no visitor can start PHP on a half-finished import. Before, a visit could make the restore fail.
- `site backup` compares a SQLite export with row counts from the same copy. A write during the backup no longer makes the check fail.
- A database dump keeps large integers exact, and an import checks the whole file before it sends the first part.
- The SQLite layer handles more table changes, such as renamed tables and indexes.

**Honest answers**

- A MySQL write that times out is reported as unknown. In 0.8.0 the site could say that nothing was saved, although MySQL could still apply it.
- `wp_mail()` returns false when the site has no mail sender, and Site Health tells you how to set one.
- On the built-in database, a site with full storage says that its storage is full.
- `site update` checks the homepage after the upload. It also names the version to go back to.

**Install and versions**

- A new MySQL site gets a safe `sql_mode`, so an install works with the MySQL 8 defaults. A new deploy keeps the mode of a site that is already live. We tested the `deploy.sh` part with stand-ins, not with a live deploy.
- WooCommerce moves from 11.2.1 to 11.4.2.

You can follow the open work on data safety in the [Cloudflare epic](https://github.com/skyphusion-labs/pagefeather/issues/4875). The [release process epic](https://github.com/skyphusion-labs/pagefeather/issues/4733) tracks the candidate round.

## The paths after that

These are open plans. Parts of them can land in the next version, but we do not promise a version or a date for any of them.

- **Go live from the default install.** Add your own hostname with one command, and see on one screen if Pagefeather fits your site. ([#4663](https://github.com/skyphusion-labs/pagefeather/issues/4663))
- **Security releases on a clock.** A stated time from a WordPress or WooCommerce security release to your site. ([#4659](https://github.com/skyphusion-labs/pagefeather/issues/4659))
- **Full site management over the API.** Update, roll back, back up, restore and remove a site through the management service. ([#4540](https://github.com/skyphusion-labs/pagefeather/issues/4540))
- **A published speed budget.** Targets for cached pages, admin pages and checkout on MySQL, with a check that goes red when we miss them. ([#4664](https://github.com/skyphusion-labs/pagefeather/issues/4664))
- **A second proven edge.** A checked bar for each platform, with Bunny.net as the first to try to pass it. ([#4665](https://github.com/skyphusion-labs/pagefeather/issues/4665))

Do you want to help? Install 0.8.0 on a test account and [tell us how it went](https://github.com/skyphusion-labs/pagefeather/issues/1557).
