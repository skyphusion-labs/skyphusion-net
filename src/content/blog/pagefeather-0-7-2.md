---
title: "Pagefeather 0.7.2: What failed during setup?"
description: "Pagefeather now tells a failed workers.dev lookup from an unreachable site, detects partial MySQL installs and checks Pages history before deleting storage."
pubDate: 2026-12-21T23:02:13Z
tags: ["wordpress", "cloudflare", "mysql"]
---

[Pagefeather 0.7.2](https://github.com/skyphusion-labs/pagefeather/releases/tag/v0.7.2) is out. This pre-alpha patch changes what the CLI tells you when a WordPress install goes wrong.

Suppose you ask for the status of a site. First the CLI needs to find its
`workers.dev` address. Then it can try to reach WordPress. If the first step
fails, you still have no answer to the second question. In 0.7.2 the CLI
reports the lookup failure separately. That gives you a reason to check the
address before you start troubleshooting WordPress.

## Setup and removal

On Azure, Pagefeather checks the Hyperdrive ID before it sets up or reuses
a database connection. If a previous install stopped after creating only
some of the WordPress tables, the MySQL installer now reports the incomplete
schema.

At the other end of a site's life, the CLI checks the deployment history of
static Cloudflare Pages projects before deleting storage. Give the token
Pages Read permission for that check. If the CLI cannot rule out another
user of the storage, it keeps the storage.

## Try a WordPress site

Use Node.js 22 or later. Follow the [Workers Free guide](https://github.com/skyphusion-labs/pagefeather/blob/v0.7.2/docs/guide/start-here.md)
to set up R2, your account ID and your API token. In an empty directory, pick
a new site name and a new file for its site token.

```sh
npx --yes pagefeather@0.7.2 site add my-blog --token-file ./my-blog.token
```

This creates a site in your Cloudflare account with SQLite. Keep the token
file private. Use plain WordPress on Workers Free. For MySQL, follow the
[Workers Paid guide](https://github.com/skyphusion-labs/pagefeather/blob/v0.7.2/docs/guide/start-paid.md).

## One restore still needs care

During [release testing](https://github.com/skyphusion-labs/pagefeather/blob/v0.7.2/docs/results/runs/3756-cli-candidate.md),
the first SQLite import returned HTTP 404. The same backup restored under a
fresh site name on Workers Paid. The [cause remains open](https://github.com/skyphusion-labs/pagefeather/issues/3807).

If you see that error, verify that the cleanup command names the incomplete
target. Follow the [cleanup steps](https://github.com/skyphusion-labs/pagefeather/blob/v0.7.2/docs/guide/limits.md#L262)
and confirm that cleanup succeeded before you retry with a new name.
Track the [full 0.7.2 test round](https://github.com/skyphusion-labs/pagefeather/issues/3790) separately.
