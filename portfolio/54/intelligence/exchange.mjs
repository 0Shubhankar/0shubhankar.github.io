// INSTITUTION_EXCHANGE_V1 — authored discussion routing, no extra model calls.
// Each pair maps an institutional question to a relevant next speaker.
const routes={green:[0,3,1,2,4,5],housing:[0,3,1,2,4,5],transport:[0,1,3,4,2,5],water:[0,1,2,3,4,5],custom:[0,1,2,3,4,5]};
const prompts={
 green:{'0:3':'Can we sustain the operating costs as well as the initial investment?','3:1':'Could the design deliver environmental benefits within these constraints?','1:2':'What would delaying the improvements mean for residents’ health?','2:4':'What conditions would make the investment fair to residents?','4:5':'What must we establish before authorizing the proposal?'},
 housing:{'0:3':'What would you need to establish before committing to this requirement?','3:1':'How could the policy protect affordability without undermining delivery?','1:2':'How can we make affordability enforceable over time?','2:4':'Would the proposed safeguards meet households’ needs?','4:5':'Which uncertainties should we resolve before choosing a policy?'},
 transport:{'0:1':'What travel alternatives are necessary before charging motorists?','1:3':'What access concerns remain for businesses?','3:4':'How should people without realistic alternatives be protected?','4:2':'What environmental outcome must the policy demonstrate?','2:5':'Which unresolved impacts should guide the next assessment?'},
 water:{'0:1':'What conditions would justify a tariff increase for service improvements?','1:2':'How should tariff design account for conservation?','2:3':'How can we protect essential access while improving service?','3:4':'What household protections should we consider?','4:5':'What evidence is needed to compare funding alternatives?'}
};
export function debateOrder(key){return [...(routes[key]||routes.custom)];}
export function nextInstitutionQuestion(key,from,to,role,revised){
 if(to===undefined)return null;
 // Do not pretend an authored question is tailored to a player's arbitrary revision.
 const text=revised?'How would the changed circumstances affect your institution’s assessment?':(prompts[key]?.[from+':'+to]||'What concern would your institution examine before deciding?');
 return {from,to,role,text,origin:'scripted'};
}
export function exchangeQuestion(incoming,previous,earlier,base){
 if(!incoming)return base;
 // Preserve the actual question and the argument, within the existing 500-character budget.
 let q=`${incoming.text} Asked by ${previous.role}. Their argument: “${previous.text.slice(0,130)}”. Answer directly from your own mandate. If appropriate, start I support, I conditionally support, I oppose, or I need more evidence, referring to the current policy. Use at most 30 words.`;
 if(earlier){const suffix=` Earlier you said: “${earlier.text.slice(0,90)}”.`;if(q.length+suffix.length<=500)q+=suffix;}
 return q.slice(0,500);
}
export function displayStatement(text,question){return question?`${text} ${question.role}, ${question.text.charAt(0).toLowerCase()+question.text.slice(1)}`:text;}
