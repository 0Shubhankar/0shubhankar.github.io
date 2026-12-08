// POLICY_REVISION_V1: user-defined hypothetical scenario changes, not external facts.
export const originalGreen="How should the city finance and implement neighbourhood park improvements while balancing fiscal sustainability, environmental benefits, public health, water security and equitable access?";
export function currentPolicy(original,changes){return [...changes].reverse().find(c=>c.kind==='revision')?.text||original;}
export function applyChanges(dossier,changes){
 if(!changes.length)return dossier;
 const original=dossier.question||originalGreen;
 const question=currentPolicy(original,changes);
 const publicRecords=[...dossier.public.map(r=>({...r,text:'Original scenario record (may be superseded by later changes): '+r.text})),
 {id:'CURRENT-POLICY',text:'Current proposal under discussion: '+question},
 ...changes.map((c,i)=>({id:'CHANGE-'+(i+1),text:(c.kind==='revision'?'Player-defined replacement proposal (supersedes earlier proposal): ':'Player-defined hypothetical development (not independently verified): ')+c.text}))];
 return {...dossier,question,public:publicRecords,revisionActive:true};
}
export function previousEntry(archive,seat,version){
 for(const round of [...archive].reverse()){
  if(round.version>=version)continue;
  const entry=round.entries.find(e=>e.id===seat&&e.text&&!e.reviewOnly);
  if(entry)return {...entry,version:round.version,round:round.round};
 }
 return null;
}
export function reassessmentQuestion(previous,earlier){
 let q='State your position on the CURRENT proposal. Start with I support, I conditionally support, I oppose, or I need more evidence. Explain the main reason in 25 words.';
 if(earlier)q+=' Your earlier statement: “'+earlier.text.slice(0,125)+'”. Explain whether the new conditions affect it.';
 if(previous)q+=' Consider '+previous.role+': “'+previous.text.slice(0,90)+'”.';
 return q.slice(0,500);
}
const angles={green:['repayment capacity and financing alternatives','environmental benefits and design','health impacts and access','water supply and recurring maintenance','equity and resident priorities','feasibility, public accountability and trade-offs'],housing:['financial viability','housing supply and affordability','enforcement and eligibility','development feasibility','household access and affordability','feasibility and distributional trade-offs'],transport:['costs and revenue','travel alternatives and accessibility','emissions and traffic diversion','delivery and customer access','commuter costs and accessibility','distributional impacts and implementation'],water:['funding needs and revenue','service reliability and operating costs','conservation and resource availability','safe water access and affordability','household costs and protections','service needs and equitable financing']};
export function preparedReview(key,seat,kind,role){
 const angle=angles[key]?.[seat];
 return angle?`I would reassess ${angle} under ${kind==='revision'?'the revised proposal':'the new circumstances'} before stating a new position.`:`As ${role}, I would revisit my institutional mandate and examine how the ${kind==='revision'?'revised proposal':'new information'} affects it before stating a new position.`;
}
export function comparison(earlier,current){
 if(!current?.text||current.reviewOnly)return 'Not reassessed; earlier position is not carried forward.';
 if(!earlier)return 'No comparable earlier position recorded.';
 const explicit=['support','conditional','oppose','evidence'];
 if(!explicit.includes(earlier.stance)||!explicit.includes(current.stance))return 'Position wording is not sufficiently explicit to compare.';
 if(earlier.origin!=='live'||current.origin!=='live')return 'Prepared and/or live statements; not evidence of a change of mind.';
 return earlier.stance===current.stance?'Same stated position category; reasons may differ.':'Different stated position category; compare the reasons below.';
}
