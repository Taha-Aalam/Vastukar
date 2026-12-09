# Full-suite failure report — main @ 7a96e441

Branch: `fix/full-suite-failures` (one PR, not merged). Reproduction was done in
a fresh worktree from `7a96e441` with Python 3.12.3 / pytest 9.2.0 (the versions
CI resolves) and Node 24.13.0 (the version `ci.yml` pins). The comparison
baseline is `b04178d9`, the 2026-11-22 main head. Classification follows
`docs/ci-failure-audit.md` on `audit/pr-ci-failures`: (i) stale encoding /
fixture drift, (ii) real regression, (iv) environment with evidence, (v)
pre-existing on main outside push coverage. No test was deleted, skipped,
xfailed, given a longer timeout, or had an assertion weakened. Where an
expectation is genuinely obsolete it is left failing for the owner's decision.

## Part 1 — CI Full Suite (run 46136474321, 2026-11-28)

8 of 35 jobs failed: shards 1/2/4/5/7, macOS and Windows embedded PG, and the
roll-up gate. Every first error below is quoted from a downloaded job log
(`140952789230`, `140952789298`, `140952789396`, `140952789116`,
`140952789112`, `140952788849`, `140952789043`, `141013974646`). Timings are
local pytest call times on this 2-core host; embedded-PG boot can dominate
them, so they establish reproduction, not CI speed.

| Test | Lane(s) | CI first error | Repro on 7a96e441 | Repro on b04178d | Class | Fix commit | Files changed | Final local result |
|---|---|---|---|---|---|---|---|---|

