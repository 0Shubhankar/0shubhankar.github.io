import {applyChanges} from './revisions.mjs';
import {buildContext, validateReply, prepareContext} from './context.mjs';

// MODEL_CATALOGUE_V1: source of truth is the pinned WebLLM registry.
const LIB_URL = 'https://esm.run/@mlc-ai/web-llm@0.2.89';
let libraryPromise, cataloguePromise;
const defaultId = 'Llama-3.2-1B-Instruct-q4f32_1-MLC';
const fallback = [
    {id:defaultId, label:'Llama 3.2 1B — lightweight', group:'Initial models', features:[], memory:null},
    {id:'Llama-3.2-3B-Instruct-q4f32_1-MLC', label:'Llama 3.2 3B — balanced', group:'Initial models', features:[], memory:null}
];
export const models = [...fallback];
function getLibrary(){
    if(!libraryPromise) libraryPromise=import(LIB_URL).catch(e=>{libraryPromise=null;throw e;});
    return libraryPromise;
}
export function buildModelCatalogue(records, textType=0){
    const unique=new Map();
    for(const record of records){
        if(!record || typeof record.model_id!=='string') continue;
        // Missing model_type defaults to LLM in WebLLM. Exclude embedding and vision models.
        if(record.model_type!=null && record.model_type!==textType) continue;
        const id=record.model_id;
        if(/embed|rerank/i.test(id) || unique.has(id)) continue;
        const memory=Number.isFinite(record.vram_required_MB)&&record.vram_required_MB>0 ? record.vram_required_MB : null;
        const tier=memory===null?3:memory<2000?0:memory<4000?1:2;
        const group=['Lightweight — under 2 GB','Balanced — 2 to under 4 GB','Advanced — 4 GB or more','Memory estimate unavailable'][tier];
        const features=Array.isArray(record.required_features)?record.required_features.filter(x=>typeof x==='string'):[];
        const label=id+(memory===null?'':' · ~'+(memory/1000).toFixed(2)+' GB VRAM')+(id===defaultId?' · tested baseline':'');
        unique.set(id,{id,label,memory,group,tier,features,buffer:record.buffer_size_required_bytes,context:record.overrides?.context_window_size});
    }
    return [...unique.values()].sort((a,b)=>a.tier-b.tier || (a.memory??Infinity)-(b.memory??Infinity) || a.id.localeCompare(b.id));
}
export async function loadModelCatalogue(){
    if(!cataloguePromise) cataloguePromise=(async()=>{
        const lib=await getLibrary();
        const entries=buildModelCatalogue(lib.prebuiltAppConfig.model_list,lib.ModelType?.LLM??0);
        if(!entries.length) throw new Error('No text models found in the WebLLM catalogue.');
        models.splice(0,models.length,...entries);
        return models;
    })().catch(e=>{cataloguePromise=null;throw e;});
    return cataloguePromise;
}

