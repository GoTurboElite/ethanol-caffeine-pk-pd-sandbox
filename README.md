# Ethanol + Caffeine PK/PD Sandbox 5.1.0

## v5.1 Returning to an analysis

A new installation opens in Workbench with Royal Vaporwave light. The title bar controls the layout. Appearance changes the palette and keeps the selected layout and session. Existing theme choices, including System, remain available. Reset appearance preferences selects Royal Vaporwave light.

In Detailed or Expert, choose a response by its label. A rail and diamond mark the selected lane. **Full plots** opens the selected measure over the Session interval. **Inspect assumptions** opens that measure in Factors. Use the restore command in either temporary view to see your own preferred selection.

**Focus plot** keeps the recent change and pinned reference visible. The optional local response range magnifies small movements and displays its bounds. Choose **Pan · hold time** to keep the inspection time fixed. **Pan + time** moves the cursor with the window. A saved session carries this choice.

In Quick check, use **Rate before reveal** to record a rating before inspecting the model responses for that time. A rating and the model index have separate scales. A prior view of the prediction can still influence a rating. Sessions with the new urge rating require 5.1 or later to reopen.

## v5.0 Workspace and calculation changes

Choose **Log a drink** to review your own intake. Example sessions start in simulated time. **Check now** asks you to map the example to your own timing. The UK emergency route is available before entering data.

Choose **Focus plot** to keep one measure visible at any scientific depth. **Restore panes** brings back the standard workspace. Saved sessions reopen the selected traces, time window and scale. The clock stays paused on load. Pins belong to the current session.

In **Experience**, inspect a response with the profile off or omit an individual facet at the same time and exposure. Use **Rate before reveal** to record a separate rating. The illustrative response indices cannot establish personal impairment, behaviour or fitness.

[Version 5 design, compatibility and verification](docs/V5.0-DESIGN.md)

## Navigation and appearance

Use the two title-bar buttons to change layouts. Both stay visible on a phone. A tick marks the current layout. The selected time and session remain available across layouts.

Open Appearance from the Workbench menu bar, Menu on a phone, or Settings in Classical HTML. The gallery offers eleven fixed palettes and a System option. Royal Vaporwave light and dark are available in both layouts. The local Concentrations and Responses tabs change the Session plots. Exposure and Experience open the full workspaces.

[Navigation and appearance review](docs/Navigation-and-appearance-review.md)

## Workbench and Classical HTML

