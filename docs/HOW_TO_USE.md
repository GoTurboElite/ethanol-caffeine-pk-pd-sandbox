# How to use v5.1.0

This is the portable copy of the instructions included in How to use inside the application. The guide level can be selected independently of the interface detail level.

## New in 5.1

Royal Vaporwave light is the initial theme. Use Appearance to change colours and the title bar to change layout. Select a response label to mark its plot with a diamond. Full plots opens the same response and interval. Inspect assumptions follows the selection into Factors. Focus plot shows the recent change and offers a local response scale. Choose Pan · hold time to keep the cursor fixed. In Quick check, Rate before reveal can record an urge score before viewing the model. Reopen sessions containing urge scores with v5.1 or later.

## New in 5.0

Review the amounts and timing of any example before using the clock. Focus plot isolates one measurement at every scientific depth. Saved sessions restore the selected traces, time window and scale. The linked plots support fixed scales and a chooser for overlapping intakes. Rate before reveal stores a separate rating, and Experience can compare an assumption with the same scenario after removing one facet.

## New in 4.1

The two layout buttons in the title bar stay visible. A tick identifies the active layout. Open Appearance on the menu bar, Menu on a phone, or Settings in Classical HTML to preview the shared palettes.

## New in 4.0

Workbench and Classical HTML share the same session. Select either layout in the title bar. In Detailed and Expert, select Responses above the plots for exploratory response traces or choose Focus plot on a wide display. Drag an intake marker to preview a move. Release to apply it or use Edit and Undo to revert it. The Drink log also supports keyboard editing.

## New in 3.0

Select up to six Watch variables in Detailed or Expert. Pin a state and use Align time after an edit. Open Exposure to frame the active BAC or caffeine interval. Experience → Factors separates profile contributions from bounds and tests trait ranges. Dynamics compares the reference with an optional lagged response. Research → Model lab checks a parallel gastric model against the reference and two studies. These comparisons remain exploratory.

## Default

Use this level for intake entry, the concentration timeline, selected-time inspection and saving. The model calculates the same trajectories at every detail level.

### Scientific workbench

#### Review canonical-matrix factors

Action. Open Observations. Resolve any historical conversion warning by editing the named row. A measurement already in whole-blood ethanol or plasma caffeine needs no matrix factor; clear a historical factor or enter 1 explicitly. Review canonical concentration and error scale before saving.

Expected result. Original rows remain preserved and exportable until an explicit correction; Undo restores them. New analysis is blocked while a questionable native-matrix factor remains.

Check. Alternative matrices require a declared factor. Supplied SD follows the conversion; missing SD uses a canonical default error scale. Simulated concentrations and heuristic interpretations are not individual measurements or validated impairment estimates.

#### Open the scientific workbench

Action. Choose Research. Select Evaluation, Calibration, Uncertainty or Evidence inside that workspace.

Expected result. The main navigation remains in its familiar position. Each task has a distinct configuration and result.

Check. The ordinary Exposure overview continues to use the retained v1.60 reference equations.

#### Enter one observation

Action. Choose Session, then Observations. Enter Dataset source and assumptions. Open Structured observation entry. Choose the analyte; enter elapsed hours and measured concentration; verify the unit and matrix. Choose the dataset role and qualifier, enter SD if known, then choose Add observation.

Expected result. The committed dataset table shows the accepted row. Errors identify fields without committing an invalid row.

Check. Rows default to evaluation. Ethanol defaults to whole-blood g/dL; caffeine to plasma mg/L. Alternative matrices require an explicit factor and source assumptions.

#### Import a bulk dataset

Action. Download the CSV template and replace its illustrative values with measured data. Open Bulk import: observation CSV. Paste CSV or use Choose observation CSV, then choose Validate CSV for review. Inspect raw and canonical concentrations, effective error scales, roles and provenance, then choose Confirm replacement with the displayed count.

Expected result. Import replaces the dataset as one undoable edit only after confirmation. Cancel review leaves it unchanged.

Check. Unrecognized headers must be corrected or removed. CSV supports time_h or explicit-offset time_iso. Calibration requires at least four quantified calibration rows at three distinct times.

#### Evaluate a prediction

Action. Wait for Current calculation. From Observations choose Evaluate observations, then Evaluate current observations.

Expected result. Lines show predictions, open circles quantified measurements and open triangles upper limits. Error summaries separate analytes and dataset roles.

Check. Residuals use the explicitly labelled canonical units. A synthetic example is a software diagnostic.

#### Run a bounded uncertainty example

Action. Open Uncertainty. Select effective caffeine half-life, keep triangular sampling, inspect the lower and upper bounds, and use 32 samples with a recorded integer seed. Choose Run uncertainty sampling.

Expected result. The result shows a median line and P05-P95 shading for the chosen distribution.

Check. A caffeine intake and direct effective-half-life mode must be active. The bounds must contain the reference half-life.

#### Keep an editable record

Action. Export Session JSON after the job completes. Save the file outside the browser.

Expected result. The document contains observations, model identity, configurations and the latest three scientific result records.

Check. Browser storage belongs to the current hostname. Import the file explicitly when moving between pkpd.goturbo.one and the pages.dev alias.

#### Compare calculated trajectories

Action. Open Experiments. Capture the accepted simulation, set an experimental input and choose Calculate experiment. In Trajectory display choose Signed difference.

Expected result. Both analytes show a zero baseline and share one inspection time. The summary reports each peak, selected-window exposure and the integrated separation.

Check. A positive difference indicates a higher concentration in the experiment. Changes to the plot or inspection window preserve the calculated inputs.

### Controlled experiments and quantitative analysis

#### 1. Capture a protected reference

Action. Construct a scenario in Inputs and wait for Current calculation. In Exposure open Create a controlled experiment, then Create experiment from accepted simulation.

Expected result. The accepted scenario becomes a protected reference. Main scenario feedback and experimental status are labelled separately.

Check. A new reference replaces the active experiment; export it first when needed.

#### 2. Perturb and calculate

Action. Choose Experimental quantity, enter a valid value and choose Set experimental parameter. For dose/timing or meals open the corresponding experimental schedule. Choose Calculate experiment.

Expected result. Reference and experimental traces share an inspection time. Unapplied fields block calculation and saving; failed or pending jobs retain their captured results.

Check. Main inputs remain unchanged. Restore reference inputs resets the experimental draft; Apply experiment to main scenario is explicit and undoable.

#### 3. Inspect exposure over a window

Action. Open Time window and axes. Enter increasing start/end hours, use zoom/pan or a preset, and choose automatic, locked full-horizon or custom axes. Open Window exposure and extrema.

Expected result. AUC and extrema use accepted dense trajectories, with explicit units and coverage. Zero references have no relative percentage; threshold contacts and open episodes remain distinct.

Check. Zoom does not increase solver resolution. When horizons differ, use Trajectory coverage to inspect either complete horizon; comparisons use common coverage.

#### 4. Explore parameter response

Action. Choose Detailed or Expert to expose Parameter sweeps and interactions, or change one experimental parameter directly.

Expected result. Each member is a direct simulation. Response tables show units, finite-range effects and the selected ranges. Promote a member, then calculate its explicit experiment.

Check. Sweeps are not parameter uncertainty. At most 21 values on one axis or 49 combinations on two axes are allowed.

#### 5. Evaluate independent measurements

Action. Open Evaluation and review an external dataset package or add observations. Confirm a published reconstruction only after reading its population, source and assumptions. Run evaluation and inspect residual patterns.

Expected result. Measured roles, matrices, qualifiers, supplied/default errors and provenance remain inspectable. Calibration and held-out errors are separated.

Check. Group means and SEM are not individual measurement accuracy. The Tanaka example has four participants and assumed body mass/food/timing inputs; discrepancies are conditional on those assumptions.

#### 6. Inspect support and uncertainty

Action. Inspect Calibration support and identifiability after fitting; optionally prepare fitted values as an experiment. In Uncertainty inspect captured distributions and paired differences.

Expected result. Profiles and conditional objective grids expose their actual statistical scope. Paired difference quantiles use within-draw differences and include AUC.

Check. Absolute-draw pairing requires equal selected parameter baselines and horizons. Optional prospective measurement bands add independent additive SD or proportional lognormal CV to the parameter draws. Latent curves retain parameter-only uncertainty.

#### 7. Preserve the investigation

Action. Export session JSON for the main document and active experiment, Export experiment for a separate input record, and Export analytical view for the current window/axes/inspection.

Expected result. Exports identify the release, reference/model/input identities and computational methods. Imported experiments require recalculation.

Check. Session 1.2.0 and scientific document 1.3.0 import earlier supported sessions. Older scientific documents migrate to parameter-only sampling. Reference equations and scenario 0.8.2 remain unchanged.

### Inspect changes and continue scientific tasks

#### 1. Inspect pending changes

Action. Open Compare accepted inputs with the committed draft. Read the pending categories, then expand the changed values.

Expected result. Accepted and draft values are grouped into physiology, PK, intake, meals, horizon and constants. Default begins with a concise summary; details are optional.

Check. Pending edits have not changed the retained concentration trajectory. Invalid uncommitted text is identified separately from the committed draft.

#### 2. Inspect an observation

Action. In Observations or CSV review, use Details on the required record. Use Rows needing review to locate conversion assumptions, missing SDs or historical issues.

Expected result. The compact row identifies the measurement and role. Details expose its ID, qualifier, original/canonical values, uncertainty, matrix factor, source and review status.

Check. A review flag can identify a declared assumption rather than a rejected row. Full metadata remain available before CSV confirmation.

#### 3. Return from editing

Action. Choose Edit on the required observation, save or cancel, then continue reviewing its row. Use Show more when the dataset extends beyond the initial page.

Expected result. Editing identifies the selected record. Saving returns focus to its Edit action and restores the previous scroll position. Additional rows receive focus when revealed.

Check. Continue to Evaluation or Calibration from the dataset. Check the dataset reference, accepted simulation identity and prior-result status before running analysis.

#### 4. Inspect concentrations accessibly

Action. Focus a concentration graph or the shared time slider. Use arrows, Page Up/Down and Home/End; use the numeric time control or peak buttons as alternatives.

Expected result. Each inspection control identifies the accepted time and both simulated concentrations. Horizontal touch movement inspects; vertical movement remains available for page scrolling.

Check. The graphs retain the full accepted horizon. BAC and caffeine use independent, explicitly labelled scales.

### Accepted results and safe observation replacement

#### 1. Read the result source

Action. Open Exposure, Overview. Read Calculation input provenance above the plots. Editing controls identify the current committed draft.

Expected result. Previous accepted inputs identifies the scenario used for retained concentrations, dose bars, peaks and reference thresholds.

Check. Open Compare accepted inputs with the committed draft to inspect differences. Inspection remains available over the accepted horizon.

#### 2. Validate CSV without changing data

Action. Open Session, Observations, Bulk import: observation CSV. Choose a CSV file or paste text. Enter Dataset source and assumptions. Choose Validate CSV for review.

Expected result. Review reports row counts, calibration/evaluation roles, analytes, elapsed times, units, matrices, SDs, censoring and conversion sources.

Check. No observations are committed during validation. A changed CSV, source, model-zero anchor or committed dataset invalidates the preview.

#### 3. Confirm the replacement

Action. Inspect the parsed rows, matrix factors and source assumptions. Choose Confirm replacement with the displayed observation count.

Expected result. The complete previous dataset is replaced in one Undo operation. Cancel CSV review leaves it unchanged.

Check. Use Undo to restore the previous observations. Clear observations and replacement by the synthetic example also identify the whole affected dataset before confirmation.

#### 4. Maintain conversion provenance

Action. In a row choose Edit. For an alternative matrix enter the conversion factor and its source/assumptions. Save observation changes.

Expected result. The active source is stored with that observation. Editing its factor/source replaces the active pair; deleting the row removes its active source.

Check. Historical conversion notes from older releases remain explicitly labelled. Each separately confirmed scientific edit has its own Undo entry.

#### 5. Check scientific result validity

Action. Open Research. Read the dataset reference, role allocation, model profile and Evaluation/Calibration/Uncertainty statuses.

Expected result. Matches committed inputs identifies a result whose full captured input key matches. Previous inputs and imported archives require recomputation.

Check. Changing a local fit or sampling configuration flags the displayed result for recomputation. Dataset references are compact display checksums; full source keys remain in scientific result exports.

### Choose an interface

#### 1. Change layout

Action. Choose Workbench or Classical HTML in the title bar. The tick marks the current layout. Both buttons stay visible on a phone.

Expected result. The same scenario and time remain selected. The browser remembers the layout when storage is available.

Check. The layout choice is independent of Quick check, Detailed and Expert. Use Appearance on the menu bar, Menu on a phone, or Settings in Classical HTML to preview colours.

#### 2. Use Focus plot

Action. After logging or loading a drink, choose Focus plot and select one measure. Restore panes brings back the standard workspace.

Expected result. The same time and scientific depth stay selected.

Check. Focus plot is temporary. Settings → Reading controls optional help panels.

#### 3. Convert an example

Action. Choose Check now. Review the intake and enter when it began. Use Drink log to correct amounts.

Expected result. The clock shows elapsed time from the first intake. The earlier example reading used a simulated time.

Check. Treat changes of time basis separately from changes in concentration.

#### 4. Inspect time

Action. Choose a sample, then move the slider underneath the two plots. The arrow keys step by one minute.

Expected result. Both concentrations update at the same time. Pin keeps the current values for a comparison.

Check. Moving the cursor exits Now. Review the clock again with Check now.

### Check a time or explore a scenario

#### 1. Record one drink

Action. In Session choose Log a drink. Enter the volume consumed, strength, minutes since starting and minutes spent drinking it. Review the personal assumptions and tick the check box.

Expected result. Save drink and check now adds a timed entry. Now indicates the device clock in the session time zone. The model updates the selected time every 15 seconds while this view is open.

Check. Missing drinks or incorrect assumptions can lead to serious underestimation. A calculated value cannot establish sobriety or fitness to drive.

#### 2. Use existing entries

Action. Choose Check now. Review the time of each entry. To move a simple schedule, set the minutes since the first intake began. Confirm after checking all entries.

Expected result. Each existing intake keeps its spacing. Adding an earlier drink preserves the existing clock times when the start can move.

Check. Use Schedule to review linked records. Edits and navigation away from Session inputs end the clock check.

#### 3. Read a simulation

Action. Choose a sample in Explore an example, or pause the clock and move the time cursor.

Expected result. Simulation displays elapsed time from the scenario start. The arrow shows the local direction of change.

Check. Current calculation describes whether the calculator has finished processing your edits.

### Orient the interface before editing

#### 1. Choose the working area

Action. Use Session for inputs, Exposure for concentration plots, Experience for conditional response hypotheses, Experiments for A/B scenarios and Research for empirical checks. Saved sessions is in the toolbar.

Expected result. The selected workspace and its secondary views stay visible above the content.

Check. Report, Export, Help and Settings are always available in the top toolbar.

#### 2. Choose analytical depth independently

Action. Use View above the workspace. Choose Quick check, Detailed or Expert according to the controls you need.

Expected result. The numerical model and entered scenario are retained.

Check. An experienced user can choose Expert and retain comfortable spacing and concise explanations.

#### 3. Set reading support

Action. Choose Settings → Reading. Select Explanation support, Spacing, Text size and Line spacing. Choose Done to close the dialog.

Expected result. The interface previews each selection immediately.

Check. These preferences apply to the interface. They do not edit physiological assumptions or intake amounts.

#### 4. Reduce optional context

Action. Choose Settings → Reading and enable Focus layout. Open an optional panel when needed. To return, disable Focus layout or reset remembered panels under Profiles.

Expected result. Optional panels begin collapsed. Errors, calculation status, units and horizon information remain available.

Check. Collapsed panels retain their headings. Standard and Focus layouts remember their open panels separately.

#### 5. Find an exact control

Action. Choose Find control, or press Ctrl+K on Windows/Linux or Command+K on macOS. Type a task, parameter name or unit. Select a result.

Expected result. A task opens its workspace; a parameter opens its value, units, applicability and supported range.

Check. A parameter change is applied only after validation and becomes one Undo operation. Escape closes the dialog.

#### 6. Keep a reading profile

Action. Choose Settings → Profiles → Export interface profile. Import that JSON later with Import interface profile.

Expected result. The profile preserves reading, appearance, interaction and unit preferences, plus scientific depth.

Check. Session JSON stores analytical inputs and history separately. Restore interface defaults preserves the working scenario.

