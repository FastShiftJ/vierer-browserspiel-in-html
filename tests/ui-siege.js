const {chromium}=require('playwright'),assert=require('assert'),U=require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;
(async()=>{
const {core,S}=require('./core.js');let p;setTimeout(()=>{console.error('ZEITLIMIT');process.exit(2)},55000).unref();
const b=await chromium.launch();const errs=[];
const open=async(o={},st)=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&errs.push(m.text()));
 await p.goto(U);return p};
const msg=p=>p.textContent('#msg');
const keys=async(p,s)=>{for(const k of s){await p.keyboard.press(k);await p.waitForTimeout(45)}};
const starter=async(p,w)=>{for(let i=0;i<4;i++){if((await msg(p)).startsWith(w+' ist'))return;await keys(p,'1n')}throw Error('Anstoss '+w)};
const pick=(p,id)=>p.check('#'+id,{force:true});
p=await open({reducedMotion:'reduce'});await pick(p,'opp-zweit');
const cases={'waagerecht':['1122334','Ring gewinnt waagerecht!'],'senkrecht':['1212121','Ring gewinnt senkrecht!'],
 'diagonal /':['12233434464','Ring gewinnt diagonal!'],'diagonal \\':['76655454424','Ring gewinnt diagonal!'],'Kreuz waagerecht':['71122334'.slice(0,8),null]};
let won=0;
for(const [n,[s,e]] of Object.entries(cases)){
 if(!e)continue;
 // Anstoss wechselt; Runde so lange neu bis Ring beginnt
 await starter(p,'Ring');
 await keys(p,s);await p.waitForTimeout(60);const m=await msg(p);console.log(n,'→',m,'| leuchtend:',await p.locator('.halo').count());assert.equal(m,e);assert.equal(await p.locator('.halo').count(),4);won++;
 assert.equal(await p.textContent('#w1'),String(won));
 await keys(p,'1');assert.equal(await msg(p),e);await p.click('#next');await p.waitForTimeout(30)}
// Kreuz beginnt nun ggf.
await starter(p,'Kreuz');
await keys(p,'1212121');assert.equal(await msg(p),'Kreuz gewinnt senkrecht!');assert.equal(await p.textContent('#w2'),'1');
await p.click('#next');
// Unentschieden: Zugfolge per Zufall auf dem Regelkern suchen
const seqFor=t=>{for(;;){let s=S(0,t),q='';while(!s.over){const l=core.legal(s).filter(m=>!(core.apply(s,m).over||{}).w);if(!l.length)break;const m=l[Math.random()*l.length|0];q+=m+1;s=core.apply(s,m)}if(s.over&&s.over.why==='full')return q}};
const t0=/^Ring/.test(await msg(p))?1:2,q=seqFor(t0);await keys(p,q);await p.waitForTimeout(50);console.log('Unentschieden',q,'→',await msg(p),'|',await p.textContent('#drw'));assert.match(await msg(p),/^Unentschieden/);assert.match(await p.textContent('#drw'),/Remis 1$/);
// Alle 69 Reihen im Kern
let ok=0;for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const R=r+3*dr,C=c+3*dc;if(R>5||C<0||C>6)continue;const B=Array(42).fill(0);for(let k=0;k<4;k++)B[(r+k*dr)*7+c+k*dc]=2;assert.equal(core.lines(B,2).length,1);assert.equal(core.lines(B,1).length,0);ok++}console.log('Reihen erkannt',ok);
console.log('Fehler:',errs);assert.equal(errs.length,0);await b.close();
})().catch(e=>{console.error('FEHLGESCHLAGEN',e);process.exit(1)});
