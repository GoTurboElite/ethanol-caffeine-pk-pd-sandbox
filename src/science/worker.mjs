import {compareModel} from './candidate.mjs';
import {sweep} from './exploration.mjs';
import {runScience} from './analysis.mjs';
import {runBenchmarks} from './evidence.mjs';
self.onmessage=async event=>{const {id,request}=event.data;try{const options={progress:(done,total,phase)=>self.postMessage({id,type:'progress',done,total,phase}),yield:()=>new Promise(r=>setTimeout(r,0))};const result=request.kind==='candidate'?compareModel(PKCore,request.input,request.params):request.kind==='exploration'?await sweep(PKCore,request.input,request.axes,{...options,reference:request.reference,window:request.window}):request.kind==='benchmarks'?await runBenchmarks(PKCore,options):await runScience(PKCore,request,options);self.postMessage({id,type:'result',result});}catch(error){self.postMessage({id,type:'error',message:error.message});}};
