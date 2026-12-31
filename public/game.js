const items=[
 ['📖','12 ayımız',34,85],['🎁','Eyni fikirdəyik?',13,78],
 ['♥','İlin filmi',83,43],['🧸','Söhbət vaxtı',89,78],
 ['💌','Məktublar',66,84],['','Zaman kapsulu',81,16]]
const now=new Date().getFullYear()
for(let y=now;y>=Math.min(now,2025);y--)year.add(new Option(y,y))
const read=y=>JSON.parse(localStorage.getItem('biz-'+y)||'{}')
let data,count,win=false
function refresh(){
 data=read(year.value)
 count=items.filter((_,i)=>data[i]).length
 win=!!data.final
 score.textContent=count+' / 6 bəzək'
 document.querySelectorAll('#room button,#activities button').forEach((b,i)=>b.className=data[i%6]?'done':'')
}
items.forEach(([icon,title,x,y],i)=>{
 const b=document.createElement('button')
 b.textContent=icon;b.title=title;b.setAttribute('aria-label',title)
 b.style.cssText='left:'+x+'%;top:'+y+'%;min-width:10%;min-height:16%'
 b.onclick=()=>i===1?duet():data[i]?review(i):play(i)
 room.append(b)
 const label=document.createElement('button')
 label.textContent=(icon||'🕰️')+' '+title;label.onclick=()=>b.click();activities.append(label)
})
year.onchange=refresh
refresh()
setInterval(()=>paint(art,count,win),80)
function show(title,msg=''){
 clearTimeout(timer);modal.scrollTop=0;heading.textContent=title
 bodyText.replaceChildren()
 add('p',msg)
 if(!modal.open)modal.showModal()
}
function add(tag,t){
 const e=document.createElement(tag);e.textContent=t;bodyText.append(e);return e
}
function action(t,f){add('button',t).onclick=f}
function save(key,value){
 if(!persist({[key]:value}))return
 modal.close()
 if(key!=='final'&&count===6)finale()
}
function persist(changes){
 try{localStorage.setItem('biz-'+year.value,JSON.stringify({...data,...changes}))}
 catch{alert('Brauzer yaddaşına yazmaq mümkün olmadı.');return}
 refresh();return true
}
function ask(title,msg,next){
 show(title,msg)
 const input=add('textarea','');input.rows=3;input.maxLength=700
 action('Davam et',()=>{if(input.value.trim())next(input.value.trim());else input.focus()})
 input.focus()
}
const months='Yanvar Fevral Mart Aprel May İyun İyul Avqust Sentyabr Oktyabr Noyabr Dekabr'.split(' ')
function play(i){
 const title=items[i][1]
 if(i===0)return album()
 if(i===1)return quiz()
 if(i===2)return ask(title,'İlin ən gülməli səhnəsini yazın.',a=>ask(title,'Bəs ən romantik anı?',b=>save(i,'😂 '+a+'\n❤️ '+b)))
 if(i===3)return ask(title,'Bir-birinizə danışın. Bu il hansı kiçik jest sizi ən çox sevindirdi?',v=>save(i,v))
 const q=i===4?'Sevgilinə bir məktub yaz.':'Bir il sonra özünüzə nə demək istəyirsən? Cavablar bu brauzerdə açıq mətn kimi saxlanır.'
 ask('Alina',q,a=>{
  show(title,'Ekranı Yunisə ötür.')
  action('Hazıram',()=>ask('Yunis',q,b=>{
   const result='Alina ♥ '+a+'\n\nYunis ♥ '+b
   show(title,i===5?'Kapsul '+(+year.value+1)+'-ci ilin əvvəlində açılacaq.':result)

   action(i===5?'Kapsulu bağla':'Bəzəyi as',()=>save(i,result))
  }))
 })
}
function puzzle(url,back){
 show('Foto pazlı','İki hissəyə toxunub yerlərini dəyişin.')
 const grid=add('div','')
 grid.style.cssText='display:grid;grid-template-columns:1fr 1fr'
 let order=[2,0,3,1],first=null
 function draw(){
  grid.replaceChildren()
  order.forEach((v,k)=>{
   const tile=document.createElement('button');grid.append(tile)
   tile.style.cssText='aspect-ratio:1;background:url("'+url+'") '+v%2*100+'% '+Math.floor(v/2)*100+'% / 200% 200%'
   tile.onclick=()=>{
    if(first===null){first=k;tile.style.outline='3px solid gold';return}
    ;[order[first],order[k]]=[order[k],order[first]]
    first=null;draw()
    if(order.join('')==='0123'){grid.style.pointerEvents='none';action('Alındı! ♥',()=>{back()})}
   }
  })
 }
 draw()
 action('Geri',()=>{back()})
}
function review(i){
 if(i===0&&data.pages)return album()
 show(items[i][1],i===5&&+year.value>=new Date().getFullYear()?'Kapsul bağlıdır ♥':data[i])
}
function finale(){
 if(count<6)return show('Yolka sizi gözləyir','Daha '+(6-count)+' bəzək toplayın.')
 if(!win&&!persist({final:true}))return
 show('Bir il də biz ♥','Bu ilin ən gözəl tərəfi onu səninlə yaşamaq idi.\n\nSonsuz illər də biz!')
 action('Xatirələri izlə',()=>movie(0))
}
function archive(){
 show('Arxiv · '+year.value,'İli otaqdakı menyudan seçin.')
 const a=add('a','🎂 Alinanın ad günü')
 if(data.pages&&!data[0])action('Albomu davam etdir',album)
 a.href='./index.html?birthday'
 if(location.port==='3030')a.remove()
 for(let i=0;i<6;i++)if(data[i])action(items[i][1],()=>review(i))
 add('p','Xatirələr yalnız bu brauzerdə saxlanır. Yedək faylı bağlı kapsulu da açıq mətnlə ehtiva edir.')
 action('Bu ili yüklə',()=>{
 const link=document.createElement('a')
 link.download='biz-'+year.value+'.json'
 link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 link.click()
 })
}

