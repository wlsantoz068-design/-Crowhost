const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});
const fail=(message,status=400)=>json({error:message},status);
const id=()=>crypto.randomUUID();
const enc=new TextEncoder();
async function sha(text){const digest=await crypto.subtle.digest('SHA-256',enc.encode(text));return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function passwordHash(password,salt){const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:150000,hash:'SHA-256'},material,256);return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')}
const cookie=(token,maxAge)=>`ch_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
function getCookie(request,name){return (request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||''}
export async function currentUser(request,env){const token=getCookie(request,'ch_session');if(!token)return null;const hash=await sha(token);const row=await env.DB.prepare('SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(hash,Math.floor(Date.now()/1000)).first();return row||null}
export async function requireUser(request,env){const user=await currentUser(request,env);return user?{user}: {response:fail('Faça login para continuar.',401)}}
export async function requireAdmin(request,env){const result=await requireUser(request,env);if(result.response)return result;if(result.user.role!=='admin')return {response:fail('Acesso restrito.',403)};return result}
export async function body(request){try{return await request.json()}catch{return null}}
export {json,fail,id,sha,passwordHash,cookie,getCookie};