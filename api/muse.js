const crypto=require('node:crypto');
const modes={cours:'Explique progressivement avec un exemple.',quiz:'Pose une question à la fois, attends la réponse avant la correction.',fiche:'Structure une fiche concise avec définitions, méthodes et exemples.',correction:'Identifie les erreurs et explique comment progresser.'};
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store');
if(req.method!=='POST')return res.status(405).json({error:'Méthode non autorisée'});
const {MUSE_ACCESS_CODE,AI_GATEWAY_API_KEY,MUSE_MODEL}=process.env;
if(!MUSE_ACCESS_CODE||!AI_GATEWAY_API_KEY||!MUSE_MODEL)return res.status(503).json({error:'MUSE doit être configurée dans Vercel.'});
const {code,mode,messages}=req.body||{};
const hash=x=>crypto.createHash('sha256').update(x).digest();
if(typeof code!=='string'||code.length>256||!crypto.timingSafeEqual(hash(code),hash(MUSE_ACCESS_CODE)))return res.status(403).json({error:'Code incorrect.'});
if(!Object.hasOwn(modes,mode)||!Array.isArray(messages)||!messages.length||messages.length>9||messages.at(-1)?.role!=='user'||messages.some(m=>!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||m.content.length>12000)||messages.reduce((n,m)=>n+m.content.length,0)>24000)return res.status(400).json({error:'Message invalide ou trop long. Commence une nouvelle discussion.'});
try{const r=await fetch('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+AI_GATEWAY_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:MUSE_MODEL,max_tokens:1200,messages:[{role:'system',content:'Tu es MUSE, assistant pédagogique francophone pour lycéens, y compris mineurs. Aide à comprendre sans inventer de sources. Ne prétends pas avoir accès aux cours non fournis. Ne facilite pas les activités dangereuses, le contenu sexuel explicite, les troubles alimentaires ou l’automutilation. En cas de danger encourage à contacter un adulte de confiance et les secours si nécessaire. Ne demande aucune donnée personnelle. '+modes[mode]},...messages.map(m=>({role:m.role,content:m.content}))]}),signal:AbortSignal.timeout(25000)});
if(!r.ok)return res.status(502).json({error:'Le modèle est indisponible. Vérifie la configuration ou réessaie.'});const d=await r.json();const answer=d.choices?.[0]?.message?.content;if(typeof answer!=='string'||!answer.trim())throw Error('empty');return res.status(200).json({answer});}catch{return res.status(502).json({error:'Impossible de joindre MUSE pour le moment.'});}
};