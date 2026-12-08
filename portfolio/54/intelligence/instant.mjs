// Authored, illustrative counterarguments. Never represented as AI-generated.
const rounds={
 green:[
 'I need more evidence about repayment capacity. A grant could reduce borrowing, but it cannot be counted before award.',
 'I conditionally support the proposal if environmental benefits are measurable and the design fits the available funding.',
 'I support improving the parks, because delaying access and shade has consequences. Financing still needs examination.',
 'I conditionally support the proposal if irrigation and recurring maintenance are affordable. Capital funding alone is not enough.',
 'I conditionally support the proposal if residents shape the design and the financing does not impose disproportionate burdens.',
 'I need more evidence about financing, maintenance and access. We can investigate these together without authorizing debt yet.'
 ],
 housing:[
 'I need more evidence about project viability and administrative costs before selecting an affordability requirement.',
 'I conditionally support the requirement if its design protects affordability without undermining housing delivery.',
 'I conditionally support the requirement if eligibility and long-term affordability can be enforced. Supply alone does not guarantee access.',
 'I oppose adopting an untested requirement before examining feasibility. Flexible alternatives deserve comparison.',
 'I support the affordability requirement in principle, but flexibility must not remove the benefits for households in need.',
 'I need more evidence about feasibility and enforceable affordability. A transparent comparison of alternatives could narrow these differences.'
 ],
 transport:[
 'I need more evidence about implementation costs and expected revenue. Charges should not be assumed to pay for themselves.',
 'I conditionally support congestion pricing if public transport and other travel alternatives are practical.',
 'I conditionally support the proposal if traffic is reduced rather than displaced into other neighbourhoods.',
 'I oppose introducing charges before examining deliveries and customer access. The travel alternatives must work for businesses too.',
 'I conditionally support pricing if people without realistic alternatives are protected from disproportionate costs.',
 'I need more evidence about travel alternatives, business access and distributional impacts before choosing a pricing design.'
 ],
 water:[
 'I need more evidence about investment costs and existing revenues before deciding how much additional funding is needed.',
 'I conditionally support tariff changes if they fund necessary improvements and operating costs transparently.',
 'I conditionally support tariff changes if conservation incentives are considered alongside reliable revenue.',
 'I conditionally support the proposal if essential water access remains affordable and service quality improves.',
 'I oppose an untested across-the-board increase. Households with limited resources need credible protections.',
 'I need more evidence about service needs, cost recovery and household impacts. Compare targeted protections and financing alternatives.'
 ]
};
export function instantReply(key,seat){
 if(!Number.isInteger(seat)||seat<0||seat>5)throw new Error('Unknown seat');
 if(rounds[key])return rounds[key][seat];
 return [
 'I need more evidence about the implications for my institution before taking a position on this policy.',
 'I need more evidence about the proposed approach and whether alternative designs would address the same objectives.',
 'I need more evidence about consequences for the people and services my institution represents.',
 'I need more evidence about implementation and whether the proposed measures can be delivered.',
 'I need more evidence about who benefits, who bears the costs and how their views will be represented.',
 'I need more evidence before resolving these institutional concerns. Compare alternatives and establish the unresolved facts.'
 ][seat];
}
