---
title: "Pagefeather 0.5.0: Azure MySQL, one npx command, and four releases in four weeks"
seoTitle: "Pagefeather 0.5.0: Azure MySQL and one npx command"
description: "What changed in Pagefeather between 0.2.0 and 0.5.0: Azure Database for MySQL is the recommended host, an attested npm package makes a site with no clone, and the built-in database stopped saying 'saved' for a write it lost. With the limits next to each one."
seoDescription: "Pagefeather 0.2.0 to 0.5.0: Azure MySQL recommended, an attested npm package, honest write errors on b-dosql, and the measured limits."
pubDate: 2026-12-14T12:00:00.000Z
updatedDate: 2026-12-18T12:01:00.000Z
tags: ["cloudflare", "wordpress", "woocommerce", "php"]
draft: false
---

[Pagefeather](https://www.pagefeather.dev/) runs WordPress and WooCommerce on Cloudflare Workers, in your own Cloudflare account. The [first post](/blog/wordpress-on-cloudflare/) was about the method: measure every approach, then build the one that holds. This post is about what the repository did with that method in the four weeks since.

Version [0.5.0](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.5.0) shipped on 2026-12-14. It is still pre-alpha. Test with it. Do not run a real shop on it yet.

Since 17 November the repository took 841 commits up to the 0.5.0 tag: 114 `feat`, 379 `fix` and 17 `perf`. The fix count is the honest part. Most of the work was making each path do what its docs say.

## The releases

| Version | Date | What it was for |
|---------|------|-----------------|
| [0.2.0](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.2.0) | 2026-11-28 | The first release for outside testers, on the MySQL path |
| [0.2.1](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.2.1) | 2026-11-30 | A security release (two advisories, below) |
| [0.3.0](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.3.0) | 2026-12-03 | The built-in database stops hiding a lost write |
| [0.4.1](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.4.1) to [0.4.3](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.4.3) | 2026-12-09 to 12-10 | The `pagefeather` npm package |
| [0.5.0](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.5.0) | 2026-12-14 | Azure MySQL recommended; one command for one MySQL site |

0.4.0 is missing from that table on purpose. Its asset upload hit GitHub's secondary rate limit after 180 of 205 files. The bundle was never verified or attested, and npm never got the package. Release assets are never replaced, so the release is marked "do not use", and 0.4.1 is the same code with a paced, checked upload.

## Azure Database for MySQL is the recommended host

0.2.0 pointed new stores at PlanetScale. 0.5.0 points them at Azure Database for MySQL, Flexible Server. PlanetScale stays supported. It is no longer the default ([#2301](https://github.com/skyphusion-labs/pagefeather/issues/2301)).

The reason is a measured query count, not a preference. Pagefeather keeps the WordPress object cache valid across isolates with version counters, and those counters need database triggers. PlanetScale has no triggers, so the counters are off there. In a paired run on 2026-12-12, the same WordPress arm made a mean of 31 statements a request on Azure and 62 on PlanetScale ([#2300](https://github.com/skyphusion-labs/pagefeather/issues/2300#issuecomment-7650106841)). Time per statement was about the same. Twice the statements is twice the round trips to a database that sits outside Cloudflare.

What came with the switch:

- **`onboard azure`** makes a database for each site and a least-privilege user that can reach only that database ([#2305](https://github.com/skyphusion-labs/pagefeather/issues/2305), [#2306](https://github.com/skyphusion-labs/pagefeather/issues/2306)). It has no default host. You name the server.
- **An `azure-mysql` Terraform module** makes one flexible server per environment ([#2303](https://github.com/skyphusion-labs/pagefeather/issues/2303)).
- **Hyperdrive checks the server's name.** It connects with `VERIFY_IDENTITY` and the DigiCert Global Root G2 CA, not only with "some TLS".

The limits, from the [cost page](https://github.com/skyphusion-labs/pagefeather/blob/v0.5.0/docs/guide/cost.md): Azure bills you apart from Cloudflare. The smallest server (B1ms) is about $14.71 a month and the production profile (B2s) about $53.32, read 2026-12-12. Burstable servers have no high availability. PlanetScale gives you one Cloudflare bill and a primary with two replicas, at about $39 a month and twice the queries. Both are honest choices. We recommend the faster one.

0.5.0 also adds Hyperdrive setup for AWS RDS, Aurora and Google Cloud SQL. Those have offline tests only. They never ran live, so do not read that line as support.

## One command, no clone

0.2.0 needed a clone of the repository, Terraform and a shell script. Since 0.4.1 there is an npm package. 0.5.0 adds the `worker` group:

```sh
export CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=...
npx pagefeather@0.5.0 worker add --kind a my-site \
  --hyperdrive <config-id> --placement azure:<region> \
  --token-file ./my-site.token
```

That makes one MySQL site as its own Worker on Workers Paid ([#2230](https://github.com/skyphusion-labs/pagefeather/issues/2230)). Some choices in it are worth copying:

- **The bundle is pinned and attested.** The package carries the digest of the release's checksum file. CI writes that pin only after the GitHub artifact attestation verifies. The package is published from the tag with npm provenance, with no npm token anywhere. If a release's assets change after the build, every install of that version stops. A fail-closed install is the point.
- **Ownership is a tag on the Worker, read from your account every time.** `worker remove` and `worker update` act only on a Worker with the `pagefeather-standalone` tag. `worker add` refuses any name that exists, tagged or not. A Worker you made by hand is never changed.
- **The admin password never reaches the screen.** It goes to a new file, mode 600, and the JSON output names the file.
- **The plan check is a real upload.** No Cloudflare read tells Workers Free from Workers Paid. So the command uploads a small probe Worker, deletes it, and reads back that it is gone. On Free the upload is refused, and nothing is made or billed.
- **Secrets stay off the command line.** The command refuses a credential as an argument, and it scrubs credential values from every line it prints.

The package also taught us something about the Cloudflare API. For about two minutes after a write, reads of a new Worker flip between present and absent. One 404 is not proof. So `worker add` reads "no Worker by this name" twice, 120 seconds apart, and an add takes at least two minutes. The 0.4.x patches were the same lesson in other places: every read-back after a create or delete is now a bounded poll.

The limit: `worker add --kind a` has not run end to end on a Paid account yet, and the release candidate has no row for the npx paths ([limits](https://github.com/skyphusion-labs/pagefeather/blob/v0.5.0/docs/guide/limits.md#what-the-rc1212-runs-did-not-cover)). The many-sites commands moved under `pagefeather wfp`. The 0.4 spelling still works until 0.6.0.

## The built-in database stopped lying about writes

The built-in database path (b-dosql) runs PHP and SQLite in one Durable Object. It needs no MySQL server, and it is what [pagefeather.dev](https://www.pagefeather.dev/) runs on. Under WooCommerce write load, the platform can reset that object for memory, and a write in flight can be lost ([#1572](https://github.com/skyphusion-labs/pagefeather/issues/1572)).

We did not fix that. 0.3.0 fixed the worse part: a request whose write was not kept no longer answers success. It answers a visible error that says what may have been saved, and it logs a `write-loss` event that names the failed statements. Mail that the failed request would have sent is held. A PHP run that makes no progress is ended, and the site serves again.

The engine also got lighter. The lazy-body engine loads OPcache bodies when it needs them, from hot and cold packs, and it is now the default pin ([#1556](https://github.com/skyphusion-labs/pagefeather/issues/1556)). The SQL driver's cache holds nothing on admin and REST paths (peak memory -15 MiB on a batch).

On the 0.5.0 candidate, b-dosql passed 171 of 229 WooCommerce tests. In run #1682, on 0.3.0, it passed 82. Those are different runs, one each, so read the gap as a direction, not a measured gain. *Updated 2026-12-18:* we no longer recommend WooCommerce on b-dosql at all until its write-loss defects are fixed. Use MySQL for any store.

## Conformance against stock

We run the official WordPress and WooCommerce test suites against each path, and against stock WordPress with the same versions (WordPress 7.1.5). Run rc1212, on the 0.5.0 candidate, Azure MySQL in eastus, one run per arm:

| Path | WordPress | WooCommerce | WooCommerce REST API |
|------|-----------|-------------|----------------------|
| Stock WordPress (reference) | 22 of 22 | 224 of 229 | 211 of 214 |
| Approach A (one Worker, MySQL) | 19 of 22 | 193 of 229 | 214 of 214 |
| Workers for Platforms, kind a (MySQL) | 22 of 22 | 192 of 229 | 214 of 214 |
| Workers for Platforms, b-dosql | 19 of 22 | 171 of 229 | 239 of 244 |

Most MySQL failures are LATENCY: a slow admin page in the test window ([#1078](https://github.com/skyphusion-labs/pagefeather/issues/1078)). One run per arm means a latency failure is not reproduced. The rows and their commands are in [results.md](https://github.com/skyphusion-labs/pagefeather/blob/v0.5.0/docs/results.md#2232-rc2-conformance-on-azure-mysql-paid-window-w5-sprint-rc1212). CI builds the README table from that file, so the two cannot drift.

## Stranger runs

A suite proves the code. It does not prove the docs. So a seat with no memory of the repository follows only the docs, on a fresh account, path by path, and records each defect it hits on [#1861](https://github.com/skyphusion-labs/pagefeather/issues/1861). On the release candidates, the Free start, an import into a b-dosql site, a kind a install on Azure MySQL, and an import into approach A each passed.

Those runs changed the docs more than any review. One example: a stranger run on Workers Free showed that two token permissions are enough to deploy and destroy a b-dosql site. Account Settings Read, which the docs had asked for since the start, is not needed. Another found that WooCommerce does not install on Workers Free at all ([#2178](https://github.com/skyphusion-labs/pagefeather/issues/2178)), so the Free start now says so before step 1.

## Security

0.2.1 fixed two high advisories. A new site served the WordPress browser installer to anyone until the operator install had run ([GHSA-26r2-hxj7-v47p](https://github.com/skyphusion-labs/pagefeather/security/advisories/GHSA-26r2-hxj7-v47p)). A path that named a PHP file without ending in `.php` returned its source, salts included ([GHSA-jh67-v8qc-6p8h](https://github.com/skyphusion-labs/pagefeather/security/advisories/GHSA-jh67-v8qc-6p8h)). If you ran 0.2.0, upgrade, change `WP_SALT`, deploy again, and check your admin users.

Since then, each child process of the deploy gets only the secrets it needs, and a first deploy over an existing Worker is refused.

## What is still open

- **b-dosql under WooCommerce load** loses writes after memory resets ([#1572](https://github.com/skyphusion-labs/pagefeather/issues/1572)). It now says so. It is not fixed.
- **WfP kind a `site import`** puts the build live but ends with exit 1 and records no build inputs ([#2511](https://github.com/skyphusion-labs/pagefeather/issues/2511)).
- **The container path (c1)** was not run in conformance ([#2489](https://github.com/skyphusion-labs/pagefeather/issues/2489)).
- **Admin and checkout are slow on MySQL.** A first request on a cold isolate costs 3 to 9 seconds more ([#1169](https://github.com/skyphusion-labs/pagefeather/issues/1169)).
- **AWS and Google Cloud MySQL** have offline tests only.

The full list is the [limits page](https://github.com/skyphusion-labs/pagefeather/blob/v0.5.0/docs/guide/limits.md). Read it before you build.

## Try it

Start at [pagefeather.dev/get-started](https://www.pagefeather.dev/get-started/), or run `npx pagefeather@0.5.0 --help`. If you set it up on a fresh Cloudflare account, tell us how it went in [#1557](https://github.com/skyphusion-labs/pagefeather/issues/1557). A failed deploy on a plan we have not tried is a useful result too.
