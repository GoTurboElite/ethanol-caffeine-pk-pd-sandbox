import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V15_GUIDES,V15_GUIDE_COMMON} from '../src/content/guide.mjs';
import {SCIENCE_GUIDES} from '../src/content/science-guide.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let text='# How to use v5.1.0\n\nThis is the portable copy of the instructions included in How to use inside the application. The guide level can be selected independently of the interface detail level.\n\n';
text+='## New in 5.1\n\nRoyal Vaporwave light is the initial theme. Use Appearance to change colours and the title bar to change layout. Select a response label to mark its plot with a diamond. Full plots opens the same response and interval. Inspect assumptions follows the selection into Factors. Focus plot shows the recent change and offers a local response scale. Choose Pan · hold time to keep the cursor fixed. In Quick check, Rate before reveal can record an urge score before viewing the model. Reopen sessions containing urge scores with v5.1 or later.\n\n';
text+='## New in 5.0\n\nReview the amounts and timing of any example before using the clock. Focus plot isolates one measurement at every scientific depth. Saved sessions restore the selected traces, time window and scale. The linked plots support fixed scales and a chooser for overlapping intakes. Rate before reveal stores a separate rating, and Experience can compare an assumption with the same scenario after removing one facet.\n\n';
text+='## New in 4.1\n\nThe two layout buttons in the title bar stay visible. A tick identifies the active layout. Open Appearance on the menu bar, Menu on a phone, or Settings in Classical HTML to preview the shared palettes.\n\n';
text+='## New in 4.0\n\nWorkbench and Classical HTML share the same session. Select either layout in the title bar. In Detailed and Expert, select Responses above the plots for exploratory response traces or choose Focus plot on a wide display. Drag an intake marker to preview a move. Release to apply it or use Edit and Undo to revert it. The Drink log also supports keyboard editing.\n\n';
text+='## New in 3.0\n\nSelect up to six Watch variables in Detailed or Expert. Pin a state and use Align time after an edit. Open Exposure to frame the active BAC or caffeine interval. Experience → Factors separates profile contributions from bounds and tests trait ranges. Dynamics compares the reference with an optional lagged response. Research → Model lab checks a parallel gastric model against the reference and two studies. These comparisons remain exploratory.\n\n';
for(const [key,guide]of Object.entries(V15_GUIDES)){
 text+='## '+key[0].toUpperCase()+key.slice(1)+'\n\n'+guide.scope+'\n\n';
 text+='### Scientific workbench\n\n';for(const step of SCIENCE_GUIDES[key])text+='#### '+step[0]+'\n\nAction. '+step[1]+'\n\nExpected result. '+step[2]+'\n\nCheck. '+step[3]+'\n\n';
 for(const section of guide.sections){text+='### '+section.title+'\n\n';for(const [i,step]of section.steps.entries())text+='#### '+(i+1)+'. '+step[0]+'\n\nAction. '+step[1]+'\n\nExpected result. '+step[2]+'\n\nCheck. '+step[3]+'\n\n';}
}
text+='## Offline and installation\n\n';
for(const [i,s]of V15_GUIDE_COMMON.offline.entries())text+='### '+(i+1)+'. '+s[0]+'\n\n'+s[1]+'\n\nExpected result. '+s[2]+'\n\n';
text+='## Glossary\n\n';for(const [term,meaning]of V15_GUIDE_COMMON.glossary)text+='**'+term+'.** '+meaning+'\n\n';
text+='## Troubleshooting\n\n';for(const [issue,answer]of V15_GUIDE_COMMON.troubleshooting)text+='**'+issue+'** '+answer+'\n\n';
fs.mkdirSync(path.join(root,'docs'),{recursive:true});fs.writeFileSync(path.join(root,'docs/HOW_TO_USE.md'),text.trimEnd()+'\n','utf8');
console.log('Generated docs/HOW_TO_USE.md from the in-app guide.');