### First complete calculation

#### 1. Open Session inputs

Action. The application opens Session, Inputs. To return here, choose Session, then Inputs. Set Scientific depth to Default.

Expected result. The person and intake controls are visible. After adding an intake, the live result includes the concentration graph and, for ethanol, the BAC ring.

Check. Scientific depth changes analytical controls. Explanation support and spacing are separate settings.

#### 2. Set the person

Action. In Session, Inputs, enter Body mass (kg), choose physiology and Food state. Use Refine person for further settings. For a short body-mass/horizon form choose Exposure, then Edit person and Apply person and horizon.

Expected result. The person summary reflects committed values. Caffeine half-life and observation horizon are visible above the input editor.

Check. Use measured values where available. An empty optional composition field leaves the selected fallback model active.

#### 3. Define an intake

Action. In Session, Inputs, choose Add drink or caffeine. Choose a category, then a beverage template. Review the resulting row and choose Edit to adjust it. For known direct doses, choose Exposure, then + Add intake; enter grams ethanol, milligrams caffeine and Number of servings.

Expected result. The intake appears in the list. Quantity controls, timing, duration and composition remain editable.

Check. Check the dose and assumed serving size of each preset. Ethanol is calculated in grams and caffeine in milligrams.

#### 4. Set its start

Action. Enter the start relative to model zero, or use the clock entry controls. In Session, the anchor is the absolute instant corresponding to +0 h.

Expected result. The event is placed at its intended position on the timeline.

Check. A start of +2 h is two elapsed hours after model zero. A negative start represents historical intake before model zero.

#### 5. Set its duration

Action. Enter the number of minutes over which the amount is consumed. Use zero only for an instantaneous modelled administration.

Expected result. The timeline displays the full administration interval.

Check. The quick editor multiplies per-serving amounts by Number of servings. A 60-minute duration distributes that event total over one hour.

#### 6. Add the remaining events

Action. Repeat intake entry for each distinct consumption period. Review servings, amounts, start times and durations.

Expected result. The list contains the complete schedule you intend to calculate.

Check. Events after the configured horizon require an extended horizon to be observed.

#### 7. Wait for a current result

Action. Automatic recalculation is enabled by default. If you have disabled it, use Update calculation. Wait until the result status is Current calculation.

Expected result. The accepted snapshot matches the committed inputs.

Check. A previous-result or pending label means that a displayed result belongs to an earlier input state.

#### 8. Open Session

Action. Choose Session, then Schedule. Expand Calendar anchor. Read the model-zero anchor and time zone. The observation horizon is available through Exposure → Edit person.

Expected result. Intakes, curves and threshold intervals share one elapsed-time axis.

Check. The wall-clock labels derive from the saved anchor and time zone.

#### 9. Inspect one time

Action. Use the input graph slider, or choose Inspect in Exposure. In Exposure tap or drag a curve, move Inspection time, enter elapsed hours, or focus a graph and press arrow keys. Choose Inspect peak for a peak time.

Expected result. The shared cursor and both selected-time concentrations move together.

Check. Only the Now badge in Session follows a checked clock. The Time reference shortcut is an independent location in the scenario.

#### 10. Understand the BAC ring

Action. In Inputs expand BAC bands and ring scale. Read the concentration units and the normalisation reference. Open Effects and interpretation for the longer interpretation.

Expected result. The ring and input graph remain attached to the accepted simulation.

Check. Outer fill spans 0 to 0.25 g/dL; inner fill spans 0.25 to 0.40 g/dL. Severity labels are interpretive concentration bands; the ring is not an individual impairment probability.

#### 11. Use Exposure on a small screen

Action. Open Exposure. Read the compact scenario summary above the graphs. Use + Add intake, Edit person, Full input editor or Schedule from that region.

Expected result. Primary input actions remain available above the concentration display.

Check. Full input editing remains in Session, Inputs. The accepted-result label identifies results retained while an edit is pending or invalid.

#### 12. Read the units

Action. Choose Exposure → Overview. Read BAC and caffeine in the units written beside each plot. Read the selected-time value above each plot and the whole-session peak below it. To change BAC units, choose Settings → Units.

Expected result. You can identify the concentration at the selected time and the maximum across the full horizon.

Check. A peak time and a selected time refer to different questions.

#### 13. Read repeated exposure

Action. Under the concentration plots, expand Threshold intervals and horizon coverage. Read every interval and its final return with the schedule and horizon labels.

Expected result. Later re-exposure remains visible.

Check. An interval open at the horizon has no observed final return within this calculation.

#### 14. Save a portable copy

Action. Open Saved sessions. Enter a name and choose Save named state. Choose Export session JSON to retain an external copy.

Expected result. The named state appears in the list and the JSON file downloads.

Check. Browser-local saved states belong to this browser and origin. A downloaded session file can be imported elsewhere.

### Recovery and reopening

#### 1. Enable session recovery

Action. Open Saved sessions and enable Session recovery. Wait for the Saved status.

Expected result. A recoverable copy is stored after valid committed edits.

Check. Recovery waits while an input is incomplete or invalid. The status describes the last completed write.

#### 2. Restore deliberately

Action. After reopening, inspect the recovery timestamp and choose Restore recovery copy when that is the state you want.

Expected result. The saved input state is restored and recalculated.

Check. Restoration is an undoable operation. Export the current state first if you want an additional portable copy.

#### 3. Undo an edit

Action. Choose Undo after a committed scenario edit. Use Redo to return to the subsequent state.

Expected result. The document and its chronology return together.

Check. History covers committed values. Finish or correct incomplete text entry before using history.

#### 4. Create an analysis marker

Action. Choose Session → Schedule, then expand Analysis markers. Enter a label, a kind and an elapsed time; choose Add marker.

Expected result. A marker appears on the timeline with modelled concentrations.

Check. Bedtime and waking markers inspect concentration. They do not calculate sleep architecture.

#### 5. Inspect a compartment transfer

Action. Open Exposure or Explain, open Compartment and flux inspector and move the time cursor.

Expected result. Default shows absorption and elimination. Detailed adds the transfer diagram, quantities and mass balances. Expert exposes the equations and solver comparison.

Check. Boluses are discrete doses. A rate is expressed per hour.

#### 6. Construct a repeated schedule

Action. In Schedule, select events, enter the signed offset and copy count, review the proposed series and apply. Undo restores the original schedule.

Expected result. In Experiments → Comparison, inspect both captured schedules alongside concentrations. Detailed and Expert offer common-value parameter sweeps.

Check. Dose totals integrate the selected elapsed interval. Overlapping minutes count once.

### Inspect a response hypothesis

#### 1. Follow one time across views

Action. Choose an intake in Session and use Jump to time to inspect a peak. Choose Exposure and then Experience.

Expected result. The same elapsed time, BAC and caffeine concentration follow the selection.

Check. Use Alt+1 through Alt+5 to move between workspaces outside an input. Ctrl+K or Command+K opens search.

#### 2. Read an exposure at a glance

Action. Follow the amber solid line for BAC and the dashed blue line for caffeine in Exposure. In Expert mode select a compartment.

Expected result. Appearance minus elimination gives the instantaneous net rate. Direction and units remain visible.

Check. Check the calculation status. Previous results belong to the last accepted schedule.

#### 3. Run a controlled comparison

Action. With a current intake and no open experiment, choose Experiments. Use Compare food states or Compare half-lives.

Expected result. The accepted schedule becomes A. One assumption changes in B. Peak concentration and time appear for each schedule.

Check. Inspect the full curves. A peak at the end of the observation window can reflect a truncated trajectory.

#### 4. Change only the assumptions

Action. In Experience → Profile, enable the profile. Set one trait or the starting situation. Add a timed context change if appropriate. Return to State.

Expected result. The active assumptions are applied at the selected time. In Detailed and Expert, each bar shows an index and the tick shows the profile-off value.

Check. A contribution describes the configured rule. Coverage counts and index magnitudes cannot establish personal accuracy.

#### 5. Review a possible dissociation

Action. Choose Counterfactuals and compare the profile with a single hypothetical change. Choose another BAC passage to inspect a rising and falling pair.

Expected result. The two cases report their times and concentrations. The largest changed index appears first.

Check. A matched concentration can coincide with a different caffeine level, situation and rate of change.

#### 6. Record an independent rating

