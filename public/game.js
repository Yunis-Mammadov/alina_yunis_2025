const items=[
 ['📖','12 ayımız',34,85],['🎁','Eyni fikirdəyik?',13,78],
 ['♥','Film mükafatları',83,43],['🧸','Söhbət vaxtı',89,78],
 ['💌','Məktublar',66,84],['','Zaman kapsulu',81,16]]
const now=new Date().getFullYear()
for(let y=now;y>=Math.min(now,2025);y--)year.add(new Option(y,y))
const read=y=>JSON.parse(localStorage.getItem('biz-'+y)||'{}')
const albums=new Map()
function paired(){
 return location.hostname==='alina-yunis-2025.vercel.app'&&!!localStorage.getItem('album-device')
}
function pageContent(p){
 return {note:p.note||'',photos:p.photos||[p.photo].filter(Boolean),...(p.lastShot?{lastShot:p.lastShot}:{})}
}
async function syncPage(y,i,local){
 const headers={Authorization:'Bearer '+localStorage.getItem('album-device')}
 const url='/api/album?year='+y+'&month='+i
 const request=async opts=>{
  const response=await fetch(url,{headers,cache:'no-store',signal:AbortSignal.timeout(25000),...opts})
  if(!response.ok)throw Error(String(response.status))
  return response.json()
 }
 if(local?._version)headers['X-Version']=local._version
 const remote=await request({})
 if(remote.same&&!local._dirty)return local
 if(!local&&!remote.page)return null
 if(!local||remote.page&&local._version&&!local._dirty)return {...remote.page,_version:remote.version}
 const page=pageContent(local)
 if(remote.page){
  const other=remote.page
  if(JSON.stringify(page)===JSON.stringify(other))return {...page,_version:remote.version}
  const known=new Set([...page.photos,page.lastShot])
  for(const url of other.photos)if(!known.has(url)){page.photos.push(url);known.add(url)}
  if(other.lastShot&&!known.has(other.lastShot)){
   if(page.lastShot)page.photos.push(other.lastShot)
   else page.lastShot=other.lastShot
  }
  if(other.note&&!page.note.includes(other.note))page.note=[page.note,other.note].filter(Boolean).join('\n')
 }
 const version=remote.same?local._version:remote.version
 const result=await request({method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({page,version})})
 return {...page,_version:result.version}
}
let syncRunning=false
async function syncAlbum(single){
 if(!paired()||syncRunning)return
 syncRunning=true
 const y=year.value, pages={...data.pages}
 const queue=single===undefined?Array.from({length:12},(_,i)=>i):[single]
 busy(true)
 const status=document.getElementById('cloud')
 status.textContent='☁ Albom yenilənir…'
 try{
  const failures=[]
  async function worker(){
   while(queue.length){
    const i=queue.shift()
    try{
     const page=await syncPage(y,i,pages[i])
     if(page)pages[i]=page
    }catch(e){failures.push(e.message)}
   }
  }
  await Promise.all([worker(),worker(),worker()])
  if(Object.keys(pages).length){
   await photoStore(y,pages)
   albums.set(y,pages)
   const changes={pages}
   if(albumComplete(pages))changes[0]=months.map((m,i)=>m+' — '+(pages[i].note||'📷')).join('\n')
   if(!persist(changes))throw Error()
  }
  status.textContent=failures.length||Object.values(pages).some(p=>p._dirty)?'⚠ Yenidən sinxronlaşdır':'☁ '+Object.values(pages).reduce((n,p)=>n+picturesOf(p).length,0)+' foto · Yenilə'
  if(modal.open&&bodyText.querySelector('.map'))album()
 }catch{status.textContent='⚠ Yenidən sinxronlaşdır'}
 finally{busy(false);syncRunning=false}
}