// FAST_LIVE_V1
let engine, worker, loaded, dossier;
let dossierPromise, pendingLoad;
const versions=new WeakMap();
function scenarioVersion(base,changes){
 const key=JSON.stringify(changes);let entry=versions.get(base);
 if(!entry||entry.key!==key){entry={key,scenario:applyChanges(base,changes)};versions.set(base,entry);}
 prepareContext(entry.scenario);return entry.scenario;
}
function dispose(){ if(worker) worker.terminate(); engine=worker=loaded=null; }
async function getDossier(){
 if(dossier)return dossier;
 if(!dossierPromise)dossierPromise=(async()=>{const r=await fetch(new URL('../scenarios/green-bond/dossier.json',import.meta.url));if(!r.ok)throw new Error('Scenario dossier could not be loaded.');dossier=await r.json();return dossier;})().catch(e=>{dossierPromise=null;throw e;});
 return dossierPromise;
}
function abortable(promise,signal){
 if(!signal)return promise;
 return new Promise((resolve,reject)=>{
  const aborted=()=>{cleanup();reject(new DOMException('Live request cancelled','AbortError'));};
  const cleanup=()=>signal.removeEventListener('abort',aborted);
  signal.addEventListener('abort',aborted,{once:true});
  Promise.resolve(promise).then(v=>{cleanup();resolve(v);},err=>{cleanup();reject(err);});
  if(signal.aborted)aborted();
 });
}
function checkSignal(signal){if(signal?.aborted)throw new DOMException('Live request cancelled','AbortError');}
async function load(modelId, progress, signal){
    checkSignal(signal);
    if(!navigator.gpu) throw new Error('WebGPU unavailable; use a compatible Chrome browser.');
    await abortable(loadModelCatalogue(),signal);checkSignal(signal);
    const selected=models.find(m=>m.id===modelId);
    if(!selected) throw new Error('Unknown text model.');
    if(engine && loaded===modelId) return engine;
    const adapter=await abortable(navigator.gpu.requestAdapter(),signal);checkSignal(signal);
    if(!adapter) throw new Error('No usable WebGPU adapter.');
    const missing=selected.features.filter(f=>!adapter.features.has(f));
    if(missing.length) throw new Error('This model requires unsupported GPU features: '+missing.join(', ')+'. Choose another model variant.');
    if(selected.buffer && adapter.limits.maxStorageBufferBindingSize < selected.buffer) throw new Error('This model requires a larger GPU storage buffer. Choose a smaller model.');
    dispose(); progress('Preparing discussion…');
    try {
        const lib=await abortable(getLibrary(),signal);checkSignal(signal);
        if(!lib.prebuiltAppConfig.model_list.some(m=>m.model_id===modelId)) throw new Error('Model not available in this release.');
        worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'});
        let timer;
        try {
            const initialized=await abortable(Promise.race([
                lib.CreateWebWorkerMLCEngine(worker,modelId,{initProgressCallback:r=>{
                    progress('Preparing discussion'+(Number.isFinite(r.progress)?' · '+Math.round(Math.max(0,Math.min(1,r.progress))*100)+'%':'')+'…');
                }}),
                new Promise((_,reject)=>worker.addEventListener('error',()=>reject(new Error('WebLLM worker could not start.')),{once:true})),
                new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Model initialization timed out.')),600000);})
            ]),signal);
            checkSignal(signal);engine=initialized;
        } finally {clearTimeout(timer);}
        loaded=modelId; return engine;
    } catch(e){if(!signal?.aborted)dispose();throw e;}
}
// One in-flight initialization shared by warm-up and question submission.
function ensureModel(modelId,onProgress=()=>{}){
 if(engine&&loaded===modelId&&!pendingLoad)return Promise.resolve(engine);
 if(pendingLoad?.id===modelId){pendingLoad.listeners.add(onProgress);onProgress(pendingLoad.status);return pendingLoad.promise;}
 if(pendingLoad){pendingLoad.controller.abort();dispose();}
 const job={id:modelId,controller:new AbortController(),listeners:new Set([onProgress]),status:'Preparing AI…'};
 pendingLoad=job;
 const progress=t=>{if(job.controller.signal.aborted)return;job.status=t;for(const fn of job.listeners){try{fn(t);}catch{}}};
 job.promise=load(modelId,progress,job.controller.signal).finally(()=>{if(pendingLoad===job)pendingLoad=null;});
 return job.promise;
}
export async function prepareLive({scenarioOverride,scenarioChanges=[],modelId,onProgress=()=>{}}){
 const base=scenarioOverride||await getDossier();scenarioVersion(base,scenarioChanges);
 await ensureModel(modelId,onProgress);onProgress('AI ready.');
}
export async function liveReply({scenarioOverride,scenarioChanges=[],agentId,question,history,modelId,onProgress=()=>{},signal}){
 checkSignal(signal);
 const base=scenarioOverride||await abortable(getDossier(),signal);checkSignal(signal);
 const scenario=scenarioVersion(base,scenarioChanges);
 const context=buildContext(scenario,agentId,history,question);
 const start=performance.now();
 let model;
 try{model=await abortable(ensureModel(modelId,t=>{if(!signal?.aborted)onProgress(t);}),signal);checkSignal(signal);}
 catch(e){console.warn('[Policy War Room] model preparation failed',e);throw e;}
 const ready=performance.now();
 onProgress('Considering your question…');
 const cancel=()=>dispose();signal?.addEventListener('abort',cancel,{once:true});
 let timer,result;
 try{
  result=await abortable(Promise.race([
   model.chat.completions.create({messages:context.messages,temperature:0.3,max_tokens:48}),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('The response could not be completed in time.')),75000);})
  ]),signal);checkSignal(signal);
 }catch(e){if(!signal?.aborted)dispose();console.warn('[Policy War Room] generation failed',e);throw e;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
 console.info('[Policy War Room] live timing',{modelId,preparationMs:Math.round(ready-start),generationMs:Math.round(performance.now()-ready),promptCharacters:context.messages.reduce((n,m)=>n+m.content.length,0),usage:result.usage});
 // No automatic second generation; report invalid replies instead of silently waiting again.
 const raw=result.choices[0]?.message?.content;
 try{return {text:validateReply(raw,context.records,scenario.institutions.find(a=>a.id===agentId).role,question,scenario.institutions.map(a=>a.role)),modelId};}
 catch(e){console.warn('[Policy War Room] reply validation failed',e.message);throw e;}
}