Action. Choose Trajectory, select the response and its source, then add a rating between 0 and 10. Select the saved entry to inspect that time.

Expected result. Diamonds locate the ratings separately from the model traces. These entries are excluded from concentration fitting.

Check. Session JSON and Experience exports include sensitive assumptions and ratings. Check the contents before sharing.

## Detailed

Use this level for meal and physiology assumptions, compartment interpretation, selected-time rates, repeated episodes and comparisons. Begin with the Default walkthrough when entering the app for the first time.

### Scientific workbench

#### Review canonical-matrix factors

Action. Open Observations. Resolve any historical conversion warning by editing the named row. A measurement already in whole-blood ethanol or plasma caffeine needs no matrix factor; clear a historical factor or enter 1 explicitly. Review canonical concentration and error scale before saving.

Expected result. Original rows remain preserved and exportable until an explicit correction; Undo restores them. New analysis is blocked while a questionable native-matrix factor remains.

Check. Alternative matrices require a declared factor. Supplied SD follows the conversion; missing SD uses a canonical default error scale. Simulated concentrations and heuristic interpretations are not individual measurements or validated impairment estimates.

#### Separate calibration from evaluation

Action. In structured entry choose Observation dataset role, or set role in CSV: calibration for estimation; evaluation for held-out checking. Supply measurement SD when known. In the committed table choose Edit to change a row, or Remove to delete it.

Expected result. Evaluation rows appear in error summaries and remain outside the fitting objective. Row edits and removals can be undone.

Check. Changing an evaluation value cannot change the estimated parameters. Reusing the same participants across roles still limits independence.

#### Relate parameters to concentrations

Action. Open Exposure and expand What do these values mean? Use Inspect half-life or the absorption/distribution parameter links. Apply a valid change and wait for Current calculation. Use Inspect peak or focus a graph and press arrow keys.

Expected result. The shared cursor and both selected concentrations follow the same accepted trajectory.

Check. The overlay uses independent BAC and caffeine vertical scales. Matching trace heights compare neither concentration magnitude nor pharmacological potency.

#### Fit one active parameter

Action. Open Calibration. Select one parameter, enter increasing bounds inside the stated supported range, and choose Fit selected parameters.

Expected result. The application reports an estimate, objective value, residuals, boundary contact and a local identifiability assessment.

Check. The estimate is conditional on recorded doses, model structure, matrix factors and the chosen error scales.

#### Apply a fitted profile explicitly

Action. Review residuals and diagnostics. Enter a profile name. Choose Apply fitted values when it is enabled.

Expected result. The main scenario changes in one undoable edit and retains an applied-profile record.

Check. Use Undo to recover the preceding parameter set. Imported result archives must be recomputed before application.

#### Read conditional threshold outcomes

Action. After uncertainty sampling, inspect the counts of open intervals, never-exceeded trajectories and resolved final returns.

Expected result. Final-return quantiles explicitly use resolved trajectories. The unresolved count remains visible.

Check. An open interval at the horizon remains censored. Extend the horizon and rerun to investigate it.

#### Evaluate published summaries

Action. Open Evaluation and choose Run published benchmarks. Open Cohort reconstruction and evidence limits.

Expected result. Four group-level Cmax comparisons from two studies show predictions, reported means and standardized discrepancies.

Check. The retained priors are fixed. The descriptive two-SD screen leaves individual predictive accuracy and full-trajectory agreement unevaluated.

#### Trace a residual to its measurement

Action. In Evaluation run Evaluate current observations. Select a plotted observation, use the captured observation picker, or open residual diagnostics and choose a record.

Expected result. The record shows the original measurement, canonical concentration, matrix, dataset role, qualifier and error scale. The cursor moves to the recorded elapsed time.

Check. The prediction and residual use the captured analysis. Moving the cursor or selecting a record leaves the dataset and accepted calculation intact.

### Controlled experiments and quantitative analysis

#### 1. Capture a protected reference

Action. Construct a scenario in Inputs and wait for Current calculation. In Exposure open Create a controlled experiment, then Create experiment from accepted simulation.

Expected result. The accepted scenario becomes a protected reference. Main scenario feedback and experimental status are labelled separately.

Check. A new reference replaces the active experiment; export it first when needed.

#### 2. Perturb and calculate

Action. Choose Experimental quantity, enter a valid value and choose Set experimental parameter. For dose/timing or meals open the corresponding experimental schedule. Choose Calculate experiment.

Expected result. Reference and experimental traces share an inspection time. Unapplied fields block calculation and saving; failed or pending jobs retain their captured results.

Check. Main inputs remain unchanged. Restore reference inputs resets the experimental draft; Apply experiment to main scenario is explicit and undoable.

#### 3. Inspect exposure over a window

Action. Open Time window and axes. Enter increasing start/end hours, use zoom/pan or a preset, and choose automatic, locked full-horizon or custom axes. Open Window exposure and extrema.

Expected result. AUC and extrema use accepted dense trajectories, with explicit units and coverage. Zero references have no relative percentage; threshold contacts and open episodes remain distinct.

Check. Zoom does not increase solver resolution. When horizons differ, use Trajectory coverage to inspect either complete horizon; comparisons use common coverage.

#### 4. Explore parameter response

Action. Open Parameter sweeps and interactions. Choose one axis or add a second, set domain-valid bounds and run the grid.

Expected result. Each member is a direct simulation. Response tables show units, finite-range effects and the selected ranges. Promote a member, then calculate its explicit experiment.

Check. Sweeps are not parameter uncertainty. At most 21 values on one axis or 49 combinations on two axes are allowed.

#### 5. Evaluate independent measurements

Action. Open Evaluation and review an external dataset package or add observations. Confirm a published reconstruction only after reading its population, source and assumptions. Run evaluation and inspect residual patterns.

Expected result. Measured roles, matrices, qualifiers, supplied/default errors and provenance remain inspectable. Calibration and held-out errors are separated.

Check. Group means and SEM are not individual measurement accuracy. The Tanaka example has four participants and assumed body mass/food/timing inputs; discrepancies are conditional on those assumptions.

#### 6. Inspect support and uncertainty

Action. Inspect Calibration support and identifiability after fitting; optionally prepare fitted values as an experiment. In Uncertainty inspect captured distributions and paired differences.

Expected result. Profiles and conditional objective grids expose their actual statistical scope. Paired difference quantiles use within-draw differences and include AUC.

Check. Absolute-draw pairing requires equal selected parameter baselines and horizons. Optional prospective measurement bands add independent additive SD or proportional lognormal CV to the parameter draws. Latent curves retain parameter-only uncertainty.

#### 7. Preserve the investigation

Action. Export session JSON for the main document and active experiment, Export experiment for a separate input record, and Export analytical view for the current window/axes/inspection.

Expected result. Exports identify the release, reference/model/input identities and computational methods. Imported experiments require recalculation.

Check. Session 1.2.0 and scientific document 1.3.0 import earlier supported sessions. Older scientific documents migrate to parameter-only sampling. Reference equations and scenario 0.8.2 remain unchanged.

### Inspect changes and continue scientific tasks

#### 1. Inspect pending changes

Action. Open Compare accepted inputs with the committed draft. Read the pending categories, then expand the changed values.

Expected result. Accepted and draft values are grouped into physiology, PK, intake, meals, horizon and constants. Detailed exposes explicit parameter and event information.

Check. Pending edits have not changed the retained concentration trajectory. Invalid uncommitted text is identified separately from the committed draft.

#### 2. Inspect an observation

Action. In Observations or CSV review, use Details on the required record. Use Rows needing review to locate conversion assumptions, missing SDs or historical issues.

Expected result. The compact row identifies the measurement and role. Details expose its ID, qualifier, original/canonical values, uncertainty, matrix factor, source and review status.

Check. A review flag can identify a declared assumption rather than a rejected row. Full metadata remain available before CSV confirmation.

#### 3. Return from editing

Action. Choose Edit on the required observation, save or cancel, then continue reviewing its row. Use Show more when the dataset extends beyond the initial page.

Expected result. Editing identifies the selected record. Saving returns focus to its Edit action and restores the previous scroll position. Additional rows receive focus when revealed.

Check. Continue to Evaluation or Calibration from the dataset. Check the dataset reference, accepted simulation identity and prior-result status before running analysis.

#### 4. Inspect concentrations accessibly

