/* Forex: Zero to Hero. Questions, XP, reviews and learning events without names or money amounts. */
(()=>{
'use strict';
const LEVEL1=['how-much-money-to-start','leverage-and-margin','where-a-stop-loss-belongs','position-sizing-from-a-loss-budget','risk-and-reward','drawdown-and-recovery','loss-aversion-and-revenge-trading','patience-and-uncertainty','checking-a-broker'];
const LEVEL0=['reading-a-currency-pair','pips-points-and-lots','how-orders-reach-the-market','spread-commission-and-financing','sessions-and-liquidity'],OPEN=[...LEVEL0,...LEVEL1];
const levelOf=s=>LEVEL0.includes(s)?0:1,noOf=s=>OPEN.indexOf(s)+1;
const PASS_LESSON=2,PASS_LEVEL=8,PK='ge.learning.v1',ZK='ge.zth.v1',V='1';
const COURSE='/learn/forex-zero-to-hero/',CHECK=COURSE+'level-1-check/';

/* ---------- storage ---------- */
const read=(k)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(e){return {};}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
const state=()=>{const s=read(ZK);for(const k of ['started','tries','checks','done','notes'])if(!s[k]||typeof s[k]!=='object')s[k]={};if(!Array.isArray(s.reviews))s.reviews=[];return s;};
const change=f=>{const s=state();f(s);return write(ZK,s);};
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const dayGap=(a,b)=>{const u=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d);};return Math.round((u(b)-u(a))/864e5);};

/* ---------- events: no account, no names, no money amounts ---------- */
const live=/(^|\.)goldempirefx\.com$/.test(location.hostname);
function send(name,data){
 let refused=false;try{refused=localStorage.getItem('ck_consent')==='denied';}catch(e){}
 const d=Object.assign({zth_v:V},data);
 (window.zthLog=window.zthLog||[]).push([name,d]);
 if(live&&!refused&&typeof window.gtag==='function')window.gtag('event',name,d);
}
const entry=()=>{try{if(!document.referrer)return 'direct';const r=new URL(document.referrer);if(r.hostname!==location.hostname)return 'outside';return r.pathname.startsWith(COURSE)?'course':'site';}catch(e){return 'direct';}};
/* A study day is a day with at least one answered question. Opening a page does not count. */
function studied(){
 const t=today(),s=state();if(s.last===t)return;
 change(x=>{if(!x.first)x.first=t;x.last=t;});
 const n=dayGap(state().first||t,t);send('zth_study_day',{day_n:n});
}
function startLevel(n){const s=state();if(s['level'+n])return;const p=read(PK),old=(n?LEVEL1:LEVEL0).some(k=>p[k]===true)?1:0;change(x=>{x['level'+n]=today();if(!x.first)x.first=today();if(n)x.old=old;});send('zth_level_start',{level:n,entry:entry(),read_before:old});}

