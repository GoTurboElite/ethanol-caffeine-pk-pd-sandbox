# PK/PD Sandbox | Navigation and appearance review

28 December 2026 · Design review for v4.1.0 based on production v4.0.0, commit 9dc202b

## Findings

In a fresh browser, choose a combined sample, enter Expert and look at the title bar, current workspace, local tabs, time and traces. Three separate decisions currently use similar cues. The layout selector names only the active layout. Exposure and Experience appear as both global destinations and local plot tabs. A user can leave the Session workspace while intending to change the displayed variable. The theme selector requires a change of state before the user can see its effect.

A comparison of all 12 settings on the deployed build found two distinct sets of computed styles in the Workbench sample. The sample comprised the title, instrument band, alcohol and caffeine readings, pane, plot, primary button, action bar and selected plot tab. It included foreground, background colour, background image and border colour. Some document controls outside this sample already distinguished palettes. The Workbench had an independent set of light and dark colours that obscured most of those differences.

## Changes in v4.1.0

| Decision | Cue and behaviour |
|---|---|
| Which interface is active? | Workbench and Classical HTML are adjacent buttons in the title bar. A tick, solid fill and programmatic pressed state identify the selection. One activation changes layout. Keyboard focus follows the selected button. |
| Where am I? | The five global destinations retain their names and sequence. A framed selection and edge line mark the active workspace. Session and Alt+1 return from Full inputs to the instrument view. |
| How much detail is shown? | A solid depth button distinguishes Quick check, Detailed and Expert. Positions stay fixed. |
| What does the local graph show? | Concentrations and Responses change the linked graphs in Session. Exposure and Experience open the corresponding full workspaces. Responses retain the speculative designation. |
| Is the time live? | A confirmed clock has a filled blue time block, the word Now and a steady indicator. Simulation retains elapsed time. The indicator describes clock state only. |
| Where do I change the colours? | Use Appearance on the desktop menu bar, Menu → Appearance on a phone, or Settings → Appearance in Classical HTML. The gallery previews all options. The native selector remains available for keyboard selection. |

## Colour design

The interface retains existing preference identifiers and saved profile compatibility. System follows device appearance. It resolves to one of the two Clarity palettes. Eleven fixed presets have separate surface, panel, selected-control, title and primary-action treatments. Changing depth, layout and colour are independent operations.

| Family | Treatment | Visual purpose |
|---|---|---|
| Clarity light and dark | Cool white or deep teal, restrained jade selection | Default hierarchy for repeated reading |
| Workbench light and dark | Steel blue or graphite, blue-grey rails, raised buttons | Delineate adjacent utility panes |
| Royal Vaporwave light and dark | Pearl and lilac or deep aubergine, violet selection and a magenta-to-cyan horizon | Recognisable identity around a quiet graph area |
| Clinical | Bright white, cobalt controls, flat faces | Low ornament and legible form boundaries |
| Manuscript | Warm paper, umber accents, serif headings | Longer explanatory passages |
| Chromatic | Warm porcelain, berry controls, teal end of the title strip | Warm alternative with explicit action emphasis |
| Spectral | Cool periwinkle, indigo selection, violet-to-teal title strip | Strong grouping across analytical panes |
| Midnight | Near-black navy, amber selection | Low-luminance chrome with a warm selection cue |

The horizon motif is confined to unused title-bar space on wide Workbench displays. It is absent from graphs, phone layouts, enhanced contrast and forced colours. Both Vaporwave variants style Classical HTML. The linked concentration plots retain their units, solid amber alcohol curve and dashed blue caffeine curve across themes. The active clock and warning regions retain separate identities.

## Priorities for the next iteration

| Priority | Observed navigation cost | Proposed change | Acceptance check |
|---|---|---|---|
| 1 | The primary Log action, secondary actions and Pin can compete for two rows on a phone. | Keep Log and Check now in a stable first row. Keep the log and comparisons in a predictable second row. | At 320, 390 and 430 px the user can start or correct a timed entry without covering the time state. |
| 2 | Advanced users can lose track of whether a displayed difference refers to a pin, a preceding interval or a hypothetical profile. | Label every difference with its reference and time. Give the pinned cursor a visible flag and distinguish profile differences with a text label. | In a mixed session users can identify each reference without opening a settings panel. |
| 3 | Nearby intakes can occupy the same marker position. | Group coincident markers into a numbered control that opens a chronological list with explicit editing targets. | Every intake remains selectable by touch and keyboard at all zoom levels. Undo returns exactly one event to its starting time. |
| 4 | On long specialist pages the top bar can leave the viewport. | Test a compact return control at the end of long pages and a keyboard command in Find. | A user starting halfway through a report can return to Session or switch layouts without losing the selected time. |
| 5 | The meaning of an exploratory response can be missed after interrupting an analysis. | Keep the profile source, assumptions and observed-versus-modelled distinction next to the selected response. | A reader can distinguish a recorded rating, a baseline prediction and a profile-dependent prediction after a short interruption. |

## Evaluation before release

Use the same scenarios in both builds, counterbalance build order and separate initial discovery from learned use. For Quick check, ask for a clock review and a correction of a simulated entry. For Detailed, ask the participant to move between linked graphs and a full workspace. For Expert, ask for a pin, an edit, a return to the same time and identification of a profile difference. Repeat after a short interruption. Include keyboard navigation, 200% zoom, phone portrait and reduced colour cues.

Record first correct action, wrong workspace entries, number of activations, recovery time and whether the user identifies time mode and comparison basis correctly. A brief exposure followed by a forced choice can evaluate recognition of the active layout, selected depth and clock state. Automated checks establish visibility, keyboard behaviour and calculation continuity. Human performance remains an empirical question.