Action. Focus a concentration graph or the shared time slider. Use arrows, Page Up/Down and Home/End; use the numeric time control or peak buttons as alternatives.

Expected result. Each inspection control identifies the accepted time and both simulated concentrations. Horizontal touch movement inspects; vertical movement remains available for page scrolling.

Check. The graphs retain the full accepted horizon. BAC and caffeine use independent, explicitly labelled scales.

### Accepted results and safe observation replacement

#### 1. Read the result source

Action. Open Exposure, Overview. Read Calculation input provenance above the plots. Editing controls identify the current committed draft.

Expected result. Previous accepted inputs identifies the scenario used for retained concentrations, dose bars, peaks and reference thresholds.

Check. Open Compare accepted inputs with the committed draft to inspect differences. Inspection remains available over the accepted horizon.

#### 2. Validate CSV without changing data

Action. Open Session, Observations, Bulk import: observation CSV. Choose a CSV file or paste text. Enter Dataset source and assumptions. Choose Validate CSV for review.

Expected result. Review reports row counts, calibration/evaluation roles, analytes, elapsed times, units, matrices, SDs, censoring and conversion sources.

Check. No observations are committed during validation. A changed CSV, source, model-zero anchor or committed dataset invalidates the preview.

#### 3. Confirm the replacement

Action. Inspect the parsed rows, matrix factors and source assumptions. Choose Confirm replacement with the displayed observation count.

Expected result. The complete previous dataset is replaced in one Undo operation. Cancel CSV review leaves it unchanged.

Check. Use Undo to restore the previous observations. Clear observations and replacement by the synthetic example also identify the whole affected dataset before confirmation.

#### 4. Maintain conversion provenance

Action. In a row choose Edit. For an alternative matrix enter the conversion factor and its source/assumptions. Save observation changes.

Expected result. The active source is stored with that observation. Editing its factor/source replaces the active pair; deleting the row removes its active source.

Check. Historical conversion notes from older releases remain explicitly labelled. Each separately confirmed scientific edit has its own Undo entry.

#### 5. Check scientific result validity

Action. Open Research. Read the dataset reference, role allocation, model profile and Evaluation/Calibration/Uncertainty statuses.

Expected result. Matches committed inputs identifies a result whose full captured input key matches. Previous inputs and imported archives require recomputation.

Check. Changing a local fit or sampling configuration flags the displayed result for recomputation. Dataset references are compact display checksums; full source keys remain in scientific result exports.

### Keep the measurement in view

#### 1. Select an intake

Action. Use a numbered intake marker or open Drink log. If entries overlap, choose one from the time-ordered list.

Expected result. Edit changes the selected entry. You can Undo a move.

Check. Use the list to select entries with identical times.

#### 2. Change the window

Action. Zoom with Fixed scales to preserve height. Choose Fit visible range for a closer look.

Expected result. The selected number is independent of the vertical scale.

Check. The scale limits for blood alcohol and caffeine have different units.

#### 3. Rate before reveal

Action. From the Session toolbar open Rate before reveal. Check the scenario and time, select a source and save your rating.

Expected result. Saved ratings are shown on their own 0–10 scale. The illustrative model uses 0–100 indices.

Check. These scales cannot be compared by subtraction.

### Calendar and schedule operations

#### 1. Choose the calendar anchor

Action. Choose Session → Schedule and expand Calendar anchor. Enter the local date and time for model zero and an IANA time zone, such as Europe/London.

Expected result. The form displays the corresponding absolute instant or a clock-change explanation.

Check. An anchor is model zero. Each intake retains a separate elapsed start.

#### 2. Resolve ambiguous clock time

Action. If the local time occurs twice, select Earlier occurrence or Later occurrence. If it falls in a clock-change gap, enter an existing local time.

Expected result. The chosen UTC instant is unambiguous.

Check. Two identical local clock labels can identify different absolute instants.

#### 3. Choose what the anchor change preserves

Action. Choose Preserve elapsed schedule to move the whole schedule with the anchor. Choose Preserve absolute event times to change model zero while retaining event instants. Then choose Apply anchor.

Expected result. The event positions and calendar labels reflect the selected policy.

Check. Preserving absolute times can move events into historical or future parts of the schedule. Review the resulting horizon coverage.

#### 4. Shift a group of events

Action. Choose Session → Schedule. Select the intake or meal checkboxes. Enter a signed shift in minutes and choose Shift selected.

Expected result. All selected starts move by the same elapsed interval.

Check. Positive minutes move events later. Negative minutes move them earlier.

#### 5. Duplicate a schedule segment

Action. Select the events, enter the desired offset and choose Duplicate selected.

Expected result. Distinct copied events are added at the shifted times.

Check. The copied events retain amounts and durations. Review total intake before calculating.

#### 6. Set meals explicitly

Action. Enter meals in the existing timeline editor or physiology controls. Review their start, duration, food state and motility assumptions.

Expected result. Meal intervals appear alongside intake events in Session.

Check. A subject-level food state and explicit meal events have model-defined roles; inspect the active assumptions in Explain.

### Concentrations, compartments and rates

#### 1. Inspect a current accepted snapshot

Action. Choose Exposure → Explain and select an inspection time. Wait for Current status.

Expected result. The panel identifies its snapshot, elapsed time and calendar instant.

Check. Stale panels retain their previous snapshot label. A current report requires current accepted results.

#### 2. Read the compartments

Action. Inspect gastric, intestinal and central ethanol, caffeine gut and central amounts, and paraxanthine when enabled.

Expected result. The amounts explain where material resides in the model.

Check. Compartment amounts use grams or milligrams; concentrations additionally depend on distribution volume.

#### 3. Read the local rates

Action. Inspect systemic appearance and elimination in g/h or mg/h.

Expected result. The panel displays finite-difference estimates from the accepted dense trajectory.

Check. The displayed rate is averaged over the stated nearby interval. A bolus or abrupt boundary limits its instantaneous interpretation.

#### 4. Inspect the PD definitions

Action. Read the definition beside each index, including its scale, baseline convention and relevant modifiers.

Expected result. Concentration quantities and heuristic functional quantities have explicit meanings.

Check. A 0–100 heuristic index is interpreted according to its transform and provenance.

#### 5. Evaluate an intake counterfactual

Action. Select one accepted intake and choose Evaluate removal.

Expected result. The original schedule is compared with the same schedule after that event is removed.

Check. This conditional difference includes shared nonlinear dynamics. Differences from several separate removal experiments need not add to the original total.

#### 6. Use analysis markers

Action. Add bedtime, waking or activity markers and compare their concentration values.

Expected result. Each marker reports the accepted trajectory at its own time.

Check. A marker outside the horizon is labelled outside coverage. Extend the horizon before requesting its result.

### A reproducible comparison

#### 1. Preserve a baseline

Action. Open Saved sessions, give the current valid scenario a name and choose Save named state.

Expected result. The baseline appears with its timestamp and release identity.

Check. Saving a named state retains the committed document and bounded editing history.

#### 2. Modify one assumption

Action. Change the event timing, food state, distribution assumption or selected parameter you intend to investigate.

Expected result. A new accepted result is calculated.

Check. One deliberate change makes the comparison easier to interpret. Several changes remain possible and are listed in the input difference table.

#### 3. Build the comparison

Action. Open Experiments → Comparison, select the saved baseline and choose Build comparison.

Expected result. Scenario A contains the saved baseline. Scenario B contains the current main scenario.

Check. The comparison uses the same calculation authority as the main calculator.

#### 4. Read differences and milestones

Action. Review the input-difference table, peak deltas, selected-time concentrations and final threshold returns.

Expected result. The panel makes the changed assumptions and resulting numerical differences explicit.

Check. Each final-return value applies to that scenario and its configured horizon.

#### 5. Generate a report

Action. Open Report, select the desired report depth and choose Download analysis report.

Expected result. A self-contained HTML report downloads with figures, inputs, assumptions, timestamps and model identity.

Check. Open the downloaded report in a browser and use Print to create a PDF if required.

#### 6. Distinguish sensitivity from sampling

Action. Use Compare → Sensitivity and its sweep controls to examine defined parameter perturbations.

Expected result. The selected output varies across the stated parameter range.

Check. The current sensitivity envelopes are deterministic explorations. A probability distribution requires a separately specified sampling model.

#### 7. Inspect a compartment transfer

Action. Open Exposure or Explain, open Compartment and flux inspector and move the time cursor.

