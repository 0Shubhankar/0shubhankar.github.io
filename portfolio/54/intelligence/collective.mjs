// COLLECTIVE_DEBATE_V1 — classify only positions explicitly expressed by the model.
export const stanceLabels={support:'Support',conditional:'Conditional support',oppose:'Oppose',evidence:'Need more evidence',unclear:'Position unclear',failed:'No valid reply',pending:'Not heard yet'};
export function classifyStance(text){
 const s=String(text??'').trim();
 if(/^I\s+(?:conditionally support|support\s+(?:only if|provided|subject to|in principle))\b/i.test(s))return 'conditional';
 if(/^I\s+(?:need more evidence|need more information|cannot (?:yet )?(?:decide|support))\b/i.test(s))return 'evidence';
 if(/^I\s+oppose\b/i.test(s))return 'oppose';
 if(/^I\s+support\s+(?:consideration|discussion|exploring|studying|investigating|evaluating|examining)\b/i.test(s))return 'unclear';
 if(/^I\s+support\b/i.test(s))return /\b(?:but|however|unless|provided that|subject to|only if)\b/i.test(s)?'conditional':'support';
 return 'unclear';
}
export function collectiveQuestion(previous,round){
 const q='Give your position on the scenario policy itself. Start with I support, I conditionally support, I oppose, or I need more evidence. Give a specific institutional reason in 25 words or fewer.';
 if(!previous)return q+(round>1?' Consider earlier discussion before stating your position.':'');
 const ref=` Say whether you agree with ${previous.role}'s argument and why: “${previous.text}”`;
 // Keep exact quotation where it fits; the complete previous reply is also in shared history.
 return (q+ref).length<=500?q+ref:q+' Say whether you agree with the latest recorded argument from '+previous.role+' and why.';
}
export function groupPositions(entries){
 const groups={support:[],conditional:[],oppose:[],evidence:[],unclear:[],failed:[],pending:[]};
 for(const e of entries)groups[e.stance]?.push(e);
 return groups;
}