| `tests/integration/test_bim_element_context.py::test_element_context_composes_boq_link_with_cost` | 1/macOS/Win | AssertionError: assert 'warning' in ('pass', 'unchecked') | yes (1.25s call; 13/13 fail in 175.3s batch) | yes (1.28s call; 13 fail in 194.4s batch) | (v) | — left for owner | — | left failing - obsolete expectation |
| `tests/integration/test_bim_model_from_document.py::test_dwg_document_flagged_needs_converter` | 1/macOS/Win | AssertionError: 400 {'code':'drawing_use_dwg_takeoff'} vs assert 400 == 201 | yes (3.26s) | yes (3.15s) | (v) | — left for owner | — | left failing - obsolete expectation |
| `tests/integration/test_bim_model_from_document.py::test_non_cad_document_rejected` | 1/macOS/Win | AttributeError: 'dict' object has no attribute 'lower' | yes (0.09s) | yes | (v) | — left for owner | — | left failing - obsolete expectation |
| `tests/integration/test_bim_parquet_observability.py::test_parquet_failure_surfaces_in_metadata_and_log` | 1/macOS/Win | AssertionError: Error string must mention the original message, got 'OSError: Parquet write failed, see the server log' | yes (0.93s) | yes (1.47s) | (v) real bug | `3f6d2cb6` | backend/app/modules/bim_hub/router.py | PASS |
| `tests/integration/test_boq_pdf_details_routes.py::test_a_viewer_reads_but_cannot_write` | 1/macOS/Win | AssertionError: viewer PATCH returned 200 with edited BOQ details | yes (0.44s) | yes (0.58s) | (v) | — left for owner | — | left failing - obsolete expectation |
| `tests/integration/test_boq_pdf_route_is_the_editors_pdf.py::test_the_editor_query_is_honoured` | 1/macOS/Win | AssertionError: assert '353.15' in PDF text (actual quantity 353.147) | yes (2.38s) | yes (0.80s) | (v) | — left for owner | — | left failing - obsolete expectation |
| `tests/integration/test_cost_plan_nrm1_db.py::test_export_language_follows_the_request_and_says_when_it_fell_back` | 1/macOS/Win | AssertionError: assert 'fr' == 'en' | yes (0.06s) | yes | (v) | — left for owner | — | left failing - obsolete expectation |
| `tests/integration/test_dashboard_rollup_perf.py::test_query_count_constant_with_50_projects` | 1/macOS/Win | AssertionError: Query count scaled with project count: 1 project=24, 50 projects=73 | yes (0.11s) | yes (0.11s) | (v) real N+1 | `d2fbca8f` | backend/app/modules/dashboard/service.py, backend/app/modules/subcontractors/insurance.py | PASS |
| `tests/integration/test_file_trash_round_trip.py::test_the_seeds_fill_every_column_the_old_name_rule_would_convert` | 1/macOS/Win | AssertionError: photo.source_id, takeoff.drawing_document_id, takeoff.drawing_sheet_id left NULL by seed | yes (8.26s) | yes | (v) fixture drift | `438acea7` | backend/tests/integration/test_file_trash_round_trip.py | PASS (coverage pin 10->13, stricter) |
| `tests/integration/test_match_elements_api.py::test_create_session_with_construction_stage_pin` | 1/macOS/Win | AssertionError: {'detail':'Pick the BIM model to match: a session on a model needs bim_model_id.'}; assert 422 == 201 | yes (115.66s) | yes (144.29s) | (v) fixture drift | `db3ca062` | backend/tests/integration/test_match_elements_api.py | PASS (110.64s) |
| `tests/integration/test_migrations_roundtrip.py::test_revision_downgrade_reupgrade_does_not_error[v3151_cost_spine]` | 1/macOS/Win | Failed: downgrade of v3151_cost_spine raised DependentObjectsStillExist on oe_costmodel_cost_line | yes (22.25s) | yes (23.77s) | (v) isolated-step artifact | `2b7b44b8` | backend/alembic/versions/v3151_cost_spine.py | PASS |
| `tests/integration/test_migrations_roundtrip.py::test_the_chain_only_column_exemptions_are_still_earned` | 1/macOS/Win | AssertionError: CHAIN_ONLY_COLUMNS entries no longer describe the tree (oe_boq_boq.tax_rate) | yes (0.12s) | yes (0.13s) | (v) | — left for owner | — | left failing - false positive |
| `tests/integration/test_one_session_can_be_revoked_alone.py::test_every_token_pair_is_minted_inside_the_session_helper` | 1/macOS/Win | AssertionError: 1 of 3 call sites outside _issue_token_pair(): module_package_router.py:166 | yes (15.48s) | yes (23.73s) | (v) | — left for owner | — | left failing - false positive |
| `tests/integration/test_xpwe_import_auto_api.py::test_a_native_project_file_is_refused_in_the_readers_language` | 2/macOS/Win | AssertionError: code 'xpwe_unreadable' with German message instead of 'xpwe_not_xml' | yes (33.03s call) | yes (0.36s call) | (i) fixture drift | `42a05e67` | backend/tests/integration/test_xpwe_import_auto_api.py | PASS |
| `tests/modules/geo_hub/test_survey_service.py::test_progress_interpolates_and_classifies` | 4/macOS/Win | AssertionError: assert (1 == 1 and 5 == 4) | order-dependent (passes alone, fails with predecessor) | order-dependent (passes alone) | (i) stale total | `908a5cca` | backend/tests/modules/geo_hub/test_survey_service.py | PASS with predecessor included |
| `tests/modules/integrations/test_webhook_delivery.py::test_dns_rebinding_to_loopback_is_blocked_at_send_time` | 4/Win | ConnectionRefusedError: [Errno 111] Connect call failed ('127.0.0.1', 0) before any send-time assertion | CI-only (local embedded PG via unix socket passes) | CI-only (same) | (iv) environment; product guard proven intact | `1a976c14` | backend/tests/modules/integrations/test_webhook_delivery.py | PASS; controlled repro guard fires |
| `tests/modules/offers/test_module.py::test_migration_chain_has_one_head` | 4/macOS/Win | AssertionError: assert ['vsm01_sensor_manual_readings'] == ['voff01_customer_offers'] | yes (1.93s) | yes (1.14s) | (i) stale head | `02784ddb` | backend/tests/modules/offers/test_module.py | PASS |
| `tests/modules/owner_schedule/test_owner_schedule_api.py::test_round_trip` | 4/macOS/Win | TypeError: string indices must be integers, not 'str' (profiles.json envelope) | yes (44.52s) | yes (15.40s) | (i) stale envelope | `283c9fea` | backend/tests/modules/owner_schedule/test_owner_schedule_api.py | PASS |
| `tests/modules/photos/test_api.py::test_backfill_is_idempotent_and_never_touches_the_files` | 4/macOS/Win | AssertionError: assert (4 == 1) (dict envelope length) | yes (96.54s) | yes (13.31s) | (i) stale envelope | `9d880679` | backend/tests/modules/photos/test_api.py | PASS |
| `tests/modules/property_dev/test_broker_licence_register.py::test_demo_brokers_hold_valid_licences_so_the_rule_passes` | 4/macOS/Win | AssertionError: assert False (DEMO- licence prefix) | yes (<0.005s call; 224.82s module setup) | yes (<0.005s call; 21.30s setup) | (i) stale demo fixture | `c756b54d` | backend/tests/modules/property_dev/test_broker_licence_register.py | PASS |
| `tests/modules/test_bid_management_security.py::test_package_patch_cannot_jump_status_via_generic_update` | 5/macOS/Win | AttributeError: 'types.SimpleNamespace' object has no attribute 'package_type' (service.py:1041) | yes (4.96s) | yes (15.15s) | (v) fixture drift | — left for owner | — | left failing - obsolete fixture |
| `tests/modules/test_transmittals_smoke.py::test_transmittals_smoke_full_lifecycle` | 5/macOS/Win | 422 transmittals.recipient_identified: 1 recipient(s) have no organisation, user, name or e-mail | yes (179.99s) | yes (408.70s) | (v) | — left for owner | — | left failing - obsolete fixture |
| `tests/test_module_builder_v2.py::test_every_language_the_suggester_knows_has_a_name_for_the_assistant` | 7/macOS/Win | AssertionError: 13 LANGUAGE_NAMES vs 38 suggest.LANGUAGES | yes (17.00s) | yes (9.18s) | (v) locale-list drift | `f597a667` | backend/app/core/i18n.py, backend/app/modules/module_builder/service.py, backend/tests/test_module_builder_v2.py | PASS (whole file 169 passed) |
| `tests/test_module_builder_v2.py::test_every_shipped_locale_code_passes_the_request_pattern` | 7/macOS/Win | AssertionError: the language list was not found, so this proves nothing | yes (71.86s) | no (passed in 8.93s) | (i) stale encoding | `ab77c702` | backend/tests/test_module_builder_v2.py | PASS (7.30s) |