Expected result. Default shows absorption and elimination. Detailed adds the transfer diagram, quantities and mass balances. Expert exposes the equations and solver comparison.

Check. Boluses are discrete doses. A rate is expressed per hour.

#### 8. Construct a repeated schedule

Action. In Schedule, select events, enter the signed offset and copy count, review the proposed series and apply. Undo restores the original schedule.

Expected result. In Experiments → Comparison, inspect both captured schedules alongside concentrations. Detailed and Expert offer common-value parameter sweeps.

Check. Dose totals integrate the selected elapsed interval. Overlapping minutes count once.

### Inspect a response hypothesis

#### 1. Follow one time across views

Action. Choose an intake in Session and use Jump to time to inspect a peak. Choose Exposure and then Experience.

Expected result. The same elapsed time, BAC and caffeine concentration follow the selection.

Check. Use Alt+1 through Alt+5 to move between workspaces outside an input. Ctrl+K or Command+K opens search.

#### 2. Read an exposure at a glance

Action. Follow the amber solid line for BAC and the dashed blue line for caffeine in Exposure. In Expert mode select a compartment.

Expected result. Appearance minus elimination gives the instantaneous net rate. Direction and units remain visible.

Check. Check the calculation status. Previous results belong to the last accepted schedule.

#### 3. Run a controlled comparison

Action. With a current intake and no open experiment, choose Experiments. Use Compare food states or Compare half-lives.

Expected result. The accepted schedule becomes A. One assumption changes in B. Peak concentration and time appear for each schedule.

Check. Inspect the full curves. A peak at the end of the observation window can reflect a truncated trajectory.

#### 4. Change only the assumptions

Action. In Experience → Profile, enable the profile. Set one trait or the starting situation. Add a timed context change if appropriate. Return to State.

Expected result. The active assumptions are applied at the selected time. In Detailed and Expert, each bar shows an index and the tick shows the profile-off value.

Check. A contribution describes the configured rule. Coverage counts and index magnitudes cannot establish personal accuracy.

#### 5. Review a possible dissociation

Action. Choose Counterfactuals and compare the profile with a single hypothetical change. Choose another BAC passage to inspect a rising and falling pair.

Expected result. The two cases report their times and concentrations. The largest changed index appears first.

Check. A matched concentration can coincide with a different caffeine level, situation and rate of change.

#### 6. Record an independent rating

Action. Choose Trajectory, select the response and its source, then add a rating between 0 and 10. Select the saved entry to inspect that time.

Expected result. Diamonds locate the ratings separately from the model traces. These entries are excluded from concentration fitting.

Check. Session JSON and Experience exports include sensitive assumptions and ratings. Check the contents before sharing.

## Expert

Use this level for numerical configuration, model assumptions, provenance, conservation, structural comparisons and reproducibility. The same accepted calculation authority serves every expertise level.

### Scientific workbench

#### Review canonical-matrix factors

Action. Open Observations. Resolve any historical conversion warning by editing the named row. A measurement already in whole-blood ethanol or plasma caffeine needs no matrix factor; clear a historical factor or enter 1 explicitly. Review canonical concentration and error scale before saving.

Expected result. Original rows remain preserved and exportable until an explicit correction; Undo restores them. New analysis is blocked while a questionable native-matrix factor remains.

Check. Alternative matrices require a declared factor. Supplied SD follows the conversion; missing SD uses a canonical default error scale. Simulated concentrations and heuristic interpretations are not individual measurements or validated impairment estimates.

#### Orient scientific tasks quickly

Action. Use Find control (Ctrl+K or Command+K) and search calibration, uncertainty, observations, evidence or a parameter name. Research groups the scientific tools and links to Observations for dataset review.

Expected result. Direct task routes, active navigation and dataset-role counts identify the current analytical location.

Check. Scientific depth changes presentation independently of explanation level, density and focus. It preserves the analytical document and numerical result.

#### Audit model and observation identity

Action. Open Evidence. Search the parameter registry and inspect source populations, application values, derivations and applicability limits. Inspect captured inputs in the scientific JSON export.

Expected result. Engine 0.4.4, constants 0.3.0, profile reference-1.60 and the evidence revision identify the scientific configuration.

Check. The population Vmax confidence interval is distinct from a distribution of individual elimination rates.

#### Specify matrix and timing transforms

Action. Use time_iso with a Z suffix or UTC offset for absolute observations. Supply matrix_factor when converting a supported alternative matrix to whole-blood ethanol or plasma caffeine.

Expected result. The canonical observation values follow the declared unit and matrix transformations.

Check. Breath measurements require a separate model. Upper limits retain qualifier < and use an explicit one-sided squared penalty.

#### Check parameter dependence

Action. For a two-parameter fit provide at least six quantified calibration observations. Review sensitivity correlation and boundary contact.

Expected result. Highly dependent local sensitivities disable application of the fit.

Check. A maximum elimination rate and its multiplier cannot be independently estimated from their effective product. The registered fit set avoids that redundant pair.

#### Declare joint sampling assumptions

Action. In Uncertainty open Parameter dependence and sampling assumptions. Enter a symmetric positive-definite correlation matrix matching the selected parameter count. Record the seed and distributions.

Expected result. The sampler uses a Gaussian copula and rejects complete draws outside the declared bounds.

Check. Correlation is latent and precedes transformation and truncation. Lognormal reference values are medians. Other unrepresented uncertainty sources remain outside the band.

#### Use paired A/B sampling

Action. Prepare A and B in Experiments → Comparison and enable the comparison. Set equal horizons. In Uncertainty select Paired A/B sampling and run.

Expected result. Both scenarios receive identical absolute parameter draws; the result includes B-minus-A metric quantiles.

Check. A and B must both activate every sampled parameter. Identical scenarios produce zero paired differences.

#### Inspect coarse objective support

Action. For a one-parameter fit inspect the objective-support grid. A support interval is emitted only when all calibration rows are quantified and supply SD.

Expected result. The interval uses a stated delta-weighted-SSE criterion under independent Gaussian errors.

Check. Grid resolution and parameter bounds can truncate support. Missing SD or upper-limit penalties suppress the interval.

#### Reproduce offline and archived results

Action. Save a portable session and a scientific result JSON. Reopen the standalone application or hosted application and import the session. Run the recorded configuration again.

Expected result. Seeds and captured inputs reproduce sampled draws and quantiles within the same implementation.

Check. Imported records remain archival until recomputed. Worker jobs can be cancelled; prior accepted results retain their captured inputs.

### Controlled experiments and quantitative analysis

#### 1. Capture a protected reference

Action. Construct a scenario in Inputs and wait for Current calculation. In Exposure open Create a controlled experiment, then Create experiment from accepted simulation.

Expected result. The accepted scenario becomes a protected reference. Main scenario feedback and experimental status are labelled separately.

Check. A new reference replaces the active experiment; export it first when needed.

#### 2. Perturb and calculate

Action. Choose Experimental quantity, enter a valid value and choose Set experimental parameter. For dose/timing or meals open the corresponding experimental schedule. Choose Calculate experiment.

Expected result. Reference and experimental traces share an inspection time. Unapplied fields block calculation and saving; failed or pending jobs retain their captured results.

Check. Main inputs remain unchanged. Restore reference inputs resets the experimental draft; Apply experiment to main scenario is explicit and undoable.

#### 3. Inspect exposure over a window

Action. Open Time window and axes. Enter increasing start/end hours, use zoom/pan or a preset, and choose automatic, locked full-horizon or custom axes. Open Window exposure and extrema.

Expected result. AUC and extrema use accepted dense trajectories, with explicit units and coverage. Zero references have no relative percentage; threshold contacts and open episodes remain distinct.

Check. Zoom does not increase solver resolution. When horizons differ, use Trajectory coverage to inspect either complete horizon; comparisons use common coverage.

#### 4. Explore parameter response

Action. Open Parameter sweeps and interactions. Choose one axis or add a second, set domain-valid bounds and run the grid.

Expected result. Each member is a direct simulation. Response tables show units, finite-range effects and the selected ranges. Promote a member, then calculate its explicit experiment.

Check. Sweeps are not parameter uncertainty. At most 21 values on one axis or 49 combinations on two axes are allowed.

#### 5. Evaluate independent measurements

Action. Open Evaluation and review an external dataset package or add observations. Confirm a published reconstruction only after reading its population, source and assumptions. Run evaluation and inspect residual patterns.