/* ---------- small helpers ---------- */
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n;};
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const num=(n,d=2)=>Number(n.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
const usd=n=>num(n,2)+(Math.abs(n-1)<1e-9?' dollar':' dollars');
const pc=n=>num(n,1)+'%';
const lot=n=>n.toFixed(2)+' lot';
const Q=(q,right,wrong,why)=>{const w=[...new Set(wrong)].filter(x=>x!==right).slice(0,2);return {q,right,options:shuffle([right,...w]),why};};
const N=(q,answer,unit,why,tol=0.01)=>({q,answer,unit,why,tol});

/* ---------- questions ---------- */
const K=(q,right,a,b,why)=>()=>Q(q,right,[a,b],why);
const down=(b,l)=>Math.floor(b/l*100+1e-9)/100;
const sizing=()=>{for(;;){const eq=pick([1000,1500,2000,3000,4000,5000]),stop=pick([6,7,8,9,12,14]),b=eq*.01,one=stop*100,s=down(b,one);if(s>=.01&&Math.abs(b/one*100-Math.round(b/one*100))>.15)return {eq,stop,b,one,s};}};
const T={
'reading-a-currency-pair':{
 act:()=>{const u=pick([1000,2000,5000]),k=pick([20,30,40,60]);return N(`You hold ${num(u)} euros. EUR/USD rises from 1.1000 to ${(1.1+k/1e4).toFixed(4)}. How many dollars is that worth, before costs?`,u*k/1e4,'dollars',`The rise is ${(k/1e4).toFixed(4)} dollars per euro. ${num(u)} × ${(k/1e4).toFixed(4)} = ${usd(u*k/1e4)}.`);},
 ask:[()=>{const M={GBP:'The pound',AUD:'The Australian dollar',EUR:'The euro',USD:'The US dollar',JPY:'The yen',CAD:'The Canadian dollar'},[a,b]=pick([['GBP','USD'],['AUD','USD'],['EUR','USD'],['USD','JPY'],['USD','CAD']]),up=pick([0,1]);return Q(`${a}/${b} ${up?'rises':'falls'}. Which currency got stronger against the other?`,M[up?a:b],[M[up?b:a],'Both by the same amount'],`${a} is the base. When the number ${up?'rises, the base is stronger':'falls, the base is weaker and the quote currency is stronger'}.`);},
 ()=>{const w=pick([0,1]);return Q(`You think the yen will get ${w?'weaker':'stronger'} against the US dollar. Which trade fits that idea?`,w?'Buy USD/JPY':'Sell USD/JPY',[w?'Sell USD/JPY':'Buy USD/JPY','Either one works'],`The dollar is the base here. A ${w?'weaker':'stronger'} yen makes USD/JPY ${w?'rise':'fall'}, so you ${w?'buy':'sell'}.`);},
 K('You buy EUR/USD and close it at once. The price did not move. What is the result?','A small loss, equal to the spread','Exactly zero, as nothing moved','A small gain, equal to the spread','You buy at the ask and close at the bid. The gap between them is the spread, and you paid it.')]},
'pips-points-and-lots':{
 act:()=>{const l=pick([.01,.02,.05,.1,.2]),p=pick([15,20,30,40]);return N(`You hold ${l.toFixed(2)} lot of EUR/USD on a 100,000 unit contract. Price moves ${p} pips against you. How many dollars do you lose, before costs?`,l*10*p,'dollars',`${num(l*1e5)} units × 0.0001 = ${usd(l*10)} per pip. × ${p} pips = ${usd(l*10*p)}.`);},
 ask:[()=>{const p=pick([15,20,30,45]);return Q(`EUR/USD moves from 1.0850 to ${(1.085-p/1e4).toFixed(4)}. How far is that?`,p+' pips down',[p*10+' pips down',num(p/10,1)+' pips down'],`On EUR/USD one pip is 0.0001. The move is ${(p/1e4).toFixed(4)}, which is ${p} pips.`);},
 ()=>{const o=pick([1,2,3,5]),g=pick([3,4,6]);return Q(`You hold ${(o/100).toFixed(2)} lot of gold on a 100 ounce contract. Gold moves ${g} dollars. How much is that to you, before costs?`,usd(o*g),[usd(o*g*10),usd(o*g*100)],`${(o/100).toFixed(2)} lot is ${o} ounce${o>1?'s':''}. ${o} × ${g} = ${usd(o*g)}.`);},
 K('Somebody writes “50 pips on gold”. What do you do first?','Ask which prices they mean','Count it as 5 dollars','Count it as 50 cents, as on most platforms','People use the word differently on gold: for some a pip is 0.10 dollars, for others 0.01. Actual prices leave no doubt.')]},
'how-orders-reach-the-market':{
 act:()=>{const s=pick([15,20,25,30]),x=pick([4,6,8,9]);return N(`You buy 10,000 units of EUR/USD at 1.1000, so one pip is worth 1 dollar. Your stop is at ${(1.1-s/1e4).toFixed(4)}. News hits and it fills at ${(1.1-(s+x)/1e4).toFixed(4)}. How many dollars do you lose, before other costs?`,s+x,'dollars',`1.1000 to ${(1.1-(s+x)/1e4).toFixed(4)} is ${s+x} pips, so ${s+x} dollars. You had planned ${s}. The extra ${x} is slippage.`);},
 ask:[()=>{const d=pick([0,1]);return Q(`Price is 1.1000. You want to buy only if it ${d?'drops to 1.0950':'rises to 1.1050'}. Which order do you use?`,d?'A buy limit':'A buy stop',[d?'A buy stop':'A buy limit','A market order'],d?'A buy limit waits below the price and fills at your price or better.':'A buy stop waits above the price. Once triggered, it fills at the next available price.');},
 K('The chart touched your buy limit, but nothing was filled. What is the most likely reason?','The chart shows the bid, and the ask stayed higher','The broker cancelled your order','Limit orders only fill at night','A buy fills at the ask. Many charts draw only the bid.'),
 K('Your normal stop was 1.0980 and it filled at 1.0975. What was that?','Slippage in a moving market','An error that the broker has to refund','Proof that the stop was too close','A normal stop starts at your level. It does not promise that price.')]},
'spread-commission-and-financing':{
 act:()=>{const s=pick([.8,1,1.2,1.5]),c=pick([.25,.35,.5]);return N(`You trade 10,000 units of EUR/USD, where one pip is worth 1 dollar. Spread is ${s} pips. Commission is ${c.toFixed(2)} dollars on the way in and again on the way out. You close the same day. What is the total cost in dollars?`,s+2*c,'dollars',`${s.toFixed(2)} + ${c.toFixed(2)} + ${c.toFixed(2)} = ${usd(s+2*c)}.`,.001);},
 ask:[()=>{const g=pick([3,4,6]),c=g+pick([-2,-1,1,2]),v=g-c,f=x=>(x>0?'Plus ':'Minus ')+usd(Math.abs(x));return Q(`Your average result before costs is plus ${g} dollars a trade. Costs are ${c} dollars a trade. What is left on average?`,f(v),[f(-v),f(g+c)],`${g} − ${c} = ${v}. ${v<0?'Trading more often makes this worse, not better.':'Costs took '+pc(c/g*100)+' of it.'}`);},
 ()=>{const t=pick([10,20,40]);return Q(`Costs are 2 pips and your target is ${t} pips. How much of the target goes on costs?`,pc(200/t),[pc(100/t),pc(400/t)],`2 ÷ ${t} = ${pc(200/t)}. The smaller the target, the more the cost matters.`);},
 K('An advert says “spreads from 0.0”. What does it describe?','The best moment, before any commission','What you pay on every trade','The highest spread you can be charged','“From” is the lowest figure. Look for the usual spread, and add the commission.')]},
'sessions-and-liquidity':{
 act:()=>{const z=pick([1,2,3,4,8]);return N(`In winter New York starts at about 13:00 UTC. Your clock is ${z} hour${z>1?'s':''} ahead of UTC. What hour is that for you, on a 24 hour clock?`,13+z,'o’clock',`13 + ${z} = ${13+z}:00. Do this for your own city, and check it again when the clocks change.`);},
 ask:[()=>{const [h,r]=pick([['03:00','Tokyo only'],['10:00','London only'],['11:00','London only'],['14:00','London and New York'],['15:00','London and New York'],['19:00','New York only']]);return Q(`It is ${h} UTC on a normal winter Tuesday. Using the hours in this lesson, which centres are open?`,r,shuffle(['Tokyo only','London only','New York only','London and New York'].filter(x=>x!==r)),'In winter: Tokyo 00:00 to 09:00, London 08:00 to 17:00, New York 13:00 to 22:00, all in UTC.');},
 K('Spreads are tighter when London and New York are both open. Does that lower your risk?','No, moves can also be larger and faster','Yes, because trading costs less','Yes, because more banks are active','Lower cost is not lower risk. A busy market reaches your stop sooner too.'),
 K('When are you most likely to meet a wide spread?','Around the New York close','In the middle of the London day','When London and New York are both open','Few firms are active at that hour. Public holidays and the first minutes after the weekend are similar.')]},
'how-much-money-to-start':{
 act:()=>{const d=pick([5,6,7,9,12,14]);return N(`The smallest gold trade is one ounce. Your stop is ${d} dollars away and you accept 1% per trade. How many dollars does the account need?`,d*100,'dollars',`${d} ÷ 0.01 = ${usd(d*100)}. With less than that, even the smallest trade breaks the 1% limit.`);},
 ask:[K('A broker accepts accounts from 10 dollars. What does that tell you?','How little the broker will accept','A sensible starting amount','The most you can lose','It is a business decision by the broker. Whether the amount suits you, or fits the trade, is a separate question.'),
 ()=>{const eq=pick([200,250,400,500]),d=pick([5,8,10]);return Q(`An account holds ${eq} dollars. The smallest trade would lose ${d} dollars at the stop. How much of the account is that?`,pc(d/eq*100),[pc(d/eq*10),pc(d)],`${d} ÷ ${eq} = ${pc(d/eq*100)}.`);},
 K('Which money could be used for trading?','Savings you could lose in full','Next month’s rent, if you put it back in time','A small loan, if the interest rate is low','Rent and loans have to be paid whatever the market does. Only money you can lose qualifies, and it is fine if that is zero.')]},
'leverage-and-margin':{
 act:()=>{const oz=pick([2,3,5,8]),p=4000,eq=pick([1000,2000,4000]);return N(`You hold ${oz} ounces of gold at an example price of 4,000 dollars. Your equity is ${num(eq)} dollars. What is your effective leverage?`,oz*p/eq,'to 1',`${oz} × 4,000 = ${usd(oz*p)}. Divided by ${num(eq)}, that is ${num(oz*p/eq)}:1.`);},
 ask:[()=>{const l=pick([5,8,12,15,20]);return Q(`Your effective leverage is ${l}:1. Price moves 1% against you. What happens to the account, before costs?`,`It falls about ${l}%`,['It falls about 1%',`It falls about ${num(l/10)}%`],`The move is multiplied by your effective leverage: 1% × ${l} = ${l}%.`);},
 K('Two traders hold the same position. One paid less margin. Price falls 1%. Who loses more, before costs?','Both lose the same','The one who paid less margin','The one who paid more margin','The loss comes from the size of the position. Margin is only the deposit held against it.'),
 K('Your broker will close positions if equity gets too low. Why is that not an exit plan?','It acts when most of the money is gone','It acts too early, on ordinary price moves','It only acts on winning trades','A close-out comes when your equity is nearly used up. Your own stop should act long before that.')]},
'where-a-stop-loss-belongs':{
 act:()=>{const oz=pick([1,2,3]),e=4000,s=e-pick([8,10,12]),f=s-pick([2,3,4]);return N(`You buy ${oz} ounce${oz>1?'s':''} of gold at 4,000 with a stop at ${num(s)}. Fast news fills the stop at ${num(f)}. What is the real loss in dollars, before other costs?`,(e-f)*oz,'dollars',`4,000 − ${num(f)} = ${e-f} dollars per ounce, × ${oz} = ${usd((e-f)*oz)}. You had planned ${usd((e-s)*oz)}. The gap is slippage.`);},
 ask:[K('You buy because price keeps bouncing from support. Where does the stop belong?','A little below the support area','20 dollars below entry, to match your budget','Just under entry','The stop marks where the idea is wrong. The budget then decides the size, not the place.'),
 K('A normal stop is triggered in a fast market. What price do you get?','The next available price, even if it is worse','The exact price you typed','The best price of the day','A normal stop becomes a market order, and the next price can be worse. The difference is slippage. Only a guaranteed stop fixes the price, usually for a charge.'),
 K('A trade is losing and you move the stop further away to give it room. What changed?','You now risk more for the same reason','The trade is safer because it has more room','Nothing, because the stop was never reached','You accepted a bigger loss without any new evidence.')]},
'position-sizing-from-a-loss-budget':{
 act:()=>{const x=sizing();return N(`Equity ${num(x.eq)} dollars, 1% budget, gold stop ${x.stop} dollars away, 100 ounce contract, steps of 0.01 lot. What size do you use?`,x.s,'lot',`Budget ${usd(x.b)}. One lot would lose ${x.stop} × 100 = ${usd(x.one)}. ${num(x.b)} ÷ ${num(x.one)} = ${num(x.b/x.one,4)}, rounded down to ${lot(x.s)}.`,.0005);},
 ask:[()=>{const x=sizing(),up=x.s+.01;return Q(`The calculation gives ${num(x.b/x.one,4)} lot. The broker allows steps of 0.01. What do you enter?`,lot(x.s),[lot(up),lot(up+.01)],`Round down to ${lot(x.s)}. Rounding up would go over the loss you accepted.`);},
 K('The stop has to be twice as far away. Your loss budget stays the same. What happens to the size?','It is cut in half','It stays the same','It is doubled','Each lot now loses twice as much at the stop, so you can hold half as many.'),
 K('The answer comes out below the smallest size the broker allows. What do you do?','Skip this trade','Round up to the smallest size','Move the stop closer until it fits','Rounding up breaks your limit. Moving the stop closer puts it in the wrong place.')]},
'risk-and-reward':{
 act:()=>{const [r,w]=pick([[10,30],[10,40],[20,30],[15,35],[10,15],[20,60]]);return N(`A trade risks ${r} dollars to make ${w}. What win rate, in percent, would you need just to break even before costs?`,r/(r+w)*100,'%',`${r} ÷ (${r} + ${w}) = ${pc(r/(r+w)*100)}. Costs push it higher.`,.1);},
 ask:[()=>{const e=4000,r=pick([8,10,12]),k=pick([2,3]);return Q(`Buy gold at 4,000, stop at ${num(e-r)}, target at ${num(e+r*k)}. What is risk to reward?`,`1:${k}`,[`${k}:1`,`1:${k+1}`],`Risk ${r}, reward ${r*k}. That is 1:${k}.`);},
 K('A trade needs a 33% win rate to break even. What does that say about this trade?','How often trades like this need to win','That it has a 33% chance','That one of the next three wins','Break-even is arithmetic. Your actual win rate only comes from recorded trades.'),
 K('You move the target further away only to make the ratio look better. What usually happens?','Price reaches it less often','The trade improves at no cost','The risk gets smaller','The market has not changed. A further target is simply harder to reach.')]},
'drawdown-and-recovery':{
 act:()=>{const l=pick([15,20,30,40,60]);return N(`An account falls ${l}%. What gain, in percent, brings it back to where it was? Round to one decimal.`,l/(100-l)*100,'%',`${l} ÷ ${100-l} = ${pc(l/(100-l)*100)}.`,.1);},
 ask:[()=>{const l=pick([20,50,75]),g=l/(100-l)*100;return Q(`After losing ${l}%, which gain gets you back to even?`,pc(g),[pc(l),pc(100-l===l?75:100-l)],`You are rebuilding from ${100-l}% of the money: ${l} ÷ ${100-l} = ${pc(g)}.`);},
 ()=>{const l=pick([100,150,250]);return Q(`You lose ${l} dollars trading and then deposit ${l} dollars. What is your trading result?`,`A loss of ${l} dollars`,['Zero, as the balance is the same',`A gain of ${l} dollars`],'A deposit is not a profit. Record it separately, or it hides the loss.');},
 K('When should you choose the drawdown at which you stop and review?','Before you start trading at all','During the losing streak','After you have recovered','In the middle of a losing streak you will find a reason to continue. Decide before it starts.')]},
'loss-aversion-and-revenge-trading':{
 act:()=>{const b=pick([5,10,15,25]),n=pick([4,5]);return N(`A trader risks ${b} dollars and doubles after every loss. How much is lost in total after ${n} losses in a row?`,b*(2**n-1),'dollars',`${Array.from({length:n},(_,i)=>b*2**i).join(' + ')} = ${usd(b*(2**n-1))}. Keeping the size the same would have lost ${usd(b*n)}.`);},
 ask:[K('Two minutes after a loss you enter again at double size, with no new reason. The trade wins. What was it?','A revenge trade','A good trade, since it won','Confidence in your own analysis','The process was broken before the result was known. A win does not repair it.'),
 K('Which pause rule is easiest to follow on a bad day?','After two losses today, I close the platform','Stay calm and think clearly','Stop when it feels right','It names the trigger and the action, so there is nothing left to decide while you are upset.'),
 K('What is a realistic aim after a loss?','Feel it, and keep to the plan','Feel nothing at all','Win it back before the day is over','The feeling will come. The plan decides what you do with it.')]},
'patience-and-uncertainty':{
 act:()=>{const t=pick([2,3,4]),c=pick([2,3]),d=20;return N(`You take ${t} unplanned trades a day. Each costs ${c} dollars in spread and commission. How many dollars is that over ${d} trading days?`,t*c*d,'dollars',`${t} × ${c} × ${d} = ${usd(t*c*d)}, even if every one of those trades came out level.`);},
 ask:[K('You followed every rule and the trade lost. What does this one trade tell you?','Very little','That the plan does not work','That the next one is due to win','One result is mostly luck. Look at many trades that followed the plan before changing it.'),
 K('Which result can do the most harm to your habits?','Breaking the plan and winning','Following the plan and losing','Breaking the plan and losing','A lucky win rewards the wrong behaviour, so you are likely to repeat it.'),
 K('Price ran without you because it did not meet your rule. What do you write down?','The rule that kept you out','The money you missed','A reminder to be quicker next time','You are training the rule. The missed amount was never yours.')]},
'checking-a-broker':{
 act:K('A site shows registration number 123456. In the regulator’s register that number belongs to a firm with a different web address. What do you do?','Stop here','Continue, because the number is real','Ask the site’s chat to confirm it','A real number proves nothing about this website. It may have been copied. The address and phone number have to match the register too.'),
 ask:[K('How should you reach the regulator’s register?','Type its address into the browser yourself','Click the link in the broker’s email','Use the badge on the broker’s site','A copied site can link to a copied register.'),
 K('You are asked to pay a “release fee” before your withdrawal. What is the safest reading?','It is a sign of a scam','It is a normal cost','It proves the money is really there','Asking for more money to release your own money is a common pattern in fraud. Pay nothing more. Contact the regulator and your bank.'),
 K('The broker is properly authorised. What does that mean for your trades?','They can still lose everything','Any losses are covered by the regulator','The regulator has approved your strategy','Authorisation is about the firm. It does not reduce market risk.')]}
};
/* Level check: ten skills. Number questions are generated. Each of the other five skills has five versions,
   drawn at random and not repeated until all five were used, so all three checks measure the same things. */
const C=[
 {slug:'how-much-money-to-start',make:()=>{const eq=pick([200,300,400,800,1000,1200]),d=pick([4,6,7,9,11]),p=d/eq*100;if(Math.abs(p-1)<.05)return C[0].make();const say=v=>`${num(v,2)}%, ${v<1?'within the limit':'too much'}`;return Q(`Your smallest possible trade loses ${d} dollars at the stop. The account is ${num(eq)} dollars and your limit is 1%. How much does the trade risk, and does it fit?`,say(p),pick([[10,.1],[10,2],[.1,.5]]).map(k=>say(p*k)),`${d} ÷ ${num(eq)} = ${num(p,2)}%, which is ${p<1?'under':'over'} 1%.`);}},
 {slug:'leverage-and-margin',make:()=>{const e=pick([1000,2000,2500]),m=pick([4,6,10,12]);return Q(`Equity is ${num(e)} dollars and the position is worth ${num(e*m)} dollars. Price moves 2% against you. About how much of the account is lost, before costs?`,pc(2*m),['2%',pc(m)],`Leverage is ${m}:1, so 2% × ${m} = ${2*m}%.`);}},
 {slug:'where-a-stop-loss-belongs',set:[
  K('You buy above an area where price has bounced three times. Where does the stop go?','Below that area','At half of your loss budget','At the last round number under entry','If the area breaks, the idea is wrong.'),
  K('You sell because price keeps failing under a ceiling. Where does the stop go?','A little above that ceiling','Close to entry','Exactly 20 dollars away','If price gets through the ceiling, the idea is wrong.'),
  K('You want a bigger size, so you pull the stop closer. What is the problem?','It no longer marks where you are wrong','The broker will reject a close stop','None, since closer is safer','Normal movement can now take you out of an idea that is still valid.'),
  K('The right place for the stop is too far for your usual size. What do you change?','The size','The stop','The budget','The stop stays where the idea fails. A smaller size pays for the distance.'),
  K('You cannot say at which price your idea would be wrong. What do you do?','Stay out','Use a stop 10 dollars away','Enter with half the usual size','Without that price there is no trade idea, so there is nothing to size.')]},
 {slug:'position-sizing-from-a-loss-budget',make:()=>{const x=sizing();return Q(`Equity ${num(x.eq)} dollars, 1% budget, gold stop ${x.stop} dollars away, 100 ounce contract. What is the largest size that stays within the budget?`,lot(x.s),[lot(x.s+.01),lot(x.s*10)],`${num(x.b)} ÷ ${num(x.one)} = ${num(x.b/x.one,4)}. Round down to ${lot(x.s)}.`);}},
 {slug:'risk-and-reward',make:()=>{const [r,w,a,x,y]=pick([[10,10,'50%','33%','100%'],[10,30,'25%','33%','75%'],[10,40,'20%','25%','40%'],[20,5,'80%','20%','50%'],[30,20,'60%','40%','50%'],[15,45,'25%','15%','45%']]);return Q(`You risk ${r} dollars to make ${w}. What win rate breaks even before costs?`,a,[x,y],`${r} ÷ ${r+w} = ${a}.`);}},
 {slug:'drawdown-and-recovery',make:()=>{const [l,g,x]=pick([[20,'25%','40%'],[50,'100%','75%'],[60,'150%','120%'],[80,'400%','180%'],[75,'300%','150%']]);return Q(`An account is down ${l}%. What gain is needed to recover?`,g,[l+'%',x],`${l} ÷ ${100-l} = ${g}.`);}},
 {slug:'loss-aversion-and-revenge-trading',set:[
  K('Which of these is a revenge trade?','Doubling right after a loss, with no new reason','A planned trade that is stopped out at its limit','Skipping a setup because the last trade lost','Bigger, quicker and without a new reason: those are the signs.'),
  K('You lost 40 dollars. Which thought is the warning sign?','“I need that 40 back today”','“The stop did its job”','“I will check whether I followed my rules”','The trade would be about the lost money, not about the chart.'),
  K('After a loss you want to enter at once. What shows it could be a planned trade?','A rule you wrote earlier allows it','You feel certain','The size could recover the loss','Certainty and the wish to recover are part of the problem. The written rule is not.'),
  K('You doubled after a loss and it won. How do you record it?','As a broken rule','As a good trade','As a new method worth testing','The next streak may last longer than your account.'),
  K('Your rule says stop after two losses. You have two. A perfect setup appears. What do you do?','Leave it','Take it at half size','Take it, since perfect setups are rare','The rule exists for exactly this moment. After two losses, setups look better than they are.')]},
 {slug:'patience-and-uncertainty',set:[
  K('No trade met your rules today. How did the day go?','Well, because the plan was followed','Badly, as nothing was earned','It depends on where price went','Staying out is what the plan asked for.'),
  K('A trade broke two of your rules and won. How do you mark it?','A mistake','A good trade','A sign that the rules are too strict','Judge the decision by the plan, not by one result.'),
  K('You followed the plan and lost three times. What comes next?','Keep recording, and check the rules were followed','Change the rules tonight','Double the size on the fourth trade','Check that the rules were followed. Three trades are too few to judge the plan.'),
  K('A friend made 200 dollars on a trade your rules told you to skip. What did your rules do?','They did their job','They failed','They showed they need loosening','One result says little about a rule. It kept you out of a trade you had no plan for.'),
  K('Two traders lost 20 dollars. One followed a plan and one guessed. Who has the bigger problem?','The one who guessed','The planner','Neither, because the loss is the same','The planned loss is part of a process that can be reviewed. The guess teaches nothing.')]},
 {slug:'checking-a-broker',set:[
  K('Which of these can you trust most when checking a broker?','The regulator’s own register','The licence badge on its site','The reviews on its site','Everything on the broker’s site was put there by the broker.'),
  K('A famous brand runs five companies. Which one matters to you?','The one named in your client agreement','The one that has existed longest','The one with the strongest licence','Your protection depends on the company that holds your account.'),
  K('A stranger offers a broker with “guaranteed 5% a week”. What do you do?','Walk away','Try it with a small amount','Ask to see proof of past profits','A guaranteed return is a warning sign on its own. Screenshots of profits are easy to fake.'),
  K('The name and number match the register, but the phone number does not. What does that suggest?','It may be a copy of the real firm','The register is out of date','Nothing, as the number matches','Copying a real firm’s details is a known trick. Call the number shown in the register instead.'),
  K('You are told to send the deposit to a person’s own bank account. What do you do?','Refuse','Send a small test amount first','Ask for a receipt before sending','A firm takes deposits in its own name. A personal account is a reason to stop.')]},
 {slug:'position-sizing-from-a-loss-budget',set:[
  K('You have a trade idea. What do you decide next?','Where the stop goes','How many lots to buy','How much you want to make','Idea, stop, budget, size. The stop comes from the idea.'),
  K('You know the stop distance and your loss budget. What comes out of those two?','The size','The target','The direction','Budget divided by the loss on one lot gives the size.'),
  K('Which of these do you decide last?','The size','The stop','The idea','Size depends on all the others.'),
  K('You chose 0.10 lot before looking at the chart. What went wrong?','The size came before the stop','The size was not 0.01 lot','The chart does not matter','Without a stop distance you cannot know what 0.10 lot would lose.'),
  K('Two trades have the same budget. Trade B has a wider stop. What should differ?','B has the smaller size','B has the larger size','B has the larger budget','Same money at risk, more distance, so fewer lots.')]}
];
const STAGES=['before','after','later'];
/* Draw one version of each skill. "form" records which versions were used, so scores can be compared fairly. */
function draw(){
 let form='';const qs=[];
 change(s=>{if(!s.seen||typeof s.seen!=='object')s.seen={};C.forEach((c,i)=>{let q;if(c.set){let u=Array.isArray(s.seen[i])?s.seen[i]:[];if(u.length>=c.set.length)u=u.slice(-1);const n=pick(c.set.map((_,k)=>k).filter(k=>!u.includes(k)));s.seen[i]=[...u,n];form+=n+1;q=c.set[n]();}else q=c.make();qs.push({slug:c.slug,...q});});});
 return {qs,form};
}

/* ---------- drawing ---------- */
function choices(node,q,i,done){
 const f=el('fieldset','zth-q');f.append(el('legend','',(i===null?'':(i+1)+'. ')+q.q));
 const bs=q.options.map(o=>{const b=el('button','zth-opt',o);b.type='button';f.append(b);
  b.addEventListener('click',()=>{const ok=o===q.right;bs.forEach(x=>{x.disabled=true;if(x.textContent===q.right){x.classList.add('right');x.append(' ✓');}});if(!ok){b.classList.add('wrong');b.append(' ✗');}
   const w=el('p','zth-why');w.setAttribute('role','status');w.append(el('strong','',ok?'Correct. ':'Not this one. '),q.why);f.append(w);studied();done&&done(ok);});return b;});
 node.append(f);
}
function numeric(node,q,used,again){
 node.append(el('label','zth-ask',q.q));const id='zth-n',row=el('form','zth-row'),i=el('input');node.firstChild.htmlFor=id;
 i.id=id;i.type='text';i.inputMode='decimal';i.autocomplete='off';const b=el('button','button','Check');b.type='submit';row.append(i,el('span','',q.unit),b);
 const w=el('p','zth-why');w.setAttribute('role','status');w.hidden=true;node.append(row,w);
 const more=el('button','button secondary','Try new numbers');more.type='button';more.hidden=true;more.addEventListener('click',again);node.append(more);
 row.addEventListener('submit',e=>{e.preventDefault();const raw=i.value.trim().replace(/[\s%$]/g,'');let t=raw.replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');if(q.unit==='o’clock')t=t.replace(/[:.h]00$/,'');const v=Number(t);
  w.hidden=false;w.replaceChildren();if(!raw||!Number.isFinite(v)){w.textContent='Type a number first.';return;}
  const ok=Math.abs(v-q.answer)<=q.tol;w.append(el('strong','',ok?'Correct. ':'Not quite. '),q.why);more.hidden=false;used();studied();});
}
function doBox(node,slug){node.replaceChildren();const q=T[slug].act();q.options?choices(node,q,null,()=>begin(slug)):numeric(node,q,()=>begin(slug),()=>{doBox(node,slug);node.querySelector('input').focus();});}

const isDone=x=>!!state().done[x];
const INVITE={'reading-a-currency-pair':{t:'Now read a gold price in a real post',p:'XAU/USD is gold priced in dollars. On the free Gold Empire channel you can practise reading it: which side is getting stronger, and where the idea would be wrong. Some words will be new, and that is fine. You do not need to trade.',b:'Read along on Telegram'}};
function invite(v){const c=el('aside','ge-invite');c.setAttribute('aria-label','Free Telegram channel');c.append(el('p','ge-invite-title',v.t),el('p','',v.p));const a=el('a','ge-invite-btn',v.b);a.href='https://t.me/+x4IW75M1-j8wNjY1';a.target='_blank';a.rel='noopener';a.dataset.geInvite='lesson';c.append(a,el('p','ge-invite-note','Free to join. We also offer a paid membership, and we earn commission from a partner broker when people open an account through us and trade. Gold trading carries a high risk of loss.'));return c;}
function lessonCheck(node,slug){
 node.replaceChildren();const no=noOf(slug),lv=levelOf(slug),qs=shuffle(T[slug].ask).map(f=>f());let n=0,right=0;
 if(isDone(slug))node.append(el('p','meta','You have already finished this lesson. Answering again is good practice and does not remove your XP.'));
 const out=el('div');
 qs.forEach((q,i)=>choices(node,q,i,ok=>{begin(slug);n++;if(ok)right++;if(n===3)finish();}));node.append(out);
 function finish(){
  let tries=0;change(s=>{tries=s.tries[slug]=(Number(s.tries[slug])||0)+1;});const ok=right>=PASS_LESSON,was=isDone(slug);
  send('zth_lesson_check',{lesson:slug,lesson_no:no,level:lv,score:right,attempt:tries,passed:ok?1:0});
  let saved=true;if(ok&&!was){const p=read(PK);p[slug]=true;saved=write(PK,p)&&change(s=>{s.done[slug]=today();});send('zth_lesson_complete',{lesson:slug,lesson_no:no,level:lv,attempt:tries});}
  out.append(el('p','zth-result',right+' of 3 correct. '+(ok?(was?'Lesson already complete.':'Lesson complete, +10 XP.'):'You need 2 of 3. Read the explanations, then try again.')));
  if(!saved)out.append(el('p','meta','Your browser blocked saving, so this progress will be gone when you close the page.'));
  const row=el('div','zth-row');
  if(ok){const i=OPEN.indexOf(slug),end=i===OPEN.length-1,a=el('a','button',end?'Take the Level 1 check':i===LEVEL0.length-1?'Start Level 1':'Next lesson');a.href=end?CHECK:'/learn/forex/'+OPEN[i+1]+'/';row.append(a);if(i===LEVEL0.length-1&&!state().checks.before&&!LEVEL1.some(x=>state().started[x])){const f=el('a','button secondary','See what you know first');f.href=CHECK;row.append(f);}}
  const r=el('button','button secondary','Try again');r.type='button';r.addEventListener('click',()=>{lessonCheck(node,slug);node.querySelector('button').focus();});row.append(r);out.append(row);if(ok&&INVITE[slug])out.append(invite(INVITE[slug]));
 }
}
function begin(slug){startLevel(levelOf(slug));if(state().started[slug])return;change(s=>{s.started[slug]=today();});send('zth_lesson_start',{lesson:slug,lesson_no:noOf(slug),level:levelOf(slug),entry:entry()});}

/* ---------- level check page ---------- */
const passed=()=>{const c=state().checks.after;return !!(c&&c.passed);};
const laterDue=()=>{const c=state().checks.after;return c&&c.passed?7-dayGap(c.passed,today()):null;};
const left=()=>LEVEL1.filter(s=>!isDone(s));
const NAMES={};
function levelPage(node){
 node.replaceChildren();const s=state(),c=s.checks,missing=left(),due=laterDue(),fresh=!LEVEL1.some(x=>s.started[x])&&missing.length===LEVEL1.length;
 const card=(title,text,stage,label,on)=>{const b=el('section','zth-box');b.append(el('h2','',title),el('p','',text));if(on){const k=el('button','button',label);k.type='button';k.addEventListener('click',()=>run(node,stage));b.append(k);}node.append(b);};
 card('1. Before you start',c.before?`Done. You scored ${c.before.score} of 10.`:!fresh?'This one is for people who have not started Level 1. You have, so go on with the lessons.':'Ten questions to see where you are now. A low score is normal and costs you nothing. Choose “I do not know” instead of guessing.','before','Start the first check',!c.before&&fresh);
 card('2. After the nine lessons',c.after&&c.after.passed?`Passed with ${c.after.best} of 10.`+(c.before?` Your first check was ${c.before.score} of 10.`:''):missing.length?`Opens when you finish the lessons. ${missing.length} of 9 to go.`:`Ten questions on the same ten skills, with different versions. You need ${PASS_LEVEL} of 10.`+(c.after?` Best so far: ${c.after.best}.`:''),'after',c.after?'Try again':'Start the Level 1 check',!missing.length&&!passed());
 card('3. Seven days later',c.later?`Done. You scored ${c.later.score} of 10 after a week.`:due===null?'Opens a week after you pass. It shows what you still remember.':due>0?`Opens in ${due} day${due===1?'':'s'}.`:'Ready now. Do not reread the lessons first.','later','Start the memory check',!c.later&&due!==null&&due<=0);
 const a=el('a','',missing.length?'Go to the next Level 1 lesson':'Back to the course');a.href=missing.length?'/learn/forex/'+missing[0]+'/':COURSE;const p=el('p');p.append(a);node.append(p);
}
function run(node,stage){
 node.replaceChildren();const {qs,form:code}=draw(),ans=Array(10).fill(null),form=el('div','zth-box');
 qs.forEach((q,i)=>{const f=el('fieldset','zth-q');f.append(el('legend','',(i+1)+'. '+q.q));const bs=[...q.options,'I do not know'].map(o=>{const b=el('button','zth-opt',o);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{ans[i]=o;bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});f.append(b);return b;});form.append(f);});
 const go=el('button','button','See my score');go.type='button';const msg=el('p','meta');msg.setAttribute('role','status');form.append(go,msg);node.append(form);node.scrollIntoView();
 if(stage==='before')startLevel(1);
 go.addEventListener('click',()=>{
  const open=ans.map((a,i)=>a===null?i+1:0).filter(Boolean);if(open.length){msg.textContent='Still to answer: question '+open.join(', ')+'.';return;}
  const score=qs.filter((q,i)=>ans[i]===q.right).length,before=state().checks.before;let attempt=1,first=false;
  change(s=>{const c=s.checks;if(stage==='after'){const o=c.after||{tries:0,best:0};attempt=o.tries+1;o.tries=attempt;o.best=Math.max(o.best,score);if(score>=PASS_LEVEL&&!o.passed){o.passed=today();first=true;}c.after=o;}else c[stage]={score,date:today()};});
  studied();const d={level:1,stage,score,attempt,form:code,read_before:state().old?1:0};if(stage!=='before'&&before)d.before_score=before.score;send('zth_level_check',d);if(first)send('zth_level_pass',{level:1,attempt});
  node.replaceChildren();const b=el('section','zth-box');b.append(el('p','zth-result',`${score} of 10`));
  b.append(el('p','',stage==='before'?'This is your starting point. The lessons below are where to look first. The answers come later, so they do not spoil the next check.':stage==='later'?'This is what stayed with you after a week.'+(score<PASS_LEVEL?' Read the lessons below once more.':''):score>=PASS_LEVEL?'Level 1 passed. You can work out a size, place a stop and say what you stand to lose. That is a skill, not a promise of profit.':`You need ${PASS_LEVEL}. Go back to the lessons below, then try again. You will get different versions, and the answers appear once you pass.`));
  if(stage!=='before'&&before)b.append(el('p','',`Your first check was ${before.score} of 10.`));
  const wrong=[...new Set(qs.filter((q,i)=>ans[i]!==q.right).map(q=>q.slug))];
  if(wrong.length){const u=el('ul');wrong.forEach(x=>{const l=el('li'),a=el('a','',NAMES[x]||x);a.href='/learn/forex/'+x+'/';l.append(a);u.append(l);});b.append(u);}
  if(stage==='later'||score>=PASS_LEVEL&&stage==='after'){qs.forEach((q,i)=>{const w=el('p','zth-why');w.append(el('strong','',`${i+1}. ${ans[i]===q.right?'Correct':'Answer: '+q.right}. `),q.why);b.append(w);});}
  const k=el('button','button','Continue');k.type='button';k.addEventListener('click',()=>{levelPage(node);node.scrollIntoView();});b.append(k);node.append(b);node.scrollIntoView();
 });
}

