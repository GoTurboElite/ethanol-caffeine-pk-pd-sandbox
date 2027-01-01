import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {root} from './helpers.mjs';
fs.mkdirSync(path.join(root,'test/artifacts'),{recursive:true});
for(const script of ['test/clock-v5.mjs','test/origin-lifecycle.mjs','test/linked-plots.mjs','test/engine-v5.mjs','test/depth.mjs','test/v3.mjs','test/experience.mjs','test/scientific-diagnostics.mjs','test/analytical.mjs','test/refinement.mjs','test/patch-212.mjs','test/integrity.mjs','test/ux.mjs','test/science.mjs','test/session.mjs','test/interface.mjs','test/legacy/regression.mjs','test/legacy/state.mjs','test/legacy/release.mjs','test/legacy/embedded.mjs']){
 const result=spawnSync(process.execPath,[path.join(root,script)],{cwd:root,stdio:'inherit'});
 if(result.status!==0)process.exit(result.status??1);
}
