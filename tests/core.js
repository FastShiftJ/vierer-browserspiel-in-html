const fs=require('fs'),h=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');
const src=h.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const core=new Function(src+';return makeCore()')();module.exports={core,make:new Function(src+';return makeCore()')};
const S=(ch,t=1)=>({b:Array(42).fill(0),turn:t,left:0,pow:ch?[7,7]:[0,0],over:null});module.exports.S=S;
if(require.main===module){
 const assert=require('assert');
 // Search vs. rules: brute-force reference (no TT, no pruning) must agree on forced results
 function brute(s,d){ // 1 win for mover, -1 loss, 0 unknown within d
  let best=-1;for(const m of core.legal(s)){const n=core.apply(s,m);let v;
   if(n.over)v=n.over.w===s.turn?1:n.over.w?-1:0;else if(d<=1)v=0;else v=n.turn===s.turn?brute(n,d-1):-brute(n,d-1);
   if(v>best)best=v;if(best===1)break}return best}
 let cnt={};
 for(const ch of [0,1])for(let g=0;g<(ch?150:400);g++){let s=S(ch),k=4+Math.random()*(ch?14:28)|0;
  while(k--&&!s.over){const l=core.legal(s).filter(m=>m<7||Math.random()<.15);s=core.apply(s,l[Math.random()*l.length|0]||l[0]||core.legal(s)[0])}
  if(s.over)continue;const D=ch?3:4,b=brute(s,D),r=core.search(s,1e6,D+(ch?1:0),0);
  if(b===1)assert(r.v>29000,'missed win '+JSON.stringify(s)+JSON.stringify(r));
  if(b===-1)assert(r.v<-29000,'missed loss '+JSON.stringify(s)+JSON.stringify(r));
  // proven win must be real: play line
  if(r.v>29000){let x=s,p=s.turn,t=0;while(!x.over&&t++<20){const q=core.search(x,1e6,8,0);x=core.apply(x,x.turn===p?q.m:q.m)}assert(x.over&&x.over.w===p,'false win')}
  cnt[ch+'/'+b]=(cnt[ch+'/'+b]||0)+1}
 console.log('Suche gegen Vollsuche ok',cnt);
 let s=S(0);let r=core.search(s,1200,60,0);console.log('klassisch leer',r);
 r=core.search(S(1),1200,60,0);console.log('chaos leer',r);
 const match=(a,b,n,ch)=>{let w=[0,0,0];for(let i=0;i<n;i++){let s=S(ch,i%2+1);while(!s.over){const l=s.turn===1?a:b;s=core.apply(s,core.think(s,l,l==='schwer'?120:0).m)}w[s.over.w]++}console.log(ch?'chaos':'klassisch',a,'vs',b,'Siege',w[1],w[2],'remis',w[0])};
 for(const ch of [0,1]){match('schwer','mittel',20,ch);match('mittel','leicht',30,ch);match('schwer','leicht',14,ch)}
}
