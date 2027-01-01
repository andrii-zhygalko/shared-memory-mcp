# Installing on your Cloudflare account

This guide describes operator actions for a **new isolated installation**. The
memory core passed a bounded fresh-cloud rehearsal; see [verification](verification.md).
The rehearsal used new resources in the existing owner's account, not a newly
created Cloudflare account or an independent reader following the guide. Those
setup paths, production capacity and cost qualification remain unverified. The
development machine's existing service is not a deployment target. Use fictional text for the first rehearsal.

Run this guide from the root of a source checkout with its development dependencies
available. The npm archive does not include the `scripts/` operator tools: its
`npm run init`, `doctor` and `client` commands cannot run from the extracted archive
or the standalone macOS app. Installing the local `shared-memory` CLI separately
does not provide these cloud operator scripts.

## 1. Verify locally

Use Node 22.22.x, run the README commands, and inspect the disabled template.
The bootstrap schema is for a new empty database; do not apply it to an existing
personal deployment. There is no automatic upgrade path from the private source deployment.
Version 0.2.0 adds `0002_oauth.sql` to this public package's bootstrap sequence.
Use only the top-level `migrations/` directory for this installation. The SQL
snapshots under `src/memory/migrations/` preserve earlier contract tests and are
not an additional deployment sequence.

### Upgrading public D1 from the 0.8 schema