function photoStore(y,pages){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('bir-il-de-biz',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('albums')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result
   const tx=db.transaction('albums',pages?'readwrite':'readonly')
   const store=tx.objectStore('albums')
   const request=pages?store.put(pages,y):store.get(y)
   tx.oncomplete=()=>{db.close();resolve(request.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function busy(value){
 document.querySelector('main').inert=value
 modal.inert=value
}
async function loadYear(){
 const y=year.value
 if(!window.indexedDB){refresh();return}
 busy(true)
 try{
  const old=read(y)
  const pages=await photoStore(y)
  if(pages){
   albums.set(y,pages)
  }else if(old.pages){
   await photoStore(y,old.pages)
   albums.set(y,old.pages)
  }else if(old.hasAlbum)throw Error('Missing album')
  if(albums.has(y)&&old.pages){
   delete old.pages
   localStorage.setItem('biz-'+y,JSON.stringify({...old,hasAlbum:true}))
  }
  refresh()
  busy(false)
  if(paired())await syncAlbum()
 }catch(err){
  if(read(y).hasAlbum&&!albums.has(y)){
   alert('Albom açıla bilmədi. Brauzer məlumatlarını silmədən səhifəni yenidən açın.')
   return
  }
  refresh()
  busy(false)
  alert('Foto yaddaşı açıla bilmədi. Əvvəlki fotolar saxlanılıb. Arxivdən yedək nüsxə yükləyə bilərsiniz.')
 }
}
let data,count=0,win=false
function refresh(){
 data=read(year.value)
 if(albums.has(year.value))data.pages=albums.get(year.value)
 if(data.pages&&!albumComplete(data.pages)){delete data[0];delete data.final}
 count=items.filter((_,i)=>data[i]).length
 win=!!data.final
 score.textContent=count+' / 6 bəzək'
 document.querySelectorAll('#room button:not(#tree),#activities button').forEach((b,i)=>b.className=data[i%6]?'done':'')
}
items.forEach(([icon,title,x,y],i)=>{
 const b=document.createElement('button')
 b.textContent=icon;b.title=title;b.setAttribute('aria-label',title)
 b.style.cssText='left:'+x+'%;top:'+y+'%;min-width:10%;min-height:16%'
 b.onclick=()=>i===1||i===3?play(i):data[i]?review(i):play(i)
 room.append(b)
 const label=document.createElement('button')
 label.textContent=(icon||'🕰️')+' '+title;label.onclick=b.onclick;activities.append(label)
})
function treeMenu(){
 show('Xatirə yolkamız 🎄',count+' / 6 bəzək · '+year.value)
 items.forEach(([icon,title],i)=>{
  const saved=!!data[i]
  action((saved?'✓ ':'＋ ')+(icon||'🕰️')+' '+title,()=>saved?review(i):play(i))
 })
 if(count===6)action('★ Final',finale)
}
const tree=document.createElement('button')
tree.id='tree'
tree.title='Xatirə yolkamız'
tree.setAttribute('aria-label',tree.title)
tree.onclick=treeMenu
room.append(tree)
if(paired()){
 const cloud=document.createElement('button')
 cloud.id='cloud';cloud.onclick=()=>syncAlbum()
 document.querySelector('main').append(cloud)
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!modal.open&&!year.disabled&&data&&!syncRunning)syncAlbum()
 })
}
year.onchange=loadYear
loadYear()
setInterval(()=>paint(art,count,win),80)
function show(title,msg=''){
 modal.classList.remove('cinema','winter','zoomed');clearTimeout(timer);modal.scrollTop=0;heading.classList.remove('goals');heading.textContent=title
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
 const record={...data,...changes}
 if(albums.has(year.value)){
  delete record.pages
  record.hasAlbum=true
 }
 try{localStorage.setItem('biz-'+year.value,JSON.stringify(record))}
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
 if(i===1)return quizMenu()
 if(i===2)return cinema()
 if(i===3){
  const love='Səni çox sevirəm ❤️'
  show(title,love)
  if(!data[i])action('Yolkaya as',()=>save(i,love))
  else{
   if(data[i]!==love)action('Əvvəlki cavabı oxu',()=>review(i))
   action('Yolkaya bax',treeMenu)
  }
  return
 }
 const q=i===4?'Bu il necə keçdi? 1 cümlə ilə yaz.':'Bir il sonra özünüzə nə demək istəyirsən? 1 cümlə ilə yaz. Cavablar bu brauzerdə açıq mətn kimi saxlanır.'
 ask('Alina',q,a=>{
  show(title,'Ekranı Yunisə ötür.')
  action('Hazıram',()=>ask('Yunis',q,b=>{
   const result='Alina ♥ '+a+'\n\nYunis ♥ '+b
   show(title,i===5?'Kapsul '+(+year.value+1)+'-ci ilin əvvəlində açılacaq.':result)

   action(i===5?'Kapsulu bağla və yolkaya as':'Yolkaya as',()=>save(i,result))
  }))
 })
}
function puzzle(url,back){
 show('Foto pazlı','İki hissəyə toxunub yerlərini dəyişin.')
 const grid=add('div','')
 grid.id='tiles'
 let cols=4,rows=2
 const image=new Image()
 image.onload=()=>{
  const ratio=image.naturalWidth/image.naturalHeight
  if(ratio<1){cols=2;rows=4}
  grid.style.aspectRatio=String(ratio)
  grid.style.maxWidth=(ratio*54)+'vh'
  draw()
 }
 grid.style.aspectRatio='1'
 let order=[5,2,7,0,6,3,1,4],first=null
 function draw(){
  grid.style.gridTemplateColumns='repeat('+cols+',1fr)'
  grid.style.gridTemplateRows='repeat('+rows+',1fr)'
  grid.replaceChildren()
  order.forEach((v,k)=>{
   const tile=document.createElement('button');grid.append(tile)
   tile.setAttribute('aria-label','Hissə '+(k+1))
   tile.style.background='url("'+url+'") '+(v%cols*100/(cols-1))+'% '+(Math.floor(v/cols)*100/(rows-1))+'% / '+cols*100+'% '+rows*100+'%'
   tile.onclick=()=>{
    if(first===null){first=k;tile.style.outline='3px solid gold';return}
    ;[order[first],order[k]]=[order[k],order[first]]
    first=null;draw()
    if(order.join('')==='01234567'){grid.style.pointerEvents='none';action('Alındı! ♥',()=>{back()})}
   }
  })
 }
 image.src=url
 action('Geri',()=>{back()})
}
function review(i){
 if(i===2)return cinema()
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
 if(data.pages)action('Yalnız albomu yüklə',()=>{
  const link=document.createElement('a')
  link.download='albom-'+year.value+'.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify({year:year.value,pages:data.pages})],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 })
 const file=add('input','')
 file.type='file';file.accept='.json';file.hidden=true
 action('Albomu bərpa et',()=>file.click())
 file.onchange=()=>restoreAlbum(file.files[0])
 if(location.hash==='#local-album')action('Bu kompüterdən albomu götür',async()=>{
  try{
   const response=await fetch('http://127.0.0.1:3068/album',{cache:'no-store',referrerPolicy:'no-referrer'})
   if(!response.ok)throw Error()
   await restoreAlbum(await response.blob())
  }catch{add('p','Lokal yedək tapılmadı. Fayldan bərpa edə bilərsiniz.')}
 })
 async function restoreAlbum(source){
  const y=year.value
  if(!source)return
  try{
   const imported=JSON.parse(await source.text())
   if(!file.isConnected||!modal.open)return
   if(String(imported.year)!==y)throw Error('İl uyğun gəlmir.')
   const pages=imported.pages
   const keys=Object.keys(pages)
   if(!keys.length||keys.some(k=>!/^([0-9]|10|11)$/.test(k)))throw Error('Albom uyğun gəlmir.')
   let total=0
   const clean={}
   for(const k of keys){
    const {note='',photos=[]}=pages[k]
    if(typeof note!=='string'||!Array.isArray(photos)||photos.some(url=>typeof url!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)))throw Error('Foto formatı uyğun gəlmir.')
    clean[k]={note,photos}
    const shot=pages[k].lastShot
    if(k==='11'&&typeof shot==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(shot))clean[k].lastShot=shot
    total+=photos.length
   }
   if(data.pages&&Object.keys(data.pages).length)return show('Albom doludur','Mövcud fotolar qorundu.')
   show('Albomu bərpa et',y+' · '+keys.length+' ay · '+total+' foto. Fotolar bu brauzerdə saxlanacaq.')
   action('Albomu köçür',async()=>{
    busy(true)
    try{
     await photoStore(y,clean)
     albums.set(y,clean)
     const changes={}
     if(albumComplete(clean))changes[0]=months.map((m,i)=>m+' — '+(clean[i].note||'📷')).join('\n')
     if(persist(changes)){album();if(paired())await syncAlbum()}
    }catch{alert('Albom saxlanmadı. Yedək faylını saxlayın.')}
    finally{busy(false)}
   })
  }catch{alert('Albomu oxumaq alınmadı. Seçilmiş ili və faylı yoxlayın.')}
 }
 action('Nəticələri sıfırla',()=>{
  show('Nəticələri sıfırla',year.value+' · Məktublar, kapsul, oyun nəticələri və final silinəcək. Albom və ay qeydləri qalacaq.')
  action('Geri',archive)
  action('Albom qalsın, nəticələri sil',()=>{
   const record={}
   if(data.pages){
    if(albums.has(year.value))record.hasAlbum=true
    else record.pages=data.pages
    if(data[0])record[0]=data[0]
   }
   localStorage.setItem('biz-'+year.value,JSON.stringify(record))
   refresh();modal.close()
  })
 })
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
function albumComplete(pages){
 return Object.keys(pages).length===12&&!!pages[11]?.lastShot
}
function picturesOf(page){
 const list=page?.photos||(page?.photo?[page.photo]:[])
 return page?.lastShot?[...list,page.lastShot]:list
}
function album(){
 const pages=data.pages||{}
 show('12 ayımız',Object.keys(pages).length===12&&!pages[11]?.lastShot?'Son bir foto qaldı ♥ Dekabrda kameraya toxunun.':Object.keys(pages).length+' / 12 dayanacaq  ·  Bir ay seçin')
 modal.classList.add('winter')
 const map=add('div','');map.className='map'
 months.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=(pages[i]?'✓ ':seasons[i]+' ')+name
  if(i===11&&!pages[i]?.lastShot)b.textContent='📷 Dekabr'
  else if(pages[i])b.className='visited'
  const pictures=picturesOf(pages[i])
  if(pictures.length){
   const cover=new Image()
   cover.src=pictures[0];cover.alt='';b.prepend(cover)
   const badge=document.createElement('small');badge.textContent='▣ '+pictures.length;b.append(badge)
  }
  b.onclick=()=>month(i)
  map.append(b)
 })
 if(Object.keys(pages).length)action('▶ Xatirələri izlə',()=>movie(0,true))
}
async function resizePhoto(file){
    const img=await createImageBitmap(file)
    const c=document.createElement('canvas'),scale=Math.min(1,640/Math.max(img.width,img.height))
    c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
    c.getContext('2d').drawImage(img,0,0,c.width,c.height)
    img.close()
    let compressed=c.toDataURL('image/jpeg',.74)
    while(compressed.length>54000&&c.width>160&&c.height>160){
     const copy=document.createElement('canvas')
     copy.width=c.width;copy.height=c.height;copy.getContext('2d').drawImage(c,0,0)
     c.width=Math.round(c.width*.8);c.height=Math.round(c.height*.8)
     c.getContext('2d').drawImage(copy,0,0,c.width,c.height)
     compressed=c.toDataURL('image/jpeg',.65)
    }
    return compressed
}
function month(i){
 const draft={...data.pages?.[i]}
 const photos=draft.photos=[...(draft.photos||(draft.photo?[draft.photo]:[]))]
 delete draft.photo
 function zoom(k){
  show(months[i]+'  ·  '+(k+1)+' / '+photos.length)
  modal.classList.add('winter','zoomed')
  const photo=add('img','');photo.src=photos[k];photo.alt=months[i]+' '+(k+1)
  const move=d=>zoom((k+photos.length+d)%photos.length)
  let start
  photo.ontouchstart=e=>start=e.touches[0].clientX
  photo.ontouchend=e=>{
   const delta=e.changedTouches[0].clientX-start
   if(Math.abs(delta)>45)move(delta<0?1:-1)
  }
  if(photos.length>1)action('←',()=>move(-1))
  action('Qalereya',edit)
  if(photos.length>1)action('→',()=>move(1))
  add('p','')
  action('🧩 Pazl',()=>puzzle(photos[k],()=>zoom(k)))
  if(k>0)action('Əvvələ çək',()=>{photos.unshift(...photos.splice(k,1));edit()})
  action('Çıxar',()=>{photos.splice(k,1);edit()})
 }
 function edit(){
  show(seasons[i]+' '+months[i],prompts[i])
  modal.classList.add('winter')
  const gallery=add('div','');gallery.className='gallery'
  photos.forEach((url,k)=>{
   const card=document.createElement('button'),img=new Image()
   img.src=url;img.alt=months[i]+' '+(k+1)
   card.append(img,'♥  '+String(k+1).padStart(2,'0'))
   card.onclick=()=>zoom(k)
   gallery.append(card)
  })
  if(i===11){
   const camera=add('input','')
   camera.type='file';camera.accept='image/*';camera.setAttribute('capture','user');camera.hidden=true
   camera.onchange=()=>capture(camera)
   const slot=document.createElement('button')
   slot.className='lastShot'
   gallery.append(slot)
   if(draft.lastShot){
    const cover=new Image();cover.src=draft.lastShot;cover.alt='İlin son fotosu'
    slot.append(cover,'♥ İlin son fotosu')
    slot.onclick=()=>preview(draft.lastShot,true)
   }else{
    slot.append('📷',' İlin son fotosunu çək')
    slot.onclick=()=>camera.click()
    const jump=add('button','📷 Bugünkü fotomuz')
    gallery.before(jump)
    jump.onclick=slot.onclick
   }
   function preview(url,saved=false){
    show('İlin son fotosu ♥',months[i]+' · '+year.value)
    modal.classList.add('winter','zoomed')
    add('img','').src=url
    const again=add('input','')
    again.type='file';again.accept='image/*';again.hidden=true;again.setAttribute('capture','user')
    again.onchange=()=>capture(again)
    if(!saved)action(Object.keys({...data.pages,11:draft}).length===12?'🎄 Yolkaya as':'Fotonu saxla ♥',()=>saveMonth(url))
    else action('🧩 Pazl',()=>puzzle(url,()=>preview(url,true)))
    action('📷 Yenidən çək',()=>again.click())
    action('Geri',edit)
   }
   async function capture(input){
    if(!input.files[0])return
    busy(true)
    try{
     const url=await resizePhoto(input.files[0])
     if(input.isConnected&&modal.open)preview(url)
    }catch{alert('Foto açılmadı. Yenidən çəkin.')}
    finally{busy(false);input.value=''}
   }
  }
  const note=add('textarea','')
  note.rows=3;note.maxLength=600;note.value=draft.note||''
  note.placeholder='Həmin gün…'
  note.oninput=()=>draft.note=note.value
  add('small','Bir neçə foto seçə bilərsiniz. Böyütmək üçün fotoya toxunun. Kiçildilmiş nüsxələr bu brauzerdə saxlanır.')
  const f=add('input','');f.type='file';f.accept='image/*';f.multiple=true;f.hidden=true;f.id='photos'
  const pick=add('label',photos.length?'＋ Daha çox foto əlavə et':'📷 Fotolar əlavə et')
  pick.htmlFor=f.id;pick.className='pick';pick.tabIndex=0
  pick.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click()}}
  f.onchange=async()=>{
   if(!f.files[0])return
   try{
    busy(true);pick.textContent='Fotolar hazırlanır…'
    const batch=[]
    for(const file of f.files){
    batch.push(await resizePhoto(file))
    if(!f.isConnected||!modal.open)return
    }
    photos.push(...batch);edit()
   }catch{if(!f.isConnected||!modal.open)return;edit();alert('Foto açılmadı. JPG və ya PNG seçin.')}finally{busy(false)}
  }
  action('← Aylar',album)
  action('Yadda saxla ♥',()=>saveMonth())
  async function saveMonth(shot=draft.lastShot){
   if(!note.value.trim()&&!photos.length&&!shot){note.focus();return}
   draft.note=note.value.trim()
   const pages={...data.pages,[i]:shot?{...draft,lastShot:shot}:draft}
   pages[i]._dirty=true
   const complete=albumComplete(pages)
   const first=complete&&!data[0]
   if(window.indexedDB){
    const y=year.value
    busy(true)
    try{
     await photoStore(y,pages)
     albums.set(y,pages)
    }catch(err){
     alert(err.name==='QuotaExceededError'?'Cihazda boş yer çatmır. Fotoları silmədən yer boşaldın.':'Fotoları saxlamaq alınmadı. Pəncərəni bağlamadan yenidən sınayın.')
     return
    }finally{busy(false)}
   }
   const changes={pages}
   if(complete)changes[0]=months.map((m,k)=>m+' — '+(pages[k].note||'📷')).join('\n')
   if(!persist(changes))return
   if(paired())await syncAlbum(i)
   if(first){
    if(count===6)finale()
    else{
     show('🎄 Bəzək yolkaya asıldı!','Bir il də biz ♥')
     action('Yolkaya bax',()=>modal.close())
    }
   }else album()
  }
 }
 edit()
}
const who=['Alina','Yunis','İkimiz də']
const questions=[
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
 ['Gələn il ilk nə edək?','Ev date','Ev date','Ev date'],
 ['İdeal bazar səhəri?','Yuxu','Səhər yeməyi','Gəzinti'],
 ['Gecə saat 12-də nə edək?','Kissing','Kissing & Kissing','Kissing & Kissing & Loving'],
 ['Birlikdə nə öyrənək?','Rəqs','Yemək bişirmək','Yeni dil'],
 ['İki nəfərlik menyu?','Pizza','Suşi','Kabab'],
 ['Qarlı gecədə nə içək?','Çay','Kakao','Qəhvə'],
 ['Gələn il məni ən çox öp...','Dodaq','Boyun','😉'],
 ['Ən gözəl hədiyyə?','Qulaqlıq','Saroçka','Merrick']
]