/* ---------- course page: review on day 1, 3 and 7 ---------- */
function review(node){
 const s=state(),known=OPEN.filter(isDone);if(!s.first||!known.length)return;
 const gap=dayGap(s.first,today()),slot=[7,3,1].find(d=>gap>=d);
 node.hidden=false;node.replaceChildren(el('h2','','Quick review'));
 if(slot&&!s.reviews.includes(slot)){
  node.append(el('p','','Three questions from lessons you have finished. It takes about two minutes.'));const b=el('button','button','Start the review');b.type='button';node.append(b);
  b.addEventListener('click',()=>{b.remove();let n=0,right=0;const pool=shuffle(known.flatMap(x=>T[x].ask)).slice(0,3);
   pool.forEach((f,i)=>choices(node,f(),i,ok=>{n++;if(ok)right++;if(n===3){change(x=>{x.reviews=[...new Set([...x.reviews,...[1,3,7].filter(d=>d<=slot)])];});send('zth_review',{slot,score:right});node.append(el('p','zth-result',right+' of 3 correct. Review done.'));}}));});
 }else{const next=[1,3,7].find(d=>d>gap&&!s.reviews.includes(d));node.append(el('p','',next?`Your next review opens in ${next-gap} day${next-gap===1?'':'s'}. Short reviews spread over several days help you remember more than one long session.`:'All reviews are done.'));}
 if(gap<7){const a=el('button','button secondary','Add reminders to my calendar');a.type='button';a.addEventListener('click',()=>{calendar(s.first,gap);send('zth_reminder',{});});node.append(a);}
}
function calendar(first,gap){
 const [y,m,d]=first.split('-').map(Number),ev=[1,3,7].filter(n=>n>gap).map(n=>{const t=new Date(y,m-1,d+n),q=t.getFullYear()+pad(t.getMonth()+1)+pad(t.getDate());return ['BEGIN:VEVENT','UID:zth-'+q+'@goldempirefx.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+q+'T190000','DTEND:'+q+'T191000','SUMMARY:Zero to Hero: 3 review questions','DESCRIPTION:https://goldempirefx.com'+COURSE,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Zero to Hero review','TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n');});
 const u=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gold Empire//Zero to Hero//EN',...ev,'END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'})),a=el('a');a.href=u;a.download='zero-to-hero-reviews.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}

/* These lessons need answered questions, so an older "mark as read" tick is shown as read, not as completed. */
document.querySelectorAll('[data-lesson-status]').forEach(n=>{const s=n.dataset.lessonStatus;if(OPEN.includes(s)&&!isDone(s)&&read(PK)[s]===true)n.textContent='Read · questions open';});
document.querySelectorAll('[data-zth-note]').forEach(n=>{const k=n.dataset.zthNote,m=n.parentElement.querySelector('[data-zth-note-status]');n.value=String(state().notes[k]||'');n.addEventListener('change',()=>{const ok=change(s=>{s.notes[k]=n.value.slice(0,600);});m.textContent=ok?'Saved in this browser only. We never receive this text.':'Your browser blocked saving. Copy it onto paper.';});});
/* ---------- start ---------- */
window.Zth={passed,_test:{T,C,LEVEL1,OPEN}};
document.querySelectorAll('[data-zth-name]').forEach(n=>{NAMES[n.dataset.zthName]=n.textContent;});
const lesson=document.querySelector('[data-zth-lesson]');
if(lesson){const slug=lesson.dataset.zthLesson;if(T[slug]){
 const d=document.querySelector('[data-zth-do]'),c=document.querySelector('[data-zth-check]');doBox(d,slug);lessonCheck(c,slug);
 /* The lesson starts when the worked example is reached, or when a question is answered. */
 const w=document.querySelector('.worked');if(w&&'IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();begin(slug);}},{threshold:.4});o.observe(w);}
}}
const page=document.querySelector('[data-zth-level-page]');if(page)levelPage(page);
const rev=document.querySelector('[data-zth-review]');if(rev)review(rev);
})();
