const $ = s => document.querySelector(s);
const modal = $('#modal');
let authMode = 'login';
const api = async (path, options={}) => {
  const res = await fetch('/api' + path, {credentials:'same-origin',headers:{'Content-Type':'application/json',...(options.headers||{})},...options});
  const data = await res.json().catch(()=>({error:'Resposta inválida do servidor'}));
  if(!res.ok) throw new Error(data.error || 'Não foi possível concluir a operação');
  return data;
};
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3000)}
function openModal(mode){authMode=mode;$('#authError').textContent='';$('#authForm').reset();$('#nameField').classList.toggle('hidden',mode!=='register');$('#authName').required=mode==='register';$('#modalTitle').textContent=mode==='register'?'Crie sua conta':'Acesse sua conta';$('#modalDesc').textContent=mode==='register'?'Comece a organizar seus projetos na CrowHost.':'Entre para gerenciar seus projetos.';$('#authSubmit').textContent=mode==='register'?'Criar conta':'Entrar';$('#switchAuth').innerHTML=mode==='register'?'Já tem uma conta? <button type="button" data-switch="login">Entrar</button>':'Ainda não tem conta? <button type="button" data-switch="register">Criar conta</button>';modal.classList.add('show');modal.setAttribute('aria-hidden','false')}
function closeModal(){modal.classList.remove('show');modal.setAttribute('aria-hidden','true')}
document.addEventListener('click',e=>{const open=e.target.closest('[data-open]');if(open){e.preventDefault();openModal(open.dataset.open)}const sw=e.target.closest('[data-switch]');if(sw)openModal(sw.dataset.switch)});
$('#closeModal').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
$('#mobileMenu').addEventListener('click',()=>$('#nav').classList.toggle('open'));
$('#nav').addEventListener('click',e=>{if(e.target.tagName==='A')$('#nav').classList.remove('open')});
$('#year').textContent=new Date().getFullYear();
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();const btn=$('#authSubmit');btn.disabled=true;$('#authError').textContent='';try{const body={email:$('#authEmail').value.trim(),password:$('#authPassword').value};if(authMode==='register')body.name=$('#authName').value.trim();await api(authMode==='register'?'/auth/register':'/auth/login',{method:'POST',body:JSON.stringify(body)});closeModal();toast('Acesso confirmado! Abrindo seu painel…');location.href='/dashboard.html'}catch(err){$('#authError').textContent=err.message}finally{btn.disabled=false}});