function quizMenu(){
 show(items[1][1],'Bir telefon, iki oyunçu ♥\nAlina cavabı seçir və telefonu Yunisə ötürür. Hər iki cavab yalnız Yunis seçimini edəndən sonra görünür.')
 for(const size of [5,10,questions.length]){
  action(size+' sual',()=>{
   const pool=questions.slice(),deck=[]
   while(deck.length<size)deck.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
   quiz(deck)
  })
 }
 if(data[1])action('Son nəticə',()=>review(1))
}
function quiz(deck,answers=[]){
 const round=answers.length
 const [q,...choices]=deck[round]
 function choose(name,done){
  show(name+' · '+(round+1)+' / '+deck.length,q)
  choices.forEach(v=>action(v,()=>done(v)))
 }
 choose('Alina',a=>{
  show('Yunisin növbəsidir','Cavab gizlədildi. Telefonu Yunisə ötür.')
  action('Yunis · Hazıram',()=>choose('Yunis',b=>{
   const text=q+'\nAlina · '+a+'   ♥   Yunis · '+b
   const all=answers.concat({text,match:a===b})
   show(a===b?'♥ Couple Goals ♥':'İki fərqli seçim',text)
   if(a===b)heading.classList.add('goals')
   if(all.length<deck.length)action('Telefonu Alinaya ötür →',()=>quiz(deck,all))
   else{
    const result=Math.round(all.filter(v=>v.match).length*100/deck.length)+'% uyğunluq'
    add('p',result)
    action('Nəticəni saxla ♥',()=>save(1,result+'\n\n'+all.map(v=>v.text).join('\n\n')))
   }
  }))
 })
}
var timer
modal.addEventListener('close',()=>{if(!modal.open)clearTimeout(timer)})
function movie(i,onlyAlbum=false,auto=true){
 const frames=months.flatMap((m,k)=>{
  const page=data.pages?.[k]
  if(!page)return []
  const pics=picturesOf(page)
  return (pics.length?pics:[undefined]).map(photo=>({title:seasons[k]+' '+m,note:page.note,photo}))
 })
 if(!onlyAlbum)for(const k of data.pages?[2,3,4]:[0,2,3,4])frames.push({title:items[k][1],note:data[k]})
 const frame=frames[i]
 clearTimeout(timer)
 show(frame.title,frame.note||'')
 modal.classList.add('winter','zoomed')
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



const films=['Project Hail Mary','The Elephant Man','Insomnia','The Odyssey','Resident Evil','Spider-Man: Brand New Day','Ebenezer','You Can See Everything','Obitus','The Zone of Interest','The Invite','Dune: Part Three','Backrooms','The Debut','The Nightmare Before Christmas']
const posters=["https://upload.wikimedia.org/wikipedia/en/3/3b/Project_Hail_Mary_poster.jpg","https://upload.wikimedia.org/wikipedia/en/2/27/TheElephantManposter.jpg","https://upload.wikimedia.org/wikipedia/en/7/7c/Insomnia2002Poster.jpg","https://upload.wikimedia.org/wikipedia/en/9/90/The_Odyssey_%282026_film%29_poster.jpg","https://upload.wikimedia.org/wikipedia/en/3/3c/Resident_Evil_2026_film_poster.png","https://upload.wikimedia.org/wikipedia/en/9/9a/Spider-Man_Brand_New_Day_poster.jpg","https://upload.wikimedia.org/wikipedia/en/c/ca/Ebenezer_poster.jpg","https://upload.wikimedia.org/wikipedia/en/9/9d/You_Can_See_Everything_poster.jpeg","https://www.ihorrordb.com/news/wp-content/uploads/2026/09/obitus-poster.jpg","https://upload.wikimedia.org/wikipedia/en/2/24/The_Zone_of_Interest_film_poster.jpg","https://upload.wikimedia.org/wikipedia/en/f/f9/The_Invite_poster.jpg","https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg","https://upload.wikimedia.org/wikipedia/en/3/3d/Backrooms_%28film%29_poster.jpg","https://upload.wikimedia.org/wikipedia/en/7/73/The_Debut_poster.jpeg","https://upload.wikimedia.org/wikipedia/en/9/9a/The_nightmare_before_christmas_poster.jpg"]
const awards=[
 'Ən yaxşı aktyor performansı',
 'Ən yaxşı aktrisa performansı',
 'Ən bombastik səs award',
 'Ən pik musiqilər olan kino',
 'İzləyərkən ən çox öpüşdüyümüz film',
 'Alinanın Yunisi ən çox qucaqladığı film',
 'Ən yaxşı rejissor performansı',
 'Ən overrated film',
 'Ən underrated film',
 'Gözləntinin altında qalan',
 'BEST PİKÇIR'
]
function poster(index){
 const img=document.createElement('img')
 img.className='poster'
 img.alt=films[index]
 img.referrerPolicy='no-referrer'
 img.src=posters[index]
 return img
}
function cinema(){
 const names=['Alina','Yunis']
 let rounds=data.awardDraft||[]
 function open(title,msg){
  show(title,msg)
  modal.classList.add('cinema')
 }
 function pair(votes){
  const row=add('div','');row.className='winners'
  votes.forEach((id,i)=>{
   const card=document.createElement('div')
   card.append(names[i],poster(id),films[id]);row.append(card)
  })
 }
 function choose(player,first){
  const n=rounds.length
  open(awards[n],(n+1)+' / '+awards.length+'  ·  '+names[player]+', filmi seç')
  const grid=add('div','');grid.className='films'
  films.forEach((title,i)=>{
   const b=document.createElement('button')
   b.append(poster(i),title);grid.append(b)
   b.onclick=()=>{
    if(!player){
     show('Seçim gizlədildi','Telefonu Yunisə ötür.')
     action('Yunis · Hazıram',()=>choose(1,i))
     return
    }
    const votes=[first,i],next=[...rounds,votes]
    const end=next.length===awards.length
    const changes={awardDraft:end?null:next}
    if(end){
     changes.awardResults=next
     changes[2]=next.map((v,k)=>awards[k]+'\n'+v.map((id,j)=>names[j]+' ♥ '+films[id]).join('\n')).join('\n\n')
     if(!data.awardResults&&data[2])changes.previousFilm=data[2]
    }
    if(!persist(changes))return
    rounds=next
    open(awards[n],first===i?'♥ Couple Goals ♥':'İkinizin seçimi')
    pair(votes)
    action(end?'🏆 Bütün nəticələr':'Növbəti kateqoriya →',()=>end?results():choose(0))
   }
  })
 }
 function results(){
  const saved=data.awardResults
  open('🏆 Film mükafatları',saved.filter(([a,b])=>a===b).length+' / '+awards.length+' eyni seçim')
  saved.forEach((v,k)=>{add('h3',awards[k]);pair(v)})
  action('Yenidən seçək',()=>{rounds=[];choose(0)})
  action('Davam et',()=>count===6&&!win?finale():modal.close())
 }
 if(!rounds.length&&data.awardResults)results()
 else choose(0)
}
