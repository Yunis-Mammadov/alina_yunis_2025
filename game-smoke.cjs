const fs=require('fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync('public/'+p,'utf8')
const w=new (require('jsdom').JSDOM)(read('game.html'),{url:'http://localhost/',runScripts:'outside-only'}).window
w.modal.showModal=()=>w.modal.open=true
w.modal.close=()=>w.modal.open=false
w.setInterval=()=>{}
w.eval(read('game.js'))
const click=(n=0)=>w.bodyText.querySelectorAll('button')[n].click()
const enter=()=>{const t=w.bodyText.querySelector('textarea');t.value='test';t.oninput?.();click()}
w.play(0)
for(let i=0;i<12;i++){
 click(i)
 const t=w.bodyText.querySelector('textarea')
 t.value='month '+i;t.oninput();click(1)
 w.refresh()
}
w.play(1)
for(let i=0;i<5;i++){click();click();click(i%2);click()}
w.play(2);enter();enter()
w.play(3);enter()
for(const i of [4,5]){w.play(i);enter();click();enter();click()}
const d=JSON.parse(w.localStorage.getItem('biz-'+w.year.value))
assert.equal(d.final,true)
assert.match(d[1],/^60%/)
assert.equal(d.pages[11].note,'month 11')
click()
assert.match(w.heading.textContent,/Yanvar/)
w.review(5);assert.match(w.bodyText.textContent,/bağlıdır/)
w.archive();assert.equal(w.bodyText.querySelector('a').search,'?birthday')
w.close()
console.log('OK')