const seasons='❄️ 💘 🌱 🌷 🌼 🍒 ☀️ 🌊 🍎 🍂 ☕ 🎄'.split(' ')
const prompts=[
 'İlə necə başladıq?', 'Hansı jest ürəyini isitdi?', 'İlk bahar gəzintimiz yadındadır?',
 'Hansı günə qayıdardın?', 'Birlikdə nəyi ilk dəfə sınadıq?', 'Yaydan hansı dad yadında qalıb?',
 'Ən çox nəyə güldük?', 'Hansı mənzərəni unutmadın?', 'Bir-birimizə necə dəstək olduq?',
 'Ən rahat axşamımız necə keçdi?', 'Bu ay nəyə görə minnətdarıq?', 'Bu ildən özümüzlə nə aparırıq?'
]
function album(){
 const pages=data.pages||{}
 show('12 ayımız',Object.keys(pages).length+' / 12 dayanacaq  ·  Bir ay seçin')
 const map=add('div','');map.className='map'
 months.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=(pages[i]?'✓ ':seasons[i]+' ')+name
  if(pages[i])b.className='visited'
  b.onclick=()=>month(i)
  map.append(b)
 })
 if(Object.keys(pages).length)action('▶ Xatirələri izlə',()=>movie(0,true))
}
function month(i){
 const draft={...data.pages?.[i]}
 function edit(){
  show(seasons[i]+' '+months[i],prompts[i])
  if(draft.photo){
   add('img','').src=draft.photo
   action('🧩 Pazlı yığ',()=>puzzle(draft.photo,edit))
   action('Fotonu çıxar',()=>{delete draft.photo;edit()})
  }
  const note=add('textarea','')
  note.rows=3;note.maxLength=600;note.value=draft.note||''
  note.placeholder='Həmin gün…'
  note.oninput=()=>draft.note=note.value
  add('small','İstəyə görə foto əlavə edin. Kiçildilmiş nüsxəsi bu brauzerdə qalacaq.')
  const f=add('input','');f.type='file';f.accept='image/*'
  f.onchange=async()=>{
   if(!f.files[0])return
   try{
    const img=await createImageBitmap(f.files[0])
    const c=document.createElement('canvas'),s=Math.min(img.width,img.height)
    c.width=c.height=360
    c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,360,360)
    img.close()
    if(!f.isConnected||!modal.open)return
    draft.photo=c.toDataURL('image/jpeg',.75);edit()
   }catch{alert('Foto açılmadı. JPG və ya PNG seçin.')}
  }
  action('← Aylar',album)
  action('Yadda saxla ♥',()=>{
   if(!note.value.trim()&&!draft.photo){note.focus();return}
   draft.note=note.value.trim()
   const pages={...data.pages,[i]:draft}
   const complete=Object.keys(pages).length===12
   const first=complete&&!data[0]
   const changes={pages}
   if(complete)changes[0]=months.map((m,k)=>m+' — '+(pages[k].note||'📷')).join('\n')
   if(!persist(changes))return
   if(first){modal.close();if(count===6)finale()}else album()
  })
 }
 edit()
}
const questions=[
 ['İlk kim barışmağa çalışır?','Alina','Yunis','İkimiz də'],
 ['Bir axşam boş vaxtımız olsa…','Film','Gəzinti','Uzun söhbət'],
 ['Kim daha çox şəkil çəkir?','Alina','Yunis','İkimiz də'],
 ['Bu ilin dadı necə idi?','Şirin','Acılı','Şirin-turş'],
 ['Gələn il hara gedək?','Dağlara','Dənizə','Yeni şəhərə']
]
const who=['Alina','Yunis','İkimiz də']
const extraQuestions=[
 ...[
 '2026-da kim daha çox foto çəkdi','2026-da kim daha çox gecikdi','2026-da kim daha çox sürpriz etdi','2026-da kim daha çox səsli mesaj göndərdi','2026-da kim daha çox yeni yemək sınadı','2026-da kim daha çox darıxdı','2026-da kim daha çox plan qurdu','2026-da kim daha tez yuxuya getdi','2026-da kim daha çox güldürdü','2026-da kim daha çox hədiyyə seçdi',
 'Kim daha tez barışır','Kim film seçməyə daha çox vaxt sərf edir','Kim daha çox naz edir','Kim yeməyini paylaşır','Kim qəfil səyahətə razı olar','Kim daha çox şəkil silir','Kim mahnının sözlərini uydurur','Kim yolkanı daha tez qurmaq istəyir','Kim tarixləri daha yaxşı xatırlayır','Kim daha çox qucaqlayır','Kim daha yaxşı yol tapır','Kim daha tez kövrəlir','Kim gecə qəlyanaltı axtarır','Kim daha yaxşı sirr saxlayır'
 ].map(q=>[q+'?',...who]),
 ['2026-nın ən gözəl fəsli?','Qış','Yaz','Yay','Payız'],
 ['2026-mız hansı janr idi?','Komediya','Romantika','Macəra'],
 ['2026-nı bir emoji ilə təsvir et','🥹','😂','❤️','🤪'],
 ['2026-da ən çox nə etdik?','Gəzdik','Danışdıq','Yedik'],
 ['2026-nın dadı?','Şirin','Acılı','Turşməzə'],
 ['2026-da hansı anı təkrarlayaq?','İlk görüşümüzü','Ad gününü','Adi bir axşamı'],
 ['2026-nın hansı hissəsi daha gözəl idi?','Əvvəli','Ortası','Sonu'],
 ['2026 albomunun üz qabığı?','Selfi','Gülməli kadr','Gün batımı'],
 ['Gələn il hara gedək?','Dağlara','Dənizə','Yeni şəhərə'],
 ['İdeal bazar səhəri?','Yuxu','Səhər yeməyi','Gəzinti'],
 ['Gecə saat 12-də nə edək?','Qucaqlaşaq','Arzu tutaq','Foto çəkək'],
 ['Birlikdə nə öyrənək?','Rəqs','Yemək bişirmək','Yeni dil'],
 ['İki nəfərlik menyu?','Pizza','Suşi','Kabab'],
 ['Qarlı gecədə nə içək?','Çay','Kakao','Qəhvə'],
 ['Bizə hansı ev yaraşar?','Dağ evi','Şəhər mənzili','Sahil evi'],
 ['Ən gözəl hədiyyə?','Məktub','Səyahət','Əl işi']
]

