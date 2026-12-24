// Проверки игровой логики в Node.js без установки пакетов.
// Запускаются над скриптом из поставляемого index.html. Рисование проверяется отдельно в браузере.
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function make(AudioContext,level=1,free=true){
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
 window.AudioContext=AudioContext;
 const env={document,window,atob,level,free,HTMLElement:Element,localStorage:{getItem:key=>mem.get(key),setItem:(k,v)=>mem.set(k,v)},
  requestAnimationFrame:stub,performance:{now:()=>0},matchMedia:()=>({matches:false})};
 // Выключаем только создание текстур и вывод на экран.
 const unit=js.replace("const iris=makeIris();","const iris=null;")
  .replace(/resize\(\);newGame\(\);render\(\);prior=performance.now\(\);requestAnimationFrame\(frame\);/,
   'render=()=>{};S=1;CX=700;CY=420;newGame(level,free);return {newGame,launch,keyTarget,advanceLevel,eyeAt,facePoint,localPoint,hero,repeatPattern,taskEye,waiting,greenBeat,taskText,beginQuest,pestPos,useCharm,state:()=>g,tick,advance,choose,cast,loc,lids,touchBrush,keyboardStroke,openDialog,returnToGame,total,brushed,atX,safeBlink,clock,secondsLeft,starPos,clips,showDemo,finishDemo,playVoice,startAudio,voiceReady:()=>voiceTask,hydrate};');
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
 assert.equal(a.state().wet,100);assert.equal(a.total(),0)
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
 const a=make();a.state().wet=64;a.pointer('pointerdown',-114,0);a.pointer('pointerup',-114,0);a.run(.48);
 assert.equal(a.state().hits,1);assert.ok(a.state().wet>80);a.run(4);assert.equal(a.state().hits,1)
});
test('Удержание наполняет шкалу и останавливается до следующего нажатия',()=>{
 const a=make();a.state().wet=64;a.pointer('pointerdown',0,0);a.run(1.6);
 assert.equal(a.state().hits,3);assert.ok(a.state().wet>99);a.run(4);assert.equal(a.state().hits,3);
 a.pointer('pointerup',0,0);a.pointer('pointerdown',0,0);a.run(.41);assert.equal(a.state().hits,4);
 a.pointer('pointercancel',0,0);assert.equal(a.state().held,false)
});
test('Длинный кадр сохраняет игровое время',()=>{
 const a=make();a.state().wet=64;a.pointer('pointerdown',-92,0);a.advance(870);a.advance(1620);
 assert.ok(Math.abs(a.state().elapsed-1.62)<.001);assert.equal(a.state().hits,3)
});
test('Пыльца снимается движением щёточки, +5 за пылинку',()=>{
 const a=make();a.cast(0,0);a.run(17);assert.equal(a.state().dust.length,3);
 a.choose(1);a.pointer('pointerdown',-327,-41);
 for(let j=8;j<=98;j+=5){const [x,y]=a.loc(a.state().lids.up,j/100);a.pointer('pointermove',x,y-29)}
 a.pointer('pointerup',355,-60);assert.equal(a.state().swept,3);assert.equal(a.state().extra,15);assert.equal(a.state().dust.length,0);
});
test('Стрелка проводит щёточкой вдоль дуги ресниц',()=>{
 const a=make();a.cast(0,0);a.run(17);a.keyboardStroke(1);a.run(1);
 assert.equal(a.state().dust.length,0);assert.equal(a.state().extra,15)
});
test('Маска восстанавливает влагу и блокирует повторное использование на 25 секунд',()=>{
 const a=make();a.state().wet=64;a.choose(2);a.run(1);assert.equal(a.state().open,0);a.run(3);
 assert.ok(a.state().wet>98);a.choose(2);assert.equal(a.state().sleep,0);a.run(21.2);a.choose(2);assert.ok(a.state().sleep>0)
});
test('Пауза при скрытии вкладки не теряет влагу и очки',()=>{
 const a=make();a.cast(0,0);a.run(4);a.doc.hidden=true;a.events['doc.visibilitychange']();
 const wet=a.state().wet,pts=a.total();a.run(120);assert.equal(a.state().wet,wet);assert.equal(a.total(),pts);a.doc.hidden=false;a.returnToGame();a.run(1.1);assert.ok(a.total()>pts)
});
test('Конец партии, запоминание рекорда и повторный запуск',()=>{
 const a=make();a.cast(0,0);a.advance(300000);assert.equal(a.state().wet,0);assert.ok(a.state().over&&a.nodes.dialog.open);
 const points=a.total();a.returnToGame(true);assert.equal(a.total(),0);assert.equal(a.state().wet,100);
 assert.equal(a.mem.get('dry-eye.v1.best'),String(points))
});
test('Полная шкала даёт 300 секунд с первого нажатия, вне зависимости от ветра, пыльцы и частоты кадров',()=>{
 const a=make();a.pointer('pointerdown',12,1);a.pointer('pointerup',12,1);
 const g=a.state();
 assert.equal(a.nodes.clock.textContent,'5:00');
 a.advance(1125);assert.equal(g.hits,1);a.advance(150000);
 assert.ok(Math.abs(g.wet-50)<1e-7);assert.equal(g.dust.length,6);
 assert.equal(a.nodes.clock.textContent,'2:30');
 a.advance(269990);assert.ok(g.wet>10);assert.equal(a.nodes.clock.textContent,'0:31');
 a.advance(270000);assert.equal(g.mood,'raisin');assert.match(a.nodes.notice.textContent,/изюм/);
 assert.equal(a.nodes.wet.textContent,'10%');assert.equal(a.nodes.clock.textContent,'0:30');
 a.advance(282000);assert.equal(g.mood,'crunch');assert.ok(g.open<.6);
 a.advance(292500);assert.equal(g.mood,'urgent');
 a.advance(299990);assert.equal(g.over,false);assert.equal(a.nodes.clock.textContent,'0:01');
 a.advance(300000);assert.ok(g.over);assert.equal(g.wet,0);
 assert.equal(a.total(),300);assert.equal(a.nodes.clock.textContent,'0:00');
 assert.equal(g.warned.size,8);assert.match(a.nodes.gameSummary.textContent,/Я спать/);
});
test('Успеваем спасти глаз каплей на последней доле секунды',()=>{
 const a=make();a.safeBlink();a.advance(299950);
 a.cast(0,0);a.advance(300010);assert.ok(!a.state().over);
 a.advance(300800);assert.ok(a.state().wet>17);assert.equal(a.state().hits,1);
 a.cast(0,0);a.advance(301500);assert.equal(a.state().mood,'relief');assert.equal(a.state().scold,0)
});
test('После восстановления предупреждение можно услышать снова, колебания вокруг порога его не дублируют',()=>{
 const a=make();const g=a.state();g.started=true;g.wet=10.02;
 a.run(.1);assert.equal(g.mood,'raisin');const until=g.nextTalk;
 a.hydrate(1);a.run(3.2);assert.equal(g.nextTalk,until);
 a.hydrate(18);assert.equal(g.mood,'relief');assert.ok(!g.warned.has(10));
 a.run(54.1);assert.equal(g.mood,'raisin');assert.ok(g.nextTalk>until)
});
test('Точное попадание, защита от ветра, ограничение серии и её сброс',()=>{
 const a=make(),g=a.state();a.safeBlink();a.run(5.1);
 assert.equal(g.event.type,'star');a.cast(...a.starPos());a.run(.45);
 assert.equal(g.starHits,1);assert.equal(g.extra,10);assert.equal(g.chain,1);assert.equal(g.mood,'perfect');
 a.run(21.6);assert.equal(g.event.type,'wind');a.safeBlink();
 assert.equal(g.blocks,1);assert.equal(g.extra,40);assert.equal(g.chain,2);
 a.run(21.8);assert.equal(g.event.type,'star');a.events['window.keydown']({code:'Space',preventDefault(){}});
 a.events['window.keyup']({code:'Space'});a.run(.7);
 assert.equal(g.starHits,2);assert.equal(g.extra,70);assert.equal(g.chain,3);
 a.run(21);assert.equal(g.event.type,'wind');a.choose(2);assert.equal(g.chain,3);
 assert.equal(g.blocks,2);assert.equal(g.extra,115);
 a.run(30);assert.equal(g.chain,0);assert.equal(g.longest,3);
});
test('Моргание восстанавливает 2 пункта с перерывом 12 секунд',()=>{
 const a=make(),g=a.state();g.wet=40;a.safeBlink();assert.equal(g.wet,42);
 a.run(.3);assert.equal(g.open,0);a.run(.7);const v=g.wet;a.safeBlink();
 assert.equal(g.wet,v);a.run(11.2);const w=g.wet;a.safeBlink();
 assert.equal(g.wet,w+2)
});
test('Промах по звезде не даёт бонус. Маска откладывает звезду до открытия века',()=>{
 const a=make(),g=a.state();a.safeBlink();a.run(5.1);g.wet=40;
 a.cast(0,0);a.run(.5);assert.ok(g.wet>57&&g.wet<58);assert.equal(g.starHits,0);assert.ok(a.starPos());
 a.choose(2);assert.ok(!a.starPos());a.run(8.1);
 assert.ok(a.starPos());a.cast(...a.starPos());a.run(.7);assert.ok(g.wet>99);assert.equal(g.starHits,1)
});
test('18 секунд демонстрации не заменяют текущую партию и рекорд',()=>{
 const a=make();a.cast(0,0);a.run(6);a.openDialog('help');
 const old=a.state(),wet=old.wet,total=a.total(),best=a.mem.get('dry-eye.v1.best');
 a.showDemo();a.run(10.4);assert.equal(a.state().mood,'raisin');assert.ok(a.state().wet<10);
 a.run(5.68);assert.equal(a.state().open,0);assert.equal(a.state().mood,'sleep');
 a.run(1.92);assert.equal(a.state(),old);assert.equal(old.paused,false);
 assert.equal(a.total(),total);assert.equal(old.wet,wet);assert.equal(a.mem.get('dry-eye.v1.best'),best);
 assert.ok(a.starPos());a.openDialog('pause');a.showDemo();a.run(2);a.finishDemo();assert.equal(a.state(),old)
});
test('Скрытие вкладки во время показа ставит исходную игру на паузу',()=>{
 const a=make();a.cast(0,0);a.run(2);a.openDialog('help');a.showDemo();a.run(8);
 a.doc.hidden=true;a.events['doc.visibilitychange']();assert.ok(a.state().paused&&!a.state().demo);
 assert.equal(a.total(),2);assert.ok(a.nodes.dialog.open)
});
test('Встроенная озвучка содержит 15 фраз. Выключатели голоса и общего звука работают независимо',async()=>{
 const played=[];let decoded=0,stops=0;
 class AudioContext {
  constructor(){this.state='running'}
  decodeAudioData(data){decoded++;assert.ok(data.byteLength>150000);return Promise.resolve({})}
  createBufferSource(){return {connect:n=>n,stop(){stops++},start(...args){played.push(args)}}}
  createGain(){return {gain:{},connect(){}}}
  suspend(){return Promise.resolve()}
 }
 const a=make(AudioContext);a.startAudio();await a.voiceReady();
 let offset=0;assert.equal(Object.keys(a.clips).length,15);
 for(const [k,[start,dur,phrase]] of Object.entries(a.clips)){
  assert.ok(Math.abs(start-offset)<.00002&&dur>.6);offset=start+dur;
  assert.match(phrase,/[а-яё]/i);a.playVoice(k);assert.deepEqual(played.at(-1),[0,start,dur])
 }
 assert.equal(decoded,1);assert.ok(offset<26.4);assert.equal(stops,14);
 a.nodes.speech.onclick();a.playVoice('urgent');assert.equal(played.length,15);assert.equal(stops,15);
 assert.equal(a.mem.get('dry-eye.v1.voice'),'off');a.nodes.speech.onclick();assert.equal(played.length,16);
 a.nodes.sound.onclick();a.playVoice('urgent');assert.equal(played.length,16);
 assert.equal(a.mem.get('dry-eye.v1.sound'),'off')
});

