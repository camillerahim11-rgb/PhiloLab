const museNorm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ');
const museStop=new Set('explique moi donne fais une des les le la de du un en et est ce que qui quoi comment pourquoi pour sur avec dans selon fiche quiz cours notion difference entre peux tu je veux'.split(' '));
function museAnswer(question,mode,previous){
const words=s=>museNorm(s).split(/\s+/).filter(w=>w.length>2&&!museStop.has(w));
let tokens=words(question);if(!tokens.length&&previous)tokens=words(previous);
const score=s=>tokens.reduce((n,w)=>n+(words(s).includes(w)?1:0),0);
const ranked=chapters.map(c=>({c,s:score(c.title)*5+Math.max(0,...c.items.map(x=>score(x[0])*4+score(x[1])))+Math.max(0,...c.authors.map(x=>score(x[0])*6+score(x[2])))})).sort((a,b)=>b.s-a.s);
if(!ranked[0]?.s)return 'Je ne retrouve pas cette notion dans les cours de PhiloLab. Choisis un chapitre :\n'+chapters.map(c=>'• '+c.title).join('\n');
const c=ranked[0].c,items=[...c.items].sort((a,b)=>score(b[0])*4+score(b[1])-score(a[0])*4-score(a[1])),authors=[...c.authors].sort((a,b)=>score(b[0])*6+score(b[2])-score(a[0])*6-score(a[2]));
const defs=items.map(x=>'• '+x[0]+' : '+x[1]).join('\n'),refs=authors.map(x=>'• '+x[0]+' — '+x[1]+' : '+x[2]).join('\n');
if(mode==='quiz'){const selected=items.slice(0,5);return {text:'QUIZ / '+c.title+'\nRéponds avant de consulter le corrigé.\n\n'+selected.map((x,i)=>(i+1)+'. Comment définir « '+x[0]+' » ?').join('\n'),answers:selected.map((x,i)=>(i+1)+'. '+x[1]).join('\n')};}
if(mode==='fiche')return 'FICHE / '+c.title+'\n'+c.question+'\n\nNOTIONS\n'+defs+'\n\nAUTEURS\n'+(refs||'Aucun auteur renseigné.')+'\n\nPLAN\n'+c.plan.map(x=>x[0]+'\n'+x[1]).join('\n');
if(mode==='correction')return 'AUTO-CORRECTION / '+c.title+'\nJe ne peux pas noter automatiquement ta rédaction. Compare-la à ces repères :\n\n'+c.plan.map(x=>x[0]+' : '+x[1]).join('\n')+'\n\nVérifie : définition des termes, argument justifié, exemple pertinent, transition et réponse à la problématique.\n\n'+refs;
return 'COMPRENDRE / '+c.title+'\n'+c.question+'\n\n'+items.slice(0,4).map(x=>'• '+x[0]+' : '+x[1]).join('\n')+'\n\n'+authors.slice(0,2).map(x=>x[0]+' : '+x[2]).join('\n')+'\n\nSource : cours PhiloLab.';}