Pause writers (including scheduled jobs), verify the target and take a
[verified backup](backup.md#create-and-check-a-snapshot). D1 backups exclude OAuth KV.
Check the actual schema against the public 0.8 bootstrap plus OAuth or the current
fresh schema; migration names alone cannot detect drift. Stop on unknown or
partially upgraded schemas. With `0001` and `0002` recorded, use `wrangler d1
migrations list` with the same database, `--remote` and config as below.
Only `0003_capacity_attestations.sql` should be pending. Apply it as one
Wrangler migration, never by running individual statements: it replaces the
receipt guard and adds capacity and attestation objects. It also works after
the current fresh bootstrap. Prior receipts are not retroactively signed.
Verify the guard, row counts, foreign keys and migration history before
resuming traffic. On failure keep writes paused and check the schema before retrying.

## 2. Prepare your own configuration

`npm run init -- --name my-memory --origin https://YOUR_HOST --github-owner-id N --github-client-id ID` writes
`config/worker.local.json` from the template with random rate-limit namespaces and prints the commands that remain.
It is offline: it never contacts Cloudflare, reads a secret or deploys. Editing the copy by hand, as below, is equivalent.

Copy `config/wrangler.example.json` to `config/worker.local.json` (ignored by Git).
Log into your own Cloudflare account with Wrangler, create a new D1 database and
put its ID/name in the local configuration. Choose the instance's HTTPS hostname
and set `MEMORY_PUBLIC_ORIGIN` to its exact origin.
Leave `MEMORY_ENABLED=false` during preparation. Choose unused positive-integer
rate-limit namespace IDs in your account; sharing IDs shares counters.

The template disables workers.dev and preview URLs. For a personal trial, opt
into `workers_dev: true` in your local configuration and use your account's
Workers hostname. Alternatively configure your own domain and its route.
The placeholder example.invalid is not a working service address. A purchased
domain is optional. See [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/),
[Worker configuration](https://developers.cloudflare.com/workers/wrangler/configuration/)
and [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/).

For example, the following command changes **your selected remote database**:

```sh
npx --no-install wrangler d1 migrations apply YOUR_DATABASE --remote --config config/worker.local.json
```

For a local schema rehearsal use `--local --persist-to /tmp/memory-rehearsal`
instead of `--remote`. The fresh-schema unit test and real D1 contract tests
exercise schema creation separately from cloud account provisioning.

After replacing placeholders, run an offline preflight:

```sh
npm run doctor -- --config config/worker.local.json
```

It checks owner/origin/collections, rate-limit bindings, placeholders and the
extra bindings needed for OAuth/semantic search. It prints the exact GitHub
callbacks to register and never loads a secret store or contacts your account.
A passing result does not verify resource existence, account plan, Worker secrets
or an actual login. The committed placeholder template intentionally fails it.

## 3. Configure owner review

Create a GitHub OAuth App for your own installation. Its callback is exactly
`https://YOUR_HOST/review/github/callback`. Set your public client ID and numeric
GitHub owner ID in the local configuration. Store the client secret through the
interactive secret command, never in a file or a command argument:

```sh
npx --no-install wrangler secret put GITHUB_CLIENT_SECRET --config config/worker.local.json
```

The app asks for no repository scope. This login proves the owner's identity for
review. Optional MCP client OAuth additionally uses the exact
`https://YOUR_HOST/oauth/github/callback` callback; follow [OAuth setup](oauth.md)
before enabling it. Existing GitHub permissions
or account policy may affect the login and should be checked in the rehearsal.

### Review proposals and stored memory

Open `/review` to see the oldest pending proposal in **Inbox**. The queue
shows up to 60 proposals, including a separate group for approvals that
have not been saved. On small screens, use **Show list** to switch items.
A proposal link (`/review?p=…`) opens just that proposal after sign-in.

Check the text, changed fields and evidence before approving. For OAuth
clients identified by a web address, **Proposed by** shows its host, such as
`claude.ai`. **Exact command, digest and proposer ID** shows the complete
operation and the full ID of the connection. A version conflict
blocks approval. An explicit contradiction or supersession warns that
approval will mark facts as contested. Discarding removes proposal text.

**Review batch** appears for a collection with at least two eligible new
facts or updates in the queue. Read the full list before approving. Only
the oldest proposal for a given fact can be saved in that batch. Check the
reported counts and any **Approved but not saved** entries. An approval can
remain unwritten if the collection is full or the current version changed.
Approve logical deletions individually. These hide facts from agents and
retain text in history.

**Library** (`/review/library`) shows up to 400 stored facts grouped by
collection, including expired, future and logically deleted facts. Export
a collection as JSON to keep a copy. To erase text from all versions,
open **Manage memory**, review the permanent deletion warning and confirm.
The ID cannot be reused. Database recovery copies can retain text for up
to seven days.

## 4. Choose client authentication

For Claude, ChatGPT or OpenCode OAuth, follow [OAuth setup](oauth.md), then return
to the enable/rehearse step below. It adds a dedicated KV namespace and the
second exact GitHub callback. Registered bearer tokens remain an independent
option for clients accepting fixed credentials.

### Register a bearer client and grant a collection

The operator tool stores a new token in a private directory outside this
repository; the database receives its hash. Importing the tool does nothing.
It requires an explicit `--local` or `--remote` target.

```sh
npm run client -- create assistant-a memory:read memory:write --config config/worker.local.json --database YOUR_DATABASE --remote
npm run client -- grant assistant-a shared memory:read memory:write --config config/worker.local.json --database YOUR_DATABASE --remote
```

`YOUR_DATABASE` must be the actual lowercase D1 database name. Token files default
to `~/.local/state/shared-memory-mcp/tokens/`; set `MEMORY_REVIEW_TOKEN_DIR` to an
explicit private directory if needed. Do not put it under the checkout. A newly
created client has no collection access until granted. Each grant is capped by
the scopes given at creation. Restrict `MEMORY_REVIEW_COLLECTIONS` to the intended
collection names; there are at most eight configured collections.

Bearer tokens expire 30 days after issuance. Use `list` (no label) with the same
target options to inspect metadata and expiry without token values. To renew,
create a new client label, grant only its needed collections, update that client
and revoke the old label. Expired tokens cannot be reactivated by adding grants.

To revoke, use the same options with `revoke assistant-a`. To remove just one
collection grant use `ungrant assistant-a shared`. Token files are retained for
the operator to remove; revocation in D1 is what denies subsequent requests.

## 5. Enable and rehearse

Set `MEMORY_ENABLED=true`, keep `AUTH_GUARDS_REQUIRED=true`, and deploy only after
reviewing the local config, bindings and budget. This command publishes to your
account and is intentionally absent from package scripts and CI:

```sh
npx --no-install wrangler deploy --config config/worker.local.json
```

Verify: anonymous MCP denied, wrong token denied, owner GitHub sign-in succeeds,
writer proposes fictional content, the owner approves it, a second client reads
the correct version, read-only clients cannot propose, and revocation takes effect.
The local tests use a GitHub substitute; they do not replace this real-browser test.

## Optional semantic search

Canonical text and versions stay in D1. Workers AI computes embeddings;
Vectorize stores the vectors in a derived index. The Worker verifies returned
candidates against current D1 state before exposing their canonical content.

Lexical search needs no AI binding or cron. Semantic/hybrid search requires:

- `AI` Workers AI binding and a **dedicated** `MEMORY_VECTORS` index, 1024 dimensions,
  cosine metric, with metadata indexes `kind`, `owner_id`, `collection_id`,
  `embedding_version`.
- `MEMORY_SEARCH_ENABLED=true`, `MEMORY_SEARCH_COLLECTIONS=shared` and an explicit
  `MEMORY_MIN_SIMILARITY` between 0 and 1. The previous small fictional BGE-M3
  experiment used 0.45; this is not a threshold calibrated for your documents.
- An explicitly configured scheduled trigger, for example once per minute.
  The handler processes one scoped job per invocation. Queries never run indexing.

With semantic indexing disabled, searches default to lexical and D1 keeps the
jobs for later. Explicit semantic-only search fails when it needs embeddings,
and explicit hybrid reports a lexical fallback. See [cloud search and index
status](architecture.md#cloud-search-and-index-status) for response fields.
Enabling AI/indexing is a separate account-cost and
data-processing choice. Neither the template nor npm scripts enables it silently.

See [Vectorize metadata indexes](https://developers.cloudflare.com/vectorize/reference/metadata-filtering/)
and [BGE-M3](https://developers.cloudflare.com/workers-ai/models/bge-m3/).

### Inspecting and recovering indexing jobs

Use an authorized read-only D1 session for the intended database. This query
groups unfinished jobs without exposing text, identifiers or lease tokens.
Restrict it to the relevant owner and collections when operating a shared store.

```sql
SELECT operation, state, last_error_code, count(*) AS jobs,
       max(attempts) AS most_attempts,
       min(max(available_at_ms, coalesce(lease_until_ms, 0))) AS earliest_due_ms
FROM memory_index_jobs
WHERE state <> 'done'
GROUP BY operation, state, last_error_code;
```

Times are Unix milliseconds. A running row with an expired lease can indicate
an interrupted invocation even with no error code. The atomic claim reserves a
30-second lease and the next retry time before external work starts. A first
interruption can be reclaimed after the lease. Subsequent attempts reserve
2, 4, 8, then 15 minutes from claim, capped at 15 minutes. A caught error also
requires at least one minute from failure. Processing resumes on an eligible
tick. Fresh jobs sort by head update time alongside retries by due time, so a
failing job moves back and later arrivals cannot continually jump a due retry.

Check scheduled outcomes as well as the fixed `memory_index_pending` warnings.
An abrupt termination can skip logging. Restore the provider, configuration,
storage or execution capacity and let the scheduler retry. Persistent invalid
input needs investigation and, where appropriate, a normal approved correction.
A superseded job cleans up its own version. Delete and purge cleanup also retry
until successful, including after a partial external deletion. Keep the affected
collection scheduled until cleanup is confirmed. Never mark jobs done manually,
reset active leases, replay approvals or edit canonical rows for recovery.
For a missing job or changed fingerprint, the existing owner-scoped
`rebuildIndex` helper is a maintenance operation. Pause indexing and verify the
target collection and backup first. It resets the collection's markers and
starts each requeued head at zero attempts. Ordinary retries retain their history.

A completed purge cannot fence an external upsert already in flight. A worker
that catches a failure after starting publication and losing its lease requeues
an already completed purge for that ID (`LATE_UPSERT`). It leaves active leases
alone. A residual vector can still remain if execution stops before recovery
or the service applies the write after cleanup. Canonical reads still exclude
the purged fact. If this race is suspected, pause indexing, let in-flight
writes settle and verify external
cleanup separately. A maintenance rebuild requeues retained purge tombstones.

## Operations and limits

Workers, D1, Vectorize and inference have separate quotas and costs. No zero-cost
or Free-plan capacity guarantee is made. [Rate limits](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
are approximate per location, not a global usage or billing ceiling.

Keep raw memory text and auth headers out of logs. Record deployed source and
configuration versions, establish backup ownership and rehearse recovery before
depending on the service. Schema changes need compatible migrations; reverting
Worker code does not remove tables, cron triggers or derived jobs.

## Upgrading 0.2.x to 0.3.0

No schema migration is added. The server now enforces a 30-day age limit on
registered bearer tokens using their existing issuance timestamp. Reissue tokens
older than that before depending on the new Worker. Review sessions, including
old rows with a later expiry, are capped at 12 hours from login; sign in again
when needed. New OAuth consent defaults to read-only and explicit collections.
Existing approved OAuth grants remain valid within their existing ceiling.

Prepare an [encrypted D1 snapshot](backup.md) before deployment and test recovery
on an isolated target. A code rollback changes credential policy; do not treat
it as a way to extend expired credentials. No schedule or paid resource is
created by installing this version.

## Upgrading 0.3.x to 0.4.0

No schema migration, binding or configuration change is added. `search_facts`
gains the `exact` mode, and every mode now also looks up fact IDs mentioned
inside a question; clients see the new mode after listing tools again. Existing
proposals, approvals, facts and index jobs are unchanged. The retrieval eval
runs only on a local copy and never reads a deployed database.