// Приключение. Горячие клавиши и касания проходят через те же обработчики, что и на странице.
function tap(a,i,x=0,y=0){
 const [X,Y]=a.facePoint(i,x,y);
 a.pointer('pointerdown',X,Y);a.pointer('pointerup',X,Y)
}
function key(a,code){
 a.events['window.keydown']({code,preventDefault(){}});a.events['window.keyup']({code})
}
function waitFor(a,predicate,limit=12){
 for(let i=0;i<limit*40;i++){if(predicate())return;a.tick(.025)}
 assert.ok(predicate(),'Ожидание истекло. Подсказка на поле — '+a.nodes.tip.textContent)
}
function beatStage(a,touch=false,skipBonuses=false){
 const g=a.state();
 if(!g.started)touch?tap(a,0):key(a,'Space');
 for(let guard=0;guard<20&&!g.won;guard++){
   waitFor(a,()=>g.quest||g.event||g.won);
   const q=g.quest;
   if(g.event){
     if(skipBonuses){waitFor(a,()=>!g.event);continue}
     if(g.event.type==='wind')key(a,'Digit4');
     else if(touch)tap(a,g.event.eye,...a.starPos());else key(a,'Space');
     a.run(.7);continue
   }
   if(q.kind==='stye'){
     for(let i=0;i<2;i++){
       waitFor(a,()=>a.greenBeat(q));a.nodes.blink.onclick();a.run(.8)
     }
   }else if(q.kind==='pink'){
     for(const s of q.spots){
       if(touch)tap(a,q.eyes[0],...a.pestPos(s,q.eyes[0]));
       else key(a,'Space');
       a.run(.055)
     }
     a.run(.75)
   }else{
     waitFor(a,()=>!a.waiting(q));
     a.nodes.charm.onclick();
     for(const i of q.eyes){
       if(touch)tap(a,i);else key(a,['KeyQ','KeyW','KeyE','KeyR'][i])
     }
   }
   assert.notEqual(g.quest,q,'Задание '+q.kind+' осталось на поле')
 }
 assert.equal(g.won,true);assert.equal(g.solved,a.hero().quests.length);
 a.run(1.7);assert.equal(a.nodes.dialog.open,true);assert.equal(a.nodes.nextLevel.hidden,false)
}
for(const [id,touch,skip] of [['касания и все бонусы',true,false],['клавиатура без бонусов',false,true]]){
 test('Вся кампания через игровые действия, '+id,()=>{
  const a=make(undefined,1,false);let prev=0;
  for(let level=1;level<=4;level++){
    const g=a.state();
    assert.equal(g.level,level);assert.equal(g.eyes.length,level);assert.equal(a.total(),prev);
    beatStage(a,touch,skip);prev=a.total();
    assert.equal(Number(a.mem.get('dry-eye.v1.stages')),(1<<level)-1);
    if(level===4)assert.equal(a.nodes.title.textContent,'Все герои спасены!');
    a.nodes.nextLevel.onclick()
  }
  assert.equal(a.total(),0);assert.equal(a.state().level,1);assert.ok(prev>1400)
 })
}
test('Ввод попадает в нужный глаз, в том числе при отражении левого века',()=>{
 for(let level=1;level<=4;level++){
  const a=make(undefined,level,false);
  for(let i=0;i<level;i++){
   for(const x of [-286,0,280]){
    const p=a.facePoint(i,x,-32),u=a.localPoint(i,...p);
    assert.ok(Math.abs(u[0]-x)<1e-6&&Math.abs(u[1]+32)<1e-6);
    assert.equal(a.eyeAt(...p),i)
   }
  }
 }
});
test('Капля меняет влагу только одного глаза. Самая низкая шкала задаёт таймер',()=>{
 const a=make(undefined,4,false),g=a.state();g.wet=45;g.eyes[2].wet=27;
 tap(a,1);a.run(.6);assert.ok(g.eyes[1].wet>62&&g.eyes[0].wet<45);
 assert.equal(a.nodes.clock.textContent,'1:21');tap(a,2);a.run(.7);assert.ok(g.wet>44);
 g.eyes[3].wet=.01;a.run(.08);assert.equal(g.over,true);assert.equal(g.won,false);
 a.nodes.again.onclick();assert.equal(a.state().level,4);assert.ok(!a.state().started)
});
test('Ячмень принимает одно моргание за зелёный сигнал. Ранний клик и автоматическое моргание не дают победу',()=>{
 const a=make(undefined,2,false),g=a.state();tap(a,0);a.run(2.58);
 assert.equal(g.quest.kind,'stye');a.safeBlink();assert.equal(g.quest.step,0);
 a.run(.9);a.safeBlink();assert.equal(g.quest.step,1);a.run(.69);a.safeBlink();
 assert.equal(g.quest.step,1);a.run(13);assert.equal(g.quest.step,1);
 waitFor(a,()=>a.greenBeat(g.quest));a.safeBlink();assert.equal(g.solved,1)
});
test('После отмены летящих капель маской все вредины снова доступны',()=>{
 const a=make(undefined,1,false),g=a.state();key(a,'Space');a.run(3);
 const q=g.quest;tap(a,0,...a.pestPos(q.spots[0],0));
 assert.equal(q.spots[0].pending,true);a.choose(2);a.run(4);
 assert.ok(!q.spots[0].pending&&!q.spots[0].hit);
 for(const s of q.spots)tap(a,0,...a.pestPos(s,0));
 a.run(.8);assert.equal(g.solved,1)
});
test('Кристаллы не исчезают от капель и неверных касаний. Верный глаз тратит один заряд',()=>{
 const a=make(undefined,2,false),g=a.state();g.started=true;g.solved=2;a.beginQuest();
 assert.equal(g.quest.kind,'ice');const start=g.charms;
 tap(a,0);a.run(.7);assert.equal(g.quest.step,0);a.choose(4);tap(a,1);assert.equal(g.charms,start);
 tap(a,0);assert.equal(g.charms,start-1);tap(a,1);assert.equal(g.charms,start-2);assert.ok(g.won)
});
test('Затмение показывает все четыре глаза. Ошибка включает подсказку без потери заряда',()=>{
 const a=make(undefined,4,false),g=a.state();g.started=true;g.solved=3;a.beginQuest();a.choose(4);
 const q=g.quest,stock=g.charms;assert.equal(new Set(q.eyes).size,4);
 tap(a,q.eyes[0]);assert.equal(q.step,0);a.run(4.1);tap(a,q.eyes[1]);
 assert.equal(q.assist,true);assert.equal(q.step,0);assert.equal(g.charms,stock);assert.ok(a.waiting(q));
 a.run(4.2);tap(a,q.eyes[0]);assert.equal(q.step,1);
 a.nodes.repeat.onclick();assert.equal(q.step,0);a.run(4);
 q.eyes.forEach(i=>tap(a,i));assert.equal(g.charms,stock-1);assert.equal(g.won,true);
 a.run(2);assert.equal(a.nodes.title.textContent,'Квазар спасён!');assert.equal(a.mem.get('dry-eye.v1.stages'),'8')
});
test('Карта и демо замораживают текущее задание и позволяют войти в свободную игру',()=>{
 const a=make(undefined,3,false),g=a.state();a.safeBlink();a.run(4.3);
 const q=g.quest,wet=g.wet;a.nodes.route.onclick();a.run(25);a.nodes.resume.onclick();
 assert.equal(g.wet,wet);assert.equal(g.quest,q);a.openDialog('help');a.showDemo();a.run(18);
 assert.equal(a.state(),g);assert.equal(a.state().quest,q);assert.equal(a.state().level,3);
 a.nodes.route.onclick();a.nodes.free.onclick();assert.equal(a.state().level,3);assert.equal(a.state().free,true);
 a.safeBlink();a.run(26);assert.equal(a.state().quest,null);a.nodes.route.onclick();a.nodes.face4.onclick();
 assert.equal(a.state().level,4);assert.equal(a.state().free,false);assert.equal(a.mem.get('dry-eye.v1.stages'),undefined)
});
test('Тяжёлое задание на четырёх глазах не сокращает 300 секунд до нуля',()=>{
 const a=make(undefined,4,false);tap(a,0);a.advance(270000);
 assert.equal(a.state().mood,'raisin');assert.equal(a.nodes.clock.textContent,'0:30');
 a.advance(300000);assert.equal(a.state().over,true);assert.equal(a.total(),300)
});
test('Через 30 секунд появляется лёд. Забылочка возвращает прежнее число попаданий и не даёт замёрзнуть повторно',()=>{
 const a=make(undefined,1,false),g=a.state();tap(a,0);a.run(2.6);
 const q=g.quest;tap(a,0,...a.pestPos(q.spots[0],0));a.run(21);assert.ok(q.warned);
 assert.match(a.nodes.questName.textContent,/До льда/);a.run(9.3);assert.equal(g.quest.frost,q);
 assert.equal(g.solved,0);assert.ok(g.quest.kind==='ice');
 a.choose(4);tap(a,0);assert.equal(g.quest,q);assert.equal(g.thawed,1);assert.equal(g.charms,0);
 assert.equal(q.spots.filter(s=>s.hit).length,1);a.run(40);assert.equal(g.quest,q);
 key(a,'Space');key(a,'Space');a.run(.9);assert.equal(g.solved,1);assert.equal(g.charms,1)
});
test('Маска откладывает обледенение, а первое успешное моргание сохраняется после разморозки',()=>{
 const a=make(undefined,2,false),g=a.state();a.safeBlink();a.run(3.7);a.safeBlink();
 const q=g.quest;assert.equal(q.step,1);a.choose(2);a.run(29);assert.equal(g.quest,q);
 a.run(4);assert.equal(g.quest.frost,q);a.choose(4);tap(a,1);assert.equal(g.quest,q);
 assert.equal(q.step,1);a.run(1.21);a.safeBlink();assert.equal(g.solved,1)
});