### Windows embedded PG (job 140952789043) — failing tests named from the log

That job's summary tile had no `FAILED` lines. Its downloaded log contains a
26-test short summary: 23 of the rows above, plus these three Windows-only
failures (26 failed / 65302 passed / 3244 skipped / 7 xfailed in 12646.74 s):

| Test | First error from the Windows log |
|---|---|

| `tests/modules/contacts/test_unified_parties.py::test_backfill_review_confirm_unlink_and_validation` | AssertionError: assert ['04962a0a-b4...'] == ['1e424eab-3d...'] |
| `tests/unit/test_changeorders_approval.py::test_legacy_approve_order_works_when_no_chain` | HTTPException 409 commitment_guard_unavailable |
| `tests/unit/test_procurement.py::test_issue_po` | HTTPException 409 commitment_guard_unavailable |

The macOS log additionally had
`tests/modules/i18n_foundation/test_reference_data_update_concurrency.py::test_two_apply_transactions_deliver_each_rate_once`
(TimeoutError), which did not recur on Windows or on any Ubuntu shard. One
firing only: flakiness is UNPROVEN and no change was made.

### Security-sensitive test: webhook DNS rebinding

Treated as a real product flaw until proved otherwise. CI failed with
`ConnectionRefusedError('127.0.0.1', 0)` during DB setup: CI reaches PostgreSQL
through a hostname, and the test spoofed `socket.getaddrinfo` **globally**
before creating its user and endpoint. A controlled DB-free reproduction that
spoofs only `rebind.example.com` proved the guard intact at send time:
`send_signed` returned `outcome='dead'` with `URL blocked: Hostname
'rebind.example.com' resolves to a refused address: URL targets non-routable
address 127.0.0.1`, and attempted zero HTTP calls. Only the test environment's
DNS resolution differed. The fix scopes the fake resolver to the webhook host
and moves DB setup before the spoof; all three product assertions (dead status,
`refused address` in `last_error`, no `_post` calls) are unchanged.

