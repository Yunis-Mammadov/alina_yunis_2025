const pair=location.hash.match(/^#pair=([a-f0-9]{48})$/)
if(pair){
 localStorage.setItem('album-device',pair[1])
 history.replaceState(null,'',location.pathname)
}
const form=document.querySelector('#unlock')
const field=form.querySelector('input')
const feedback=form.querySelector('output')
const submit=form.querySelector('button')
async function checkPin(code){
 if(!crypto.subtle){
  const reply=await fetch('/pin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})})
  return reply.status===204
 }
 const encode=s=>new TextEncoder().encode(s)
 const key=await crypto.subtle.importKey('raw',encode(code),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode('bir-il-de-biz-2026'),iterations:600000},key,256)
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')==='f91c6e55c9383de41aecc32c531fe6be4017e87699243dddc9063a19eabf9df3'
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(submit.disabled)return
 submit.disabled=true
 feedback.textContent='Yoxlanılır…'
 try{
  if(!await checkPin(field.value)){
   feedback.textContent='PIN yanlışdır. Yenidən sına.'
   field.value='';field.focus();submit.disabled=false;return
  }
  field.value=''
  const script=document.createElement('script')
  script.src='game.js'
  script.onload=()=>{form.remove();document.querySelector('main').hidden=false}
  script.onerror=()=>{feedback.textContent='Oyun açılmadı. Yenidən sına.';submit.disabled=false}
  document.body.append(script)
 }catch{feedback.textContent='PIN yoxlanmadı. Bağlantını yoxla.';submit.disabled=false}
}
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
