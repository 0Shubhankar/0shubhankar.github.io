import {behaviourFor} from './behaviour.mjs';
// MULTI_POLICY_V1: authored hypothetical scenarios, no external factual claims.
const role=(role,mandate,argument,record)=>({role,mandate,argument,record});
const finance=role('Municipal Finance Officer','Assess affordability, financing and long-term fiscal exposure.','We should establish the costs and fiscal risks before committing resources.','Budget capacity, implementation costs and funding sources are unknown.');
const council=role('Elected Council Member','Balance institutional concerns and ensure accountable decisions.','We need to compare alternatives before authorizing a policy.','No decision has been authorized; decision procedures are not specified.');
export const presets={
 housing:{title:'Affordable Housing',question:'Should the city require affordable homes in new private developments?',brief:'Compare affordability requirements, development viability and alternatives.',roles:[finance,
 role('Housing Planner','Assess housing supply, land use and affordability.','A requirement could improve access, but its design may affect housing supply.','Eligibility, affordability duration and housing demand are unknown.'),
 role('Housing Authority','Assess allocation, eligibility and long-term oversight.','We need enforceable eligibility rules and lasting affordability.','Administrative capacity and enforcement arrangements are unknown.'),
 role('Private Developer','Assess project feasibility and delivery risks.','Requirements must be assessed alongside construction costs and project viability.','Land prices, construction costs and project margins are unknown.'),
 role('Tenant Representative','Represent households facing housing affordability pressures.','The policy should reach households struggling to afford housing.','Household incomes, rent burdens and tenant preferences have not been measured.'),council]},
 transport:{title:'Congestion Pricing',question:'Should the city introduce congestion pricing in its central business district?',brief:'Compare travel demand, accessibility, distributional impacts and implementation.',roles:[finance,
 role('Transport Planner','Assess travel demand, network performance and alternatives.','Pricing may reduce unnecessary trips, but we need viable alternatives.','Traffic volumes, travel patterns and public transport capacity are unknown.'),
 role('Environmental Planner','Assess emissions, exposure and environmental effects.','Reduced traffic could improve air quality, but diversion needs examination.','Baseline emissions and diversion effects have not been measured.'),
 role('Business Representative','Assess deliveries, customer access and business impacts.','We should understand how charges affect deliveries and access to businesses.','Business impacts and delivery requirements have not been measured.'),
 role('Commuter Representative','Represent people with varied mobility needs and incomes.','People without practical alternatives could face disproportionate costs.','Commuter incomes, accessibility and alternatives are unknown.'),council]},
 water:{title:'Water Security',question:'Should the city increase water tariffs to finance infrastructure improvements?',brief:'Compare service reliability, affordability and investment financing.',roles:[finance,
 role('Water Utility Representative','Assess service reliability, operating costs and investment requirements.','We need a credible funding mechanism to maintain reliable service.','Asset condition, investment requirements and operating costs are unknown.'),
 role('Environmental Planner','Assess conservation, resource availability and ecological impacts.','Tariff design should consider conservation as well as revenue.','Water availability and demand responsiveness are unknown.'),
 role('Public Health Officer','Protect access to safe and reliable water.','Reliable water matters for health, but essential access must remain affordable.','Service quality and health impacts have not been measured.'),
 role('Community Representative','Represent households and distributional concerns.','We should evaluate who bears the cost and whether protections are needed.','Household incomes and existing water burdens are unknown.'),council]}
};
export const customDefaults=[finance,
 role('Policy Planner','Assess policy design, alternatives and implementation.','We should compare the proposal with plausible alternatives.','Policy design and implementation details are unknown.'),
 role('Public Service Representative','Assess effects on public services and access.','We need to examine how this proposal would affect service delivery.','Service impacts are unknown.'),
 role('Implementation Representative','Assess operational feasibility and delivery risks.','We should establish what implementation would require.','Operational resources and constraints are unknown.'),
 role('Community Representative','Assess community needs, distributional effects and participation.','We should consider who benefits, who bears costs and who has not been heard.','Community preferences and distributional effects are unknown.'),council];
const clean=(s,n)=>String(s??'').trim().replace(/\s+/g,' ').slice(0,n);
export function makeScenario(key,input={}){
 if(key==='green') return null;
 let source=presets[key];
 if(key==='custom'){
   const question=clean(input.question,240);
   if(!question) throw new Error('Enter a policy question.');
   const roles=customDefaults.map((r,i)=>{
      const name=clean(input.roles?.[i]?.role,60)||r.role;
      const mandate=clean(input.roles?.[i]?.mandate,180)||r.mandate;
      return {...r,role:name,mandate,behaviour:behaviourFor({role:name,behaviour:input.roles?.[i]?.behaviour}),argument:'My responsibility is to '+mandate.charAt(0).toLowerCase()+mandate.slice(1).replace(/\.$/,'')+'.',record:'Specific evidence for this institutional assessment is not yet established.'};
   });
   if(new Set(roles.map(r=>r.role.toLowerCase())).size!==6) throw new Error('Use six distinct institutional designations.');
   source={title:'Custom Policy',question,brief:'A hypothetical deliberation. Supplied information is not independently verified.',roles};
 }
 if(!source) throw new Error('Unknown policy.');
 const evidence=key==='custom'?clean(input.evidence,1000):'';
 const publicRecords=[{id:'S-01',text:'Hypothetical policy question: '+source.question},{id:'S-02',text:'The proposal is under discussion, not approved. Do not assume local laws, costs, numerical impacts or official decisions.'}];
 if(evidence) publicRecords.push({id:'U-01',text:'User-provided information, not independently verified: '+evidence});
 const institutions=source.roles.map((r,id)=>({id,name:r.role,role:r.role,mandate:r.mandate,behaviour:behaviourFor(r),records:[{id:'I-'+(id+1),text:r.record}]}));
 return {key,title:source.title,question:source.question,brief:source.brief,roles:source.roles.map(r=>({...r})),dossier:{title:source.title,question:source.question,fictional:true,public:publicRecords,institutions}};
}
export function scenarioContent(s){
 const roles=s.roles;
 const introductions=roles.map(r=>({name:r.role,role:r.role,dialogue:r.mandate}));
 const nodes={opening:{type:'line',speaker:5,text:s.question,next:'position-0'}};
 roles.forEach((r,i)=>{nodes['position-'+i]={type:'line',speaker:i,text:r.argument,next:i<5?'position-'+(i+1):null};});
 const consultations=roles.map(r=>({label:r.role,perspective:r.argument,questions:[['What is your priority?',r.argument],['What information is missing?',r.record]]}));
 const labels={opening:'THE POLICY QUESTION',...Object.fromEntries(roles.map((r,i)=>['position-'+i,r.role.toUpperCase()]))};
 return {introductions,nodes,consultations,labels};
}