### Obsolete expectations left failing for the owner

- `bim_element_context`, both `bim_model_from_document` tests, `boq_pdf_details`,
  `boq_pdf_route`, `cost_plan_nrm1_db`, the chain-only migration exemption,
  `one_session_can_be_revoked_alone`, `bid_management_security` and
  `transmittals_smoke` all reproduce on `b04178d9`, with the relevant product
  files byte-identical across the two commits. Source evidence:
  `bim_hub/router.py:1270-1303` refuses `.dwg` with a structured 400 detail;
  `boq/permissions.py` grants `boq.update` to viewers;
  `cost_plan/export.py` ships a complete `fr` catalogue;
  `module_package_router.py:166` mints one short-lived scoped access token
  (not an access/refresh pair) with `sid` from the session. Rewriting those
  assertions without an owner decision would encode the wrong contract.
- The two locale-list tests were different: one stale parser, one real drift.
  The parser now reads the shipped `ALL_LANGUAGES` registry, and the assistant
  language names are derived from the core locale registry
  (`backend/app/core/i18n.py` `LOCALE_NAMES_EN` + `SUPPORTED_LOCALES`), not from
  a second 13-entry literal. The unknown-tag assertion now uses `zu`, a tag the
  registry really lacks; `kk` is now a shipped language.

## Part 2 — Frontend build OOM

The failing check is `Frontend tests that block a merge` in CI (PostgreSQL) push
run `45836166234`, job `139965491298`: `FATAL ERROR: Ineffective mark-compacts
near heap limit - JavaScript heap out of memory`, exit 134. The same run's six
`tests/pwa/service-worker.test.ts` failures are symptoms of the bundle that
build never wrote. `Frontend CI (ubuntu)` in run `45836166435` was killed
mid-build after the merge, while the same tree passed on the PR head.

Today's flags: `ci-postgres.yml:1550` set job-level
`NODE_OPTIONS=--max-old-space-size=9216` for the build step that calls
`npx vite build` directly (`:1691`). `ci.yml:491-516` sets
`NODE_OPTIONS=--max-old-space-size=12288` for its typecheck and build on
16 GB runners; `frontend/package.json:8,24,25` hardcodes the same 12288 MB flag
on the `npm run build` / `typecheck` scripts, so a `NODE_OPTIONS` change would
be inert there. Those runners and the 12 GB tsc heap are deliberately left
alone.

Two failed attempts on PR #19 established the real shape of the failure. The
original 9216 MB ceiling aborted with V8 still holding 7.7 GB after a full
Mark-Compact (CI log, job 139965491298). Lowering it to 6144 (`2c6095d7`) also
aborted on the runner, in 91 s, still holding 6.1 GB; a second attempt after
the memory reduction below aborted in 145 s with the same 6.1 GB live set.
A low-cap local probe (2048 MB) reproduced the abort in 242 s with a 2.41 GB
top-process peak. The heap ceiling therefore has to be *raised*, not lowered:
`ci.yml` builds this same tree with `--max-old-space-size=12288` and the PR
head passed there, and its comments record 16 GB ubuntu runners.

The independent memory problem was real, too. `frontend/vite.locale-key-index.ts`
`buildStart()` retained all 50 non-English catalogues (353 MB of TypeScript,
~58k keys each) for the whole build while Rollup generated one 58k-value array
per language. A controlled Node probe with forced GC measured retained heap
**390.1 MiB before / 14.9 MiB after** when only the key union is kept, and peak
process RSS **945 MB before / 583 MB after**. A second probe compared generated
code for all 50 catalogues under both implementations: SHA-256 identical. The
12 service-worker/manifest failures in each aborted PR job were all
"No build output to inspect" symptoms of the missing bundle.

Final fixes: `fee862c8` keeps only the sorted key union in `buildStart()` and
re-reads one catalogue at a time in `transform()`; the last commit sets
`.github/workflows/ci-postgres.yml`'s job-level `NODE_OPTIONS` to
`--max-old-space-size=12288`, matching the known-good flag on the same tree in
`ci.yml`. `frontend/package.json` and `ci.yml` are untouched: they already use
the 12 GB heap their steps need.