[Open Workbench](https://pkpd.goturbo.one/?layout=workbench) · [Open Classical HTML](https://pkpd.goturbo.one/?layout=classic) · [Standalone v5.1.0](public/standalone-v5.1.0.html) · [Layout and scope](docs/V4.0-DESIGN.md)

Workbench opens with Quick check for new visitors. Log a drink starts a clock review. Sample drinks start a simulation. The time display identifies which is active. Pinned readings and the cursor share the accepted calculation across both interfaces. Changing layout requires no session export.

Detailed adds an inspector and linked response plots. Expert exposes signed rates, Watch and profile differences. The layout preference, scientific depth and reading preferences are independent. The underlying computational and document versions are unchanged.


## v3.1 Quick check, Detailed and Expert

Use Log a drink to record an intake or Check now to confirm the times of existing entries. Now follows the device clock while Session inputs are open. Simulation shows a selected scenario time. Estimated blood alcohol can be substantially underestimated and cannot establish fitness to drive.

Detailed adds absorption, elimination and concentration changes. Expert adds signed rates, event navigation and separate five-minute and profile differences in Experience. The pharmacokinetic model is unchanged.

[Open the application](https://pkpd.goturbo.one/) · [Standalone v3.1.0](public/standalone-v3.1.0.html) · [Interface and limitations](docs/V3.1-DESIGN.md)

## v3.0 integrated PK and response analysis

Select up to six Watch variables in Detailed or Expert. Pin a state and use Align time after an edit. Open Exposure to frame the active BAC or caffeine interval. Experience → Factors separates profile contributions from bounds and tests trait ranges. Dynamics compares the reference with an optional lagged response. Research → Model lab checks a parallel gastric model against the reference and two studies. These comparisons remain exploratory.

[Methods, study discrepancies and limitations](docs/V3.0-DESIGN.md) · [Hosted application](https://pkpd.goturbo.one/) · [Standalone](public/standalone-v3.0.0.html)

## v2.6 exposure and experience

Open Session to enter a schedule, then use Exposure and Experience to inspect one selected instant. The Expert view places the compartment balances alongside the concentration plots. Experience lets you compare the same exposure under different assumptions, or inspect a similar blood alcohol concentration at a different time.

The interpretive layer is exploratory. Exports can contain sensitive profile information and time-stamped ratings. Review the [design, scientific limitations and verification steps](docs/V2.6-DESIGN.md) before sharing scenarios.

## v2.5 scientific diagnostics

Inspect compartment amounts, instantaneous fluxes and mass conservation at the shared cursor. Review repeat schedules, compare captured administrations, examine paired parameter sweeps, fit profiles and prospective measurement distributions. Expert Explain provides a refined-step comparison. See [the design and verification record](docs/V2.5-DESIGN.md).

## v2.4 analytical coherence

Experiments and saved-state comparisons share signed concentration traces, a common inspection cursor and a window-specific exposure summary. Signed ΔAUC measures the net exposure change. Absolute divergence measures separation over time, including differences that cancel in signed ΔAUC. Full-horizon AUC and unresolved threshold returns remain inspectable separately.

Evaluation links plotted observations and residuals to their captured measurement records. Evaluation and Evidence describe the participant structure, endpoints, sampling coverage and error representation of the built-in datasets. See [the v2.4 design and verification record](docs/V2.4-DESIGN.md).

## v2.3 integrated analytical workbench

Create an experiment from accepted inputs, perturb parameters or schedules, calculate protected reference/experimental trajectories, inspect selectable windows and quantify exposure differences. One/two-axis sweeps support bounded direct evaluations and explicit member promotion. Application changes the main scenario only through an undoable transaction.

Analysis, comparisons, observations and uncertainty share window/axis and keyboard inspection controls. Residual trends, calibration support and conditional objective surfaces expose their assumptions; paired sampling computes differences within each draw and now includes AUC. An external dataset package retains source/population/administration/error metadata and its reconstructed scenario. The added Tanaka 2014 caffeine series comprises nine repeated means from four participants, with explicitly qualified digitisation/SEM and assumed reconstruction inputs. It does not establish individual predictive validity.

Session/scientific documents 1.2.0 migrate v2.1.x inputs without changing equations or measurements. Experiments are bounded and persistent; calculated jobs and presentation windows are transient and separately exportable. See [docs/V2.3-DESIGN.md](docs/V2.3-DESIGN.md) for architecture, mathematics, evidence limits and verification.

## v2.1.3 interaction refinement

Adds grouped accepted/draft parameter and event inspection, route-ready editor activation, compact observation/CSV provenance details and editing continuity, accessible graph inspection and scientific task context. All numerical equations, defaults, algorithms and schemas are retained. See [docs/V2.1.3-DESIGN.md](docs/V2.1.3-DESIGN.md) for architecture, measured scripted workflows, compatibility and outstanding manual validation.

Official public application: https://pkpd.goturbo.one/

Retained deployment alias: https://ethanol-caffeine-pk-pd-sandbox.pages.dev/

Version 2.1 consolidates scenario construction, concentration inspection and scientific task navigation around the retained v2.0 workbench. Fresh launches open Session → Inputs with the original BAC rings and input graph. Default, Detailed and Expert remain the three scientific-depth settings, independent of reading and accessibility preferences.

## v2.1.1 integrity and workflow refinement

Accepted-result context identifies captured inputs separately from the committed editing draft; inspection uses the accepted horizon. Bulk CSV import requires validation, review and explicit replacement confirmation. The review reports roles, analytes, times, matrices, error assumptions, censoring and conversion provenance. Clear/synthetic replacement actions identify the entire affected dataset and preserve Undo.

Scientific document schema 1.1.0 adds validated observation-level conversionSource and dataset-level legacyConversionNotes. Existing scientific documents migrate without changing their numerical measurements or model inputs. Recognised generated conversion lines are preserved as historical notes, with matching active assumptions copied to their row. The session wrapper remains 1.1.0; engine 0.4.4, constants 0.3.0, scenario schema 0.8.2 and workbench algorithms 1.0.0 are unchanged. See [docs/V2.1.1-DESIGN.md](docs/V2.1.1-DESIGN.md).

## UX consolidation

Analysis provides keyboard/pointer inspection, shared cursor values, direct peaks and explicitly labelled overlay scales. A compact scenario/action region precedes graphs on mobile/tablet. Input context exposes accepted half-life and horizon values, contextual parameter editing and routes to deeper analysis. Scientific navigation, search and dataset-role counts connect Observations with Evaluation, Calibration, Uncertainty and Evidence. Structured observation add/edit/remove uses the existing scientific schema, error semantics, validation and Undo; CSV remains the bulk path. Ring normalisation and heuristic interpretation are explained contextually.

See [docs/V2.1-DESIGN.md](docs/V2.1-DESIGN.md) for the audit, implementation decisions, verification scope and prioritised follow-up backlog.

## Scientific workbench

Session > Observations accepts structured rows and imports bulk concentration measurements from CSV with elapsed or absolute timestamps, analyte, units, matrix, dataset role, optional measurement SD and censoring qualifier. Supported alternative matrices require an explicit conversion factor. Data remain local to the browser and portable session files.

Analysis > Scientific workbench provides Evaluation, Calibration, Uncertainty and Evidence. Evaluation separates calibration and held-out rows and reports canonical-unit bias, MAE and RMSE. The built-in published corpus contains four group-level Cmax summaries from two studies. It reports cohort reconstruction assumptions and descriptive discrepancies. Individual predictive validity and full empirical trajectory validation remain unevaluated by that summary corpus.

Calibration uses bounded weighted least squares for one or two registered parameters. It reports local sensitivity dependence, parameter-bound contact, objective support and error assumptions. Application requires a current, locally identifiable interior solution. Fitted values are applied in one undoable edit with a named record. Upper limits use an explicitly stated one-sided squared penalty. Coarse one-parameter profile support is emitted only with quantified rows and supplied SDs.

Uncertainty uses a reproducible 32-bit seed, 16-256 parameter draws, uniform/triangular/truncated-lognormal distributions and a positive-definite Gaussian-copula dependence matrix. Paired A/B sampling shares absolute draws for equal parameter baselines and horizons. P05/P50/P95 quantiles, conditional threshold fractions and unresolved final returns retain their defined sampling semantics. Work budgets bound computation, workers support cancellation, and a cooperative fallback remains available.

Evidence exposes the existing 39-entry source registry, parameter derivations and population/model limits. The fed-elimination benchmark comparator is an explicit 1.39-fold hypothesis and changes no main-scenario defaults. The standardized ethanol benchmark scenarios underpredict reported peaks; increasing fed elimination lowers that benchmark prediction further. The reference equations are retained.

Help provides action/result/check walkthroughs at Default, Detailed and Expert levels. The portable guide is [docs/HOW_TO_USE.md](docs/HOW_TO_USE.md).

## Reproducibility and compatibility

Application 5.1.0 uses reference profile reference-1.60, PK engine 0.4.4, constants 0.3.0, scenario schema 0.8.2, session 1.4.0, scientific document 1.3.0, scientific workbench 1.2.0 and validation revision 1.0.1. The evidence revision is 2026-12-13.1. The evaluation dataset catalogue remains 2026-11-02.1. The optional response layer is versioned independently as experience-1.0.

Session wrapper 1.0.0 and legacy scenarios remain importable. Earlier documents receive empty scientific defaults while retaining their scenario. Wrapper 1.1.0 preserves observations, fitting/sampling configuration, applied calibration records and the latest three captured scientific result archives. Imported result archives require recomputation before application. Scientific edits use the existing bounded history; update recovery and named states include them. Frozen reports include captured scientific summaries and provenance, with additional source records at Expert depth.

Browser storage is origin-specific. Export and import session JSON to move data between the official hostname and the retained alias. The self-contained standalone-v5.1.0.html supports offline use. Archived standalone releases remain available.

## Development and tests

Use Node.js 24 and the dependencies pinned in package-lock.json. Run npm ci, npm run build and npm test. Install Playwright browsers with npx playwright install --with-deps, then run npm run test:browser, npm run test:ui, node test/pwa-browser.mjs node test/science-browser.mjs and node test/ux-browser.mjs and node test/patch-212-browser.mjs and node test/refinement-browser.mjs and node test/analytical-browser.mjs for TEST_BROWSER values chromium, firefox and webkit.

Regenerate the portable guide with node scripts/export-guide.mjs after changing guide content. Run node test/live-browser.mjs with DEPLOYMENT_URL for hosted checks. CI discovers the exact Cloudflare preview for a PR and verifies both production hostnames after promotion. Generated test evidence is under test/artifacts and excluded from git.

The Node suite covers retained numerical/state/session behaviour, analytic anchors, deterministic builds, scientific input validation, synthetic recovery, held-out exclusion, joint sampling, cancellation, censorship and empirical-summary provenance. Browser gates cover existing workflows, interface accessibility, offline/update lifecycle and scientific workflows in three engines. See [docs/V2.0-DESIGN.md](docs/V2.0-DESIGN.md) and [docs/RELEASE-VERIFICATION.md](docs/RELEASE-VERIFICATION.md).

## Source and delivery

src/legacy retains the recovered interface/runtime and calculation kernel. src/session provides chronology, history and persistence. src/science contains the versioned scientific document, observations, fitting, sampling, benchmark/evidence data, report projection and worker. src/ui retains the unified shell and adds scientific views. build.mjs embeds the application, kernel and scientific worker into deterministic hosted and standalone HTML.

Cloudflare retains the existing GitHub connection, production branch main, blank root, build command exit 0 and output public. Generated public files are committed with each release. A release branch supplies a preview; merging the verified PR updates both configured production hostnames. The pages.dev address remains independently accessible. DNS, registration and Worker routes are unchanged.

Settings > Interaction > Check for update discovers a waiting release. Save session and update writes a valid recoverable document before activation. Production verification checks manifest identity, exact hosted/standalone/worker bytes and real service-worker-controlled browser reloads. Reverting the release merge restores the previous committed delivery through the same Pages project.