Expected result. Measured roles, matrices, qualifiers, supplied/default errors and provenance remain inspectable. Calibration and held-out errors are separated.

Check. Group means and SEM are not individual measurement accuracy. The Tanaka example has four participants and assumed body mass/food/timing inputs; discrepancies are conditional on those assumptions.

#### 6. Inspect support and uncertainty

Action. Inspect Calibration support and identifiability after fitting; optionally prepare fitted values as an experiment. In Uncertainty inspect captured distributions and paired differences.

Expected result. Profiles and conditional objective grids expose their actual statistical scope. Paired difference quantiles use within-draw differences and include AUC.

Check. Absolute-draw pairing requires equal selected parameter baselines and horizons. Optional prospective measurement bands add independent additive SD or proportional lognormal CV to the parameter draws. Latent curves retain parameter-only uncertainty.

#### 7. Preserve the investigation

Action. Export session JSON for the main document and active experiment, Export experiment for a separate input record, and Export analytical view for the current window/axes/inspection.

Expected result. Exports identify the release, reference/model/input identities and computational methods. Imported experiments require recalculation.

Check. Session 1.2.0 and scientific document 1.3.0 import earlier supported sessions. Older scientific documents migrate to parameter-only sampling. Reference equations and scenario 0.8.2 remain unchanged.

### Inspect changes and continue scientific tasks

#### 1. Inspect pending changes

Action. Open Compare accepted inputs with the committed draft. Read the pending categories, then expand the changed values.

Expected result. Accepted and draft values are grouped into physiology, PK, intake, meals, horizon and constants. Expert also exposes input paths.

Check. Pending edits have not changed the retained concentration trajectory. Invalid uncommitted text is identified separately from the committed draft.

#### 2. Inspect an observation

Action. In Observations or CSV review, use Details on the required record. Use Rows needing review to locate conversion assumptions, missing SDs or historical issues.

Expected result. The compact row identifies the measurement and role. Details expose its ID, qualifier, original/canonical values, uncertainty, matrix factor, source and review status.

Check. A review flag can identify a declared assumption rather than a rejected row. Full metadata remain available before CSV confirmation.

#### 3. Return from editing

Action. Choose Edit on the required observation, save or cancel, then continue reviewing its row. Use Show more when the dataset extends beyond the initial page.

Expected result. Editing identifies the selected record. Saving returns focus to its Edit action and restores the previous scroll position. Additional rows receive focus when revealed.

Check. Continue to Evaluation or Calibration from the dataset. Check the dataset reference, accepted simulation identity and prior-result status before running analysis.

#### 4. Inspect concentrations accessibly

Action. Focus a concentration graph or the shared time slider. Use arrows, Page Up/Down and Home/End; use the numeric time control or peak buttons as alternatives.

Expected result. Each inspection control identifies the accepted time and both simulated concentrations. Horizontal touch movement inspects; vertical movement remains available for page scrolling.

Check. The graphs retain the full accepted horizon. BAC and caffeine use independent, explicitly labelled scales.

### Accepted results and safe observation replacement

#### 1. Read the result source

Action. Open Exposure, Overview. Read Calculation input provenance above the plots. Editing controls identify the current committed draft.

Expected result. Previous accepted inputs identifies the scenario used for retained concentrations, dose bars, peaks and reference thresholds.

Check. Open Compare accepted inputs with the committed draft to inspect differences. Inspection remains available over the accepted horizon.

#### 2. Validate CSV without changing data

Action. Open Session, Observations, Bulk import: observation CSV. Choose a CSV file or paste text. Enter Dataset source and assumptions. Choose Validate CSV for review.

Expected result. Review reports row counts, calibration/evaluation roles, analytes, elapsed times, units, matrices, SDs, censoring and conversion sources.

Check. No observations are committed during validation. A changed CSV, source, model-zero anchor or committed dataset invalidates the preview.

#### 3. Confirm the replacement

Action. Inspect the parsed rows, matrix factors and source assumptions. Choose Confirm replacement with the displayed observation count.

Expected result. The complete previous dataset is replaced in one Undo operation. Cancel CSV review leaves it unchanged.

Check. Use Undo to restore the previous observations. Clear observations and replacement by the synthetic example also identify the whole affected dataset before confirmation.

#### 4. Maintain conversion provenance

Action. In a row choose Edit. For an alternative matrix enter the conversion factor and its source/assumptions. Save observation changes.

Expected result. The active source is stored with that observation. Editing its factor/source replaces the active pair; deleting the row removes its active source.

Check. Historical conversion notes from older releases remain explicitly labelled. Each separately confirmed scientific edit has its own Undo entry.

#### 5. Check scientific result validity

Action. Open Research. Read the dataset reference, role allocation, model profile and Evaluation/Calibration/Uncertainty statuses.

Expected result. Matches committed inputs identifies a result whose full captured input key matches. Previous inputs and imported archives require recomputation.

Check. Changing a local fit or sampling configuration flags the displayed result for recomputation. Dataset references are compact display checksums; full source keys remain in scientific result exports.

### Resume an investigation

#### 1. Reopen the same curve

Action. Select Responses and a measure. Save a session. Load it and return to Session at Detailed or Expert depth.

Expected result. The saved time, selected curve, window and scale return. The clock stays paused.

Check. Pins and temporary Focus stay in the open workspace.

#### 2. Identify the reference

Action. Use Pin, advance the cursor and read the reference time beside each difference. Align time after editing inputs.

Expected result. A mixed comparison identifies changes to time and inputs together.

Check. The five-minute change uses a separate reference.

#### 3. Check a trait assumption

Action. Enable a profile in Experience. Open State and choose the response index and a trait to omit.

Expected result. The paired display holds the time and intake fixed. The saved profile stays unchanged.

Check. Index changes describe model sensitivity. They cannot establish a personality trait.

### Define the calculation contract

#### 1. Record model identity

Action. Choose Exposure → Diagnostics and record the application, engine, constants, schema and behavioural-model versions. Inspect the source fingerprint.

Expected result. The analysis can be associated with a specific implementation and parameter set.

Check. Application features and scientific component versions advance independently.

#### 2. Choose distribution explicitly

Action. Inspect the selected demographic TBW, FFM-derived TBW, Watson estimate or apparent-Vd formulation. Enter only the inputs used by that formulation.

Expected result. The resolved distribution volume and its source are visible.

Check. A body-composition estimate carries assumptions about tissue water and measurement quality.

#### 3. Specify ethanol elimination

Action. Select the implemented zero-order or Michaelis–Menten formulation. Inspect Vmax, Km, reference-population scaling and any deliberate override.

Expected result. The chosen formulation and effective values appear in provenance and the report.

Check. Vmax is an amount rate; a concentration elimination slope additionally depends on distribution.

#### 4. Specify caffeine kinetics

Action. Choose direct effective half-life or the reference-half-life/CYP1A2 formulation. Inspect absorption and distribution assumptions.

Expected result. One documented caffeine kinetic configuration determines the trajectory.

Check. An entered effective half-life already represents its intended aggregate clearance assumption.

#### 5. Specify metabolite and interaction options

Action. Inspect paraxanthine enablement, formation fraction, distribution and elimination parameters, and the optional ethanol-linked caffeine-clearance interaction.

Expected result. The model records which optional assumptions are active.

Check. Optional metabolite contribution and clearance coupling require interpretation according to their stated approximation.

#### 6. Define historical state once

Action. Choose a documented history of events, explicit initial compartment amounts, or a clearly defined combination representing different material.

Expected result. The model ledger accounts for the starting state and subsequent administration.

Check. Re-entering the same residual material in both initial amounts and replayed history duplicates that exposure.

### Inspect execution and numerical integrity

#### 1. Separate display spacing and solver step

Action. Set the internal integration step independently from the displayed sampling interval.

Expected result. Summary calculations use the integration trajectory; the chart uses its declared sampling view.

Check. A smoother chart alone does not establish a more accurate integration.

#### 2. Check convergence

Action. Inspect requested and refined resolution, convergence diagnostics, tied peaks and any failure messages.

Expected result. Repeated practically equal peaks have explicit representative-time semantics.

Check. A global peak can be a set of near-equal episodes. Its selected time requires the reported tie policy.

#### 3. Check conservation

