// Проверки игровой логики в Node.js без установки пакетов.
// Запускаются над скриптом из поставляемого index.html. Рисование проверяется отдельно в браузере.
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function make(){
 const stub=()=>{};
 const mem=new Map();
 const events={};
 class Element{
  constructor(name){
   this.attrs={};this.name=name;this.classList={add:stub,remove:stub,toggle:stub,contains:()=>false};
   this.style={};this.hidden=false;this.open=false
  }
  toggleAttribute(n,f){if(f)this.attrs[n]='';else delete this.attrs[n]}
  hasAttribute(n){return n in this.attrs}
  getAttribute(n){return this.attrs[n]}
  setAttribute(n,v){this.attrs[n]=String(v)}
  getContext(){return {}}
  addEventListener(e,callback){events[this.name+'.'+e]=callback}
  hasPointerCapture(){return true}
  setPointerCapture(){}
  releasePointerCapture(){}
  focus(){}
  showModal(){this.open=true}
  close(){this.open=false}
 }
 const nodes={},document=new Element('doc'),window=new Element('window');
 document.getElementById=id=>nodes[id]??=new Element(id);
 const env={document,window,HTMLElement:Element,localStorage:{getItem:key=>mem.get(key),setItem:(k,v)=>mem.set(k,v)},
  requestAnimationFrame:stub,performance:{now:()=>0},matchMedia:()=>({matches:false})};
 // Выключаем только создание текстур и вывод на экран.
 const unit=js.replace("const iris=makeIris();","const iris=null;")
  .replace(/resize\(\);newGame\(\);render\(\);prior=performance.now\(\);requestAnimationFrame\(frame\);/,
   'render=()=>{};S=1;CX=700;CY=420;newGame();return {state:()=>g,tick,advance,choose,cast,loc,lids,touchBrush,keyboardStroke,openDialog,returnToGame,total,brushed,atX};');
 const game=vm.runInNewContext(unit,env);
 const run=seconds=>{for(let i=0;i<Math.round(seconds*100);i++)game.tick(.01)};
 const pointer=(event,x,y,button=0)=>events['scene.'+event]({clientX:700+x,clientY:420+y,pointerId:1,pointerType:'touch',button,preventDefault:stub});
 return {...game,run,pointer,nodes,doc:document,events,mem};
}
test('Автономный HTML без сетевых зависимостей',()=>{
 assert.doesNotMatch(html,/<(?:script|img|link|iframe)[^>]*\s(?:src|href)="https?:|\bfetch\s*\(|@@\w+/);
 assert.match(html,/data:font\/woff;base64,/)
});
test('До первого действия глаз моргает, влага и счёт неизменны',()=>{
 const a=make();a.run(3.71);assert.ok(a.state().open<.01);a.run(31);
 assert.equal(a.state().wet,64);assert.equal(a.total(),0)
});
test('Веки не пересекаются, капля попадает в границы глаза',()=>{
 const a=make();
 for(let i=0;i<=20;i++){
  const {up,down}=a.lids(i/20,17);
  for(let j=0;j<=100;j++){
   const [x,y]=a.loc(up,j/100);
   assert.ok(a.loc(down,j/100)[1]>=y-1e-6);assert.ok(Math.abs(a.atX(up,x)-y)<.2)
  }
 }
});
test('Правая кнопка и промах не запускают партию',()=>{
 const a=make();a.pointer('pointerdown',0,0,2);a.run(.5);a.pointer('pointerdown',-430,-30);a.run(2);assert.equal(a.state().hits,0);assert.equal(a.state().started,false)
});
test('Одно касание даёт одну каплю и прирост влаги',()=>{
 const a=make();a.pointer('pointerdown',-114,0);a.pointer('pointerup',-114,0);a.run(.48);
 assert.equal(a.state().hits,1);assert.ok(a.state().wet>80);a.run(4);assert.equal(a.state().hits,1)
});
test('Удержание наполняет шкалу и останавливается до следующего нажатия',()=>{
 const a=make();a.pointer('pointerdown',0,0);a.run(1.6);
 assert.equal(a.state().hits,3);assert.ok(a.state().wet>99);a.run(4);assert.equal(a.state().hits,3);
 a.pointer('pointerup',0,0);a.pointer('pointerdown',0,0);a.run(.41);assert.equal(a.state().hits,4);
 a.pointer('pointercancel',0,0);assert.equal(a.state().held,false)
});
test('Длинный кадр сохраняет игровое время',()=>{
 const a=make();a.pointer('pointerdown',-92,0);a.advance(870);a.advance(1620);
 assert.ok(Math.abs(a.state().elapsed-1.62)<.001);assert.equal(a.state().hits,3)
});
test('Пыльца снимается движением щёточки, +5 за пылинку',()=>{
 const a=make();a.cast(0,0);a.run(12);assert.equal(a.state().dust.length,3);
 a.choose(1);a.pointer('pointerdown',-327,-41);
 for(let j=8;j<=98;j+=5){const [x,y]=a.loc(a.state().lids.up,j/100);a.pointer('pointermove',x,y-29)}
 a.pointer('pointerup',355,-60);assert.equal(a.state().swept,3);assert.equal(a.state().extra,15);assert.equal(a.state().dust.length,0);
});
test('Стрелка проводит щёточкой вдоль дуги ресниц',()=>{
 const a=make();a.cast(0,0);a.run(12);a.keyboardStroke(1);a.run(1);
 assert.equal(a.state().dust.length,0);assert.equal(a.state().extra,15)
});
test('Маска восстанавливает влагу и блокирует повторное использование на 25 секунд',()=>{
 const a=make();a.choose(2);a.run(1);assert.equal(a.state().open,0);a.run(3);
 assert.ok(a.state().wet>98);a.choose(2);assert.equal(a.state().sleep,0);a.run(21.2);a.choose(2);assert.ok(a.state().sleep>0)
});
test('Пауза при скрытии вкладки не теряет влагу и очки',()=>{
 const a=make();a.cast(0,0);a.run(4);a.doc.hidden=true;a.events['doc.visibilitychange']();
 const wet=a.state().wet,pts=a.total();a.run(120);assert.equal(a.state().wet,wet);assert.equal(a.total(),pts);a.doc.hidden=false;a.returnToGame();a.run(1.1);assert.ok(a.total()>pts)
});
test('Конец партии, запоминание рекорда и повторный запуск',()=>{
 const a=make();a.cast(0,0);a.run(82);assert.equal(a.state().wet,0);assert.ok(a.state().over&&a.nodes.dialog.open);
 const points=a.total();a.returnToGame(true);assert.equal(a.total(),0);assert.equal(a.state().wet,64);
 assert.equal(a.mem.get('dry-eye.v1.best'),String(points))
});
