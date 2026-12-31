const fs=require('fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync('public/'+p,'utf8')
const w=new (require('jsdom').JSDOM)(read('game.html'),{url:'http://localhost/',runScripts:'outside-only'}).window
w.modal.showModal=()=>w.modal.open=true
w.modal.close=()=>w.modal.open=false
w.setInterval=()=>{}
w.Math.random=()=>0
w.eval(read('game.js'))
w.play(1)
w.bodyText.querySelectorAll('button')[2].click()
for(let i=1;i<=40;i++){
 const choices=Array.from(w.bodyText.querySelectorAll('button'),b=>b.textContent)
 if(i===33)assert.deepEqual(choices,['Ev date','Ev date','Ev date'])
 if(i===35)assert.deepEqual(choices,['Kissing','Kissing & Kissing','Kissing & Kissing & Loving'])
 if(i===39)assert.deepEqual(choices,['Dodaq','Boyun','😉'])
 if(i===40)assert.deepEqual(choices,['Qulaqlıq','Saroçka','Merrick'])
 for(const n of [0,0,i===33?2:0])w.bodyText.querySelectorAll('button')[n].click()
 assert.match(w.heading.textContent,/Couple Goals/)
 if(i<40)w.bodyText.querySelector('button').click()
}
w.modal.close()
const click=(n=0)=>w.bodyText.querySelectorAll('button')[n].click()
const enter=()=>{const t=w.bodyText.querySelector('textarea');t.value='test';t.oninput?.();click()}
async function testGame(){
w.play(0)
for(let i=0;i<12;i++){
 click(i)
 const t=w.bodyText.querySelector('textarea')
 t.value='month '+i;t.oninput();Array.from(w.bodyText.querySelectorAll('button')).find(b=>b.textContent==='Yadda saxla ♥').click()
 w.refresh()
}
assert.equal(JSON.parse(w.localStorage.getItem('biz-'+w.year.value))[0],undefined)
w.month(11)
const camera=w.document.querySelector('input[capture=user]')
assert(camera)
w.createImageBitmap=async()=>({width:640,height:480,close(){}})
w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){}})
w.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/jpeg;base64,YQ=='
Object.defineProperty(camera,'files',{value:[{}]})
await camera.onchange()
assert.match(w.bodyText.textContent,/Yolkaya as/)
click()
assert.match(w.score.textContent,/1 \/ 6/)
assert.equal(JSON.parse(w.localStorage.getItem('biz-'+w.year.value)).pages[11].lastShot,'data:image/jpeg;base64,YQ==')
w.modal.close()
w.room.querySelectorAll('button')[1].click()
const menu=w.bodyText.textContent
assert.match(menu,/40 sual/)
w.modal.close()
w.activities.querySelectorAll('button')[1].click()
assert.equal(w.bodyText.textContent,menu)
click()
for(let i=0;i<5;i++){
 const question=w.bodyText.querySelector('p').textContent
 click();assert.equal(w.bodyText.querySelectorAll('button').length,1)
 click();assert.equal(w.bodyText.querySelector('p').textContent,question)
 click(i%2);click()
}
w.play(2)
for(let i=0;i<11;i++){
 assert.equal(w.document.querySelectorAll('.films img').length,15)
 click(0);click();click(1)
 assert.match(w.bodyText.textContent,/YunisThe Elephant Man/)
 click()
 if(i===4){w.modal.close();w.play(2);assert.match(w.bodyText.textContent,/6 \/ 11/)}
}
assert.equal(w.document.querySelectorAll('.winners').length,11)
assert.equal(w.document.querySelectorAll('h3')[10].textContent,'BEST PİKÇIR')
w.modal.close()
w.play(3);assert.match(w.bodyText.textContent,/Səni çox sevirəm/);click()
for(const i of [4,5]){w.play(i);assert.match(w.bodyText.textContent,/1 cümlə ilə yaz/);enter();click();enter();click()}
const d=JSON.parse(w.localStorage.getItem('biz-'+w.year.value))
assert.equal(d.final,true)
assert.match(d[1],/^60%/)
assert.equal(d.pages[11].note,'month 11')
click()
assert.match(w.heading.textContent,/Yanvar/)
w.treeMenu();assert.match(w.bodyText.textContent,/6 \/ 6/);click(5);assert.match(w.bodyText.textContent,/bağlıdır/)
w.archive();assert.equal(w.bodyText.querySelector('a').search,'?birthday')
w.close()
console.log('OK')
}
testGame().catch(err=>{console.error(err);process.exitCode=1})