Action. Inspect ethanol and caffeine input-delivery and mass-balance residuals across the numerical data.

Expected result. Administered, remaining, metabolised and eliminated material have a consistent ledger.

Check. Endpoint events, negative-time history and overlapping administrations are useful adversarial cases.

#### 4. Check zero-exposure semantics

Action. Read each PD index definition at zero exposure and at very small exposure.

Expected result. Absolute-state conventions and pharmacological-change conventions are identifiable.

Check. The retained heuristic transforms have their own baseline rules. Inspect these before interpreting a low-exposure tail.

#### 5. Exercise the diagnostic suite

Action. Choose Model sources and release identity in the footer to open About and run its embedded diagnostics. Inspect integrity information through Exposure → Diagnostics. Retain the reported results with the release identity.

Expected result. Each assertion reports its own result and coverage.

Check. Regression success establishes the tested properties and fixtures. Empirical predictive error requires external observations.

#### 6. Audit a dense scenario

Action. Exercise the supported 72-hour, repeated-event case at the supported integration settings. Cancel and restart a calculation when testing execution behaviour.

Expected result. The run completes or returns its explicit failure state; previous snapshots retain provenance.

Check. Use named reference devices when recording performance budgets.

### Preserve and interpret an analysis

#### 1. Export the session document

Action. Choose Export session JSON in Saved sessions. Retain its schema, versions, anchor, time zone, markers and history.

Expected result. The exported session can reconstruct its committed state in a compatible release.

Check. Session wrapper schema 1.1.0 is separate from the retained 0.8.2 scenario schema.

#### 2. Import a legacy scenario

Action. In Saved sessions, choose Import session or legacy scenario and select the existing scenario JSON.

Expected result. The existing schema migration and validation path prepares the scenario.

Check. Review the resulting chronology, initial conditions and active optional models.

#### 3. Export analytical data

Action. Choose Export in the top toolbar, then Analytical data, for numerical or behavioural series. Select the full horizon when that is the intended coverage.

Expected result. The output identifies its accepted snapshot and coverage.

Check. Displayed-series exports follow the displayed window. Full numerical exports retain the specified analysis trajectory.

#### 4. Record a conditional comparison

Action. Retain both scenario inputs, their profiles, the differences and the accepted comparison results.

Expected result. Another analysis can reproduce the same question.

Check. A removal counterfactual is conditional on the rest of its schedule and the selected model structure.

#### 5. Evaluate evidence scope

Action. Read the source and assumptions associated with each parameter and response layer.

Expected result. Literature-derived parameters, engineering assumptions and heuristic transforms remain distinguishable.

Check. External evaluation concerns the combined model in the target conditions, including measurement matrix and population.

#### 6. Capture an accepted report

Action. Wait for the main snapshot to be current and any enabled comparison to finish. Download the Expert-depth report.

Expected result. The report includes numerical metadata, complete constants, chronology, selected-time inspection and comparison provenance.

Check. The report is a frozen document. Subsequent input changes create a new analytical state.

#### 7. Inspect a compartment transfer

Action. Open Exposure or Explain, open Compartment and flux inspector and move the time cursor.

Expected result. Default shows absorption and elimination. Detailed adds the transfer diagram, quantities and mass balances. Expert exposes the equations and solver comparison.

Check. Boluses are discrete doses. A rate is expressed per hour.

#### 8. Construct a repeated schedule

Action. In Schedule, select events, enter the signed offset and copy count, review the proposed series and apply. Undo restores the original schedule.

Expected result. In Experiments → Comparison, inspect both captured schedules alongside concentrations. Detailed and Expert offer common-value parameter sweeps.

Check. Dose totals integrate the selected elapsed interval. Overlapping minutes count once.

### Inspect a response hypothesis

#### 1. Follow one time across views

Action. Choose an intake in Session and use Jump to time to inspect a peak. Choose Exposure and then Experience.

Expected result. The same elapsed time, BAC and caffeine concentration follow the selection.

Check. Use Alt+1 through Alt+5 to move between workspaces outside an input. Ctrl+K or Command+K opens search.

#### 2. Read an exposure at a glance

Action. Follow the amber solid line for BAC and the dashed blue line for caffeine in Exposure. In Expert mode select a compartment.

Expected result. Appearance minus elimination gives the instantaneous net rate. Direction and units remain visible.

Check. Check the calculation status. Previous results belong to the last accepted schedule.

#### 3. Run a controlled comparison

Action. With a current intake and no open experiment, choose Experiments. Use Compare food states or Compare half-lives.

Expected result. The accepted schedule becomes A. One assumption changes in B. Peak concentration and time appear for each schedule.

Check. Inspect the full curves. A peak at the end of the observation window can reflect a truncated trajectory.

#### 4. Change only the assumptions

Action. In Experience → Profile, enable the profile. Set one trait or the starting situation. Add a timed context change if appropriate. Return to State.

Expected result. The active assumptions are applied at the selected time. In Detailed and Expert, each bar shows an index and the tick shows the profile-off value.

Check. A contribution describes the configured rule. Coverage counts and index magnitudes cannot establish personal accuracy.

#### 5. Review a possible dissociation

Action. Choose Counterfactuals and compare the profile with a single hypothetical change. Choose another BAC passage to inspect a rising and falling pair.

Expected result. The two cases report their times and concentrations. The largest changed index appears first.

Check. A matched concentration can coincide with a different caffeine level, situation and rate of change.

#### 6. Record an independent rating

Action. Choose Trajectory, select the response and its source, then add a rating between 0 and 10. Select the saved entry to inspect that time.

Expected result. Diamonds locate the ratings separately from the model traces. These entries are excluded from concentration fitting.

Check. Session JSON and Experience exports include sensitive assumptions and ratings. Check the contents before sharing.

## Offline and installation

### 1. Open the hosted application online

Allow the footer to reach Offline ready before disconnecting.

Expected result. The current shell and required assets are cached.

### 2. Install when offered

Choose Settings → Interaction, then Install app when the browser exposes that action. On iPhone or iPad, use the browser sharing controls and Add to Home Screen.

Expected result. The installed application opens the same hosted origin.

### 3. Keep a recovery or exported copy

Enable Session recovery and wait for Saved, or export the session JSON.

Expected result. A documented input state is available for restoration.

### 4. Apply an available update

Finish incomplete input, then choose Save session and update.

Expected result. A recovery copy is written before update activation and reload.

### 5. Restore after an interrupted session

Open Saved sessions and inspect the recovery timestamp.

Expected result. You can explicitly restore the desired committed state.

## Glossary

**Model zero.** The absolute instant represented by elapsed time +0 h.

**Elapsed time.** Duration relative to model zero, measured continuously through midnight and clock changes.

**Calendar anchor.** The saved absolute instant used to display the scenario in a chosen time zone.

**Inspection time.** The manually selected point whose values are displayed in the analysis panels.

**Current time.** The present wall-clock instant, displayed separately from the inspection time.

**Horizon.** The end of the modelled observation window.

**Accepted snapshot.** An immutable calculation result associated with a specific input state.

**Current result.** An accepted snapshot whose input identity matches the committed draft.

**Sensitivity envelope.** Trajectories generated by specified parameter perturbations.

**Final return.** The last observed downward crossing within the configured schedule and horizon.

**Right-censored interval.** An above-threshold interval that remains open when the horizon ends.

**Session JSON.** The schema-1.1.0 document containing committed scenario state, calendar information, markers and bounded history.

## Troubleshooting

**A result says Previous or Pending** Wait for recalculation, or correct the indicated invalid input. Use the snapshot label to identify retained results.

**A clock time is rejected** Check the time zone and date. Resolve an ambiguous occurrence or choose a time outside a clock-change gap.

**A marker has no concentration** Its time is outside the accepted horizon. Extend the horizon or move the marker into coverage.

**A saved state is absent on another device** Import its exported session JSON. Browser-local storage is specific to the origin and browser environment.

**Session recovery reports a failure** Export a portable session file. Retry local storage after resolving the browser restriction or available-storage problem.

**A report button is unavailable** Complete invalid text entry, wait for Current status and finish an enabled comparison.

**The installed app shows an older release** Reconnect, choose Settings → Interaction → Check for update, then use Save session and update when offered. Read the active release beside PK/PD Sandbox in the top-left corner.

**An import is rejected** Check its schema, file size and required engine version. Keep the original file and inspect the exact validation message.