function quiz(round=0,answers=[],deck=questions){
 const [q,...choices]=deck[round]
 function choose(name,done){
  show(name+' · '+(round+1)+'/5',q)
  choices.forEach(v=>action(v,()=>done(v)))
 }
 choose('Alina',a=>{
  show('Yunisin növbəsidir','Cavab gizlədildi. Ekranı Yunisə ötür.')
  action('Hazıram',()=>choose('Yunis',b=>{
   const text=q+'\nAlina · '+a+'   ♥   Yunis · '+b
   const all=answers.concat({text,match:a===b})
   const result=all.filter(v=>v.match).length*20+'% uyğunluq'
   show(a===b?'♥ Couple Goals ♥':'İki fərqli seçim',text)
   if(round<4)action('Növbəti sual →',()=>quiz(round+1,all,deck))
   else{
    add('p',result)
    action('Bəzəyi as',()=>save(1,result+'\n\n'+all.map(v=>v.text).join('\n\n')))
   }
  }))
 })
}
var timer
modal.addEventListener('close',()=>{if(!modal.open)clearTimeout(timer)})
function movie(i,onlyAlbum=false,auto=true){
 const frames=months.flatMap((m,k)=>data.pages?.[k]?[{title:seasons[k]+' '+m,...data.pages[k]}]:[])
 if(!onlyAlbum)for(const k of data.pages?[2,3,4]:[0,2,3,4])frames.push({title:items[k][1],note:data[k]})
 const frame=frames[i]
 clearTimeout(timer)
 show(frame.title,frame.note||'')
 if(frame.photo)add('img','').src=frame.photo
 add('p',(i+1)+' / '+frames.length)
 if(i)action('←',()=>movie(i-1,onlyAlbum,false))
 if(i<frames.length-1){
  action(auto?'Dayandır':'▶ Davam et',()=>movie(i,onlyAlbum,!auto))
  const next=()=>movie(i+1,onlyAlbum,auto)
  action('Növbəti →',next)
  if(auto)timer=setTimeout(next,Math.max(4000,(frame.note||'').length*65))
 }else action(onlyAlbum?'Alboma qayıt':'Otağa qayıt',onlyAlbum?album:()=>modal.close())
}



