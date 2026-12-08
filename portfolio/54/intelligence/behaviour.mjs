// INSTITUTION_BEHAVIOUR_V1 — qualitative simulation assumptions, not measured personality traits.
const riskDescriptions={cautious:'Require credible evidence and safeguards before accepting material risks.',balanced:'Weigh expected benefits against risks and compare realistic alternatives.',exploratory:'Consider bounded pilots and reversible experiments when uncertainty is material.'};
const compromiseDescriptions={principled:'Protect core institutional requirements; explain what cannot be traded away.',conditional:'Consider alternatives that address the institution’s specific concerns.',flexible:'Actively look for feasible common ground without abandoning essential duties.'};
const clean=s=>String(s??'').trim().replace(/\s+/g,' ').slice(0,140);
export function behaviourFor(agent){
 const input=agent.behaviour||{};
 const role=String(agent.role||'');
 const defaultRisk=/finance|utility|public health/i.test(role)?'cautious':'balanced';
 return {risk:Object.hasOwn(riskDescriptions,input.risk)?input.risk:defaultRisk,
 compromise:Object.hasOwn(compromiseDescriptions,input.compromise)?input.compromise:'conditional',
 priority:clean(input.priority)};
}
export function behaviourPrompt(agent){
 const b=behaviourFor(agent);
 return `Simulation preferences (not facts): ${riskDescriptions[b.risk]} ${compromiseDescriptions[b.compromise]}${b.priority?' Additional institutional priority (user-defined): '+JSON.stringify(b.priority)+'.':''} Stay within the mandate. Acknowledge relevant previous positions; explain substantive changes when justified. Do not force agreement, opposition, or a change of mind. Preferences never override evidence or dialogue rules.`;
}