Local build measurements on this 2-core, 7.6 GB host with Node 24.13.0
(`/usr/bin/time -v` plus 0.5 s RSS sampling of the descendant tree):

| Cap / tree | Outcome | Peak top-process RSS | Peak process-tree RSS | Wall |
|---|---|---|---|---|
| 9216, before fix | local harness killed at 360 s, still transforming; CI job aborted with FATAL ERROR at 8.2 GB heap | 2,531,072 KB | 3,525,520 KB | >360 s |
| 4096, before fix | **reproduced the CI failure verbatim**: FATAL ERROR, exit 134 | 3,814,388 KB | 4,001,172 KB | 608 s |
| 2048, after retention fix | reproduced the abort again (controlled low-ceiling probe) | 2,410,876 KB | 4,030,440 KB | 242 s |
| 6144, before and after retention fix | no local abort, but both PR #19 CI attempts aborted at 6.1 GB heap | 3,846,264 KB | 4,020,452 KB | 1500 s / 3600 s locally |

Honest limitation: this host is swap-saturated by unrelated processes (3.4 GB
of the Vite process paged out, NVMe ~96 % busy), so a clean completed local
Vite build under the 12 GB cap could not be obtained — that cap exceeds the
host's physical RAM. The aborts were reproduced exactly at three ceilings,
the live-set figures came from CI's own GC logs, retention was measured and
removed without changing any generated locale code, and CI on this PR head is
the end-to-end proof.

## Part 3 — Nightly E2E demo-login (all 9 legs)

Nightly `e2e-cross-os.yml` runs only `smoke-all-modules.spec.ts` through
`playwright.smoke-all.config.ts`, one browser per leg. Its `beforeAll` posted
the harness default `demo@openconstructionerp.com` to
`/api/v1/users/auth/demo-login/`, but PR #13 renamed the seeded identities to
`@vastukar.com` (`backend/app/core/demo_accounts.py:29-33`,
`backend/app/main.py:1567`) and the endpoint whitelists exactly those addresses
(`users/router.py:309-315`, `users/service.py:263`). An unlisted address gets a
generic 401 before any browser navigates — which is why all nine legs failed at
the same step.

Fix (`7bfdbfac`): harness-only. The smoke spec and shared auth fixture default
to `demo@vastukar.com` (the fixture's password to the seeded `DemoPass1234!`);
assertions and product auth rules are untouched.

Proof on a CI-style seeded instance (fresh embedded-PG data dir,
`SEED_DEMO=true`, `OE_DEMO_SEED_INLINE=true`, `APP_ENV=development`): before the
fix, `curl -X POST .../demo-login/` with the old address returned
`401 {"detail":"Invalid email or password"}` while `demo@vastukar.com` returned
200, and Playwright reported `demo-login failed: 401 ...`. After the fix the
same seeded instance returns 200 and the same Chromium smoke command passed
(`1 passed (10.7s)`). Only Chromium is installed locally; the failure happens
in `beforeAll`, before any engine-specific work.

## Final state

Local previously-failing-shard batch (all 26 user-named nodeids plus the geo
predecessor and the reader-language test, one pytest process, embedded PG):
**16 passed, 10 failed in 489.02 s**. All ten failures are the obsolete or
false-positive expectations deliberately left for the owner and listed above;
every fixed test passed. Command:

```
cd backend && ../.venv/bin/pytest <the 26 nodeids> -q -ra --durations=25 \
  -p no:cacheprovider --timeout=900 --timeout-method=thread
```

`scripts/pre-push-gates.sh` (copied from `audit/pr-ci-failures`, `PR_BASE=7a96e441`):
40 passed / 0 failed on the pushed head. The PR comment records the complete
check list on that head; this document is committed before the push so a
documentation edit cannot restart those checks.

Not runnable locally: Windows and macOS embedded-PG legs (no such runners here),
the three Windows-only failures, the exact 32-way `pytest-split` shard
partitions (pathless partitions of the whole tree; would need 32 whole-tree
runs on a 2-core host), the other eight browser/OS E2E legs, and a completed
Vite build (host swap saturation, above). Each is reported rather than inferred.