let poll
function duet(){
 if(!['3028','3029','3030'].includes(location.port)){
  show('Eyni fikirdəyik?', 'Bir telefonda növbə ilə oynayın. Hər turda 40 sualdan 5-i seçilir.')
  action('Başlayaq ♥',()=>{
   const pool=extraQuestions.slice(),deck=[]
   while(deck.length<5)deck.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
   quiz(0,[],deck)
  })
  if(data[1])action('Son nəticə',()=>review(1))
  add('p','İki telefonda eyni anda oynamaq üçün kompüterdə WiFi.cmd faylını başladın və hər iki telefonda orada göstərilən ünvanı açın.')
  return
 }
 show('Eyni fikirdəyik?', 'Hərəniz öz telefonunuzda profilinizə daxil olun. Hər sual üçün 10 saniyəniz var.')
 const root=add('div','')
 const api=location.port==='3028'?'http://127.0.0.1:3029/duet':'/duet'
 let account=JSON.parse(sessionStorage.getItem('pair')||'null')
 let last='',busy=false
 const active=()=>root.isConnected&&modal.open
 const element=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;root.append(e);return e}
 const btn=(t,fn)=>{const b=element('button',t);b.onclick=fn;return b}
 function logout(){sessionStorage.removeItem('pair');duet()}
 async function send(op='state',params={}){
  if(!active())return
  if(busy){if(op!=='state')setTimeout(()=>send(op,params),50);return}
  busy=true;clearTimeout(poll)
  try{
   const res=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year:year.value,token:account?.token,op,...params}),signal:AbortSignal.timeout(3500)})
   if(!active())return
   if(res.status===429){status.textContent='Bir dəqiqə sonra yenidən yoxlayın.';return}
   if(res.status===401){
    if(account)return logout()
    status.textContent='Profil kodunu yoxlayın.';return
   }
   if(!res.ok)throw Error()
   const state=await res.json()
   if(!active())return
   if(op==='login'){
    sessionStorage.setItem('pair',JSON.stringify(state));return duet()
   }
   render(state)
   poll=setTimeout(()=>send(),250)
  }catch{
   if(active()){root.replaceChildren();element('p','Lokal oyun serverinə qoşulmaq alınmadı.');btn('Yenidən yoxla',duet)}
  }finally{busy=false}
 }
 const status=element('small','')
 if(!account){
  const input=element('input','');input.type='password';input.inputMode='numeric';input.placeholder='Şəxsi giriş kodu'
  for(const name of ['Alina','Yunis'])btn(name+' kimi daxil ol',()=>send('login',{name,pin:input.value}))
  btn('Bir ekranda növbə ilə oyna',()=>quiz())
  if(data[1])btn('Son nəticə',()=>review(1))
 }else send()
 function render({phase,index,total,ready,mine,left,q,history}){
  const id=[phase,index,ready,mine,phase==='play'&&left>10000].join()
  if(id===last&&phase==='play'&&left<=10000)root.querySelector('h2').textContent=Math.max(0,Math.ceil(left/1000))+' san'
  if(id===last)return
  last=id;root.replaceChildren()
  element('b',account.name+'  ·  '+Math.max(0,index+1)+' / '+total)
  const readyUp=t=>ready?element('p','Digər oyunçunu gözləyirik…'):btn(t,()=>send('ready',{index}))
  if(phase==='wait'){
   element('p','Hər ikiniz hazır olanda vaxt başlayacaq.')
   readyUp('Hazıram ♥')
  }else if(phase==='play'){
   if(left>10000){element('p','Hazırlaşın…');return}
   element('h2',Math.max(0,Math.ceil(left/1000))+' san')
   element('p',q[0])
   if(mine===null)q.slice(1).forEach((v,choice)=>btn(v,()=>send('answer',{index,choice})))
   else element('p','✓ '+q[mine+1]+' · Cavabın qəbul edildi')
  }else{
   const result=history.at(-1)
   const title=element('h2',result.match?'♥ Couple Goals ♥':'Bu dəfə fərqli oldu')
   if(result.match)title.className='goals'
   element('p',result.text)
   const score=history.filter(a=>a.match).length
   const summary=score+' / '+history.length+'  ·  '+Math.round(score/history.length*100)+'% uyğunluq'
   element('p',summary)
   if(history.length===total){
    const report=summary+'\n\n'+history.map(a=>a.text).join('\n\n')
    if(data[1]!==report)persist({1:report})
    btn('Otağa qayıt',()=>{modal.close();if(count===6)finale()})
    readyUp('Yenidən oyna')
   }else readyUp('Növbəti sual →')
  }
  if(phase!=='play'){element('br','');btn('Profildən çıx',logout)}
 }
}
