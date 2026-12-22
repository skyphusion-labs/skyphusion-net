#!/usr/bin/env node
// CI gate over the BUILT Worker config, run after `astro build`. skyphusion-net#200.
// The live Worker is assets only. The Astro adapter can add bindings that cloudflare.config.ts
// never declares (SESSION KV, IMAGES), and a deploy would then create them. This gate fails on
// any binding other than ASSETS of type assets.
// It reads every workers/*/worker.config.json except `prerender`, the build-time Worker that
// `cf deploy` does not publish. It checks `env` only, not the Worker script or triggers.
// Exit 1 on a disallowed binding. Exit 2 when it cannot measure (no output, or unreadable).
// Usage: node scripts/check-bindings.mjs [workersDir]
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

/** Problems for one built worker config. */
export function checkBindings(worker, config) {
  return Object.entries(config.env ?? {})
    .filter(([name, binding]) => !(name === "ASSETS" && binding?.type === "assets"))
    .map(([name, binding]) => `${worker}: declares binding ${name} (${binding?.type ?? "unknown type"}); only ASSETS is allowed`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const dir = resolve(process.argv[2] ?? ".cloudflare/output/v1/workers");
  const unmeasured = (why) => { console.log(`::error::UNMEASURED: ${why}`); process.exit(2); };
  if (!existsSync(join(dir, "default", "worker.config.json"))) unmeasured(`no default/worker.config.json under ${dir}. Run the build first.`);
  const problems = [];
  const workers = readdirSync(dir).filter((w) => w !== "prerender");
  for (const w of workers) {
    let config;
    try { config = JSON.parse(readFileSync(join(dir, w, "worker.config.json"), "utf8")); }
    catch (e) { unmeasured(`cannot read ${w}/worker.config.json: ${e.message}`); }
    problems.push(...checkBindings(w, config));
  }
  for (const p of problems) console.log(`::error::${p}`);
  console.log(`check-bindings: workers=${workers.join(",")} problems=${problems.length}`);
  process.exit(problems.length ? 1 : 0);
}
