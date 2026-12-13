'use strict';
const byId=id=>document.getElementById(id);
const tiles=[...document.querySelectorAll('.tile')];
const area=byId('area'),edges=byId('edges'),error=byId('error');
let selected=0;
const fmt=n=>(n/100).toLocaleString('ru-RU',{maximumFractionDigits:2});
function parseField(field,required){
  const raw=field.value.trim();
  if(!raw&&!required)return 0;
  if(!/^\d{1,4}(?:[.,]\d{1,2})?$/.test(raw))return null;
  const [whole,fraction='']=raw.split(/[.,]/);
  const number=Number(whole)*100+Number(fraction.padEnd(2,'0'));
  return number||!required?number:null;
}
function update(){
  const wall=parseField(area,true),edge=parseField(edges,false);
  const size=selected?50:25;
  tiles.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===selected)));
  byId('series').textContent=tiles[selected].querySelector('b').textContent+' · '+fmt(size)+' м² / пачка';
  area.setAttribute('aria-invalid',String(wall===null));edges.setAttribute('aria-invalid',String(edge===null));
  const invalid=wall===null||edge===null;
  error.hidden=!invalid;
  error.textContent=wall===null?'Площадь: от 0,01 до 9999,99 м², до двух знаков после запятой.':edge===null?'Длина углов: от 0 до 9999,99 пог. м или оставьте поле пустым.':'';
  if(invalid){byId('packs').textContent='Нет расчёта';byId('coverage').textContent='';byId('extra').textContent='Проверьте размеры.';return}
  const n=Math.ceil(wall/size),m=n%100,k=n%10,delta=n*size-wall;
  byId('packs').textContent=n+' '+(m>=11&&m<=14?'пачек':k===1?'пачка':k>=2&&k<=4?'пачки':'пачек');
  byId('coverage').textContent=fmt(n*size)+' м²';
  byId('extra').textContent=(delta?'Сверх площади: '+fmt(delta)+' м²':'Ровно по площади')+' · '+(edge?'Углы: '+fmt(edge)+' пог. м':'Без углов');
}
function sample(tile,slate){
  const svg=tile.querySelector('.art');
  let seed=slate?315:19;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const draw=(name,attrs,parent=svg)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const k in attrs)el.setAttribute(k,attrs[k]);parent.append(el);return el;
  };
  const filter=draw('filter',{id:'mineral'+seed,x:0,y:0,width:'100%',height:'100%'});
  draw('feTurbulence',{type:'fractalNoise',baseFrequency:slate?'.06 .46':'.24 .32',numOctaves:3,stitchTiles:'stitch'},filter);
  draw('feColorMatrix',{type:'saturate',values:'0'},filter);
  const colours=slate?['#938771','#b5a68e','#756e5e','#b9ac96','#a79c8a','#c1b29d','#a19481']:['#9e5639','#b46947','#b85837','#c7805c','#b67555','#a04f34','#88462e'];
  draw('rect',{width:560,height:220,fill:slate?'#4f473d':'#dac8b1'});
  for(let y=-13,r=0;y<220;r++){
    const step=slate?21+Math.floor(rand()*21):44;
    for(let x=-90+(r%2)*82;x<560;){
      const run=slate?70+Math.floor(rand()*115):186;
      const w=run-(slate?2:6),h=step-(slate?2:6);
      const group=draw('g',{transform:'translate('+x+' '+y+')'});
      draw('rect',{x:0,y:0,width:w,height:h,rx:slate?1:4,fill:colours[Math.floor(rand()*colours.length)]},group);
      draw('path',{d:'M0 3L4 0H'+w+'L'+(w-10)+' 2L28 '+(2+rand()*5)+'Z',fill:'#fff6dc',opacity:.34},group);
      draw('path',{d:'M0 '+h+'H'+w+'V0L'+(w-5)+' '+(h-5)+'L20 '+(h-2-rand()*4)+'Z',fill:'#2b1711',opacity:.29},group);
      for(let j=0;j<(slate?7:4);j++){
        let left=rand()*w*.72,top=rand()*(h-5),len=rand()*(w-left);
        draw('path',{d:'M'+left+' '+top+'l'+len+' '+(rand()*4-2)+'l-'+len*.65+' '+(2+rand()*3)+'Z',fill:rand()<.5?'#251d14':'#fff4d7',opacity:.04+rand()*.16},group);
      }
      x+=run;
    }
    y+=step;
  }
  draw('rect',{width:560,height:220,filter:'url(#'+filter.id+')',opacity:.57,style:'mix-blend-mode:overlay'});
  const check=document.createElement('span');check.className='tick';check.setAttribute('aria-hidden','true');
  const icon=draw('svg',{viewBox:'0 0 20 20',width:18,height:18},check);
  draw('path',{d:'M3 10l5 5L17 5',fill:'none',stroke:'currentColor','stroke-width':2.5},icon);
  tile.append(check);
}
tiles.forEach((tile,i)=>{sample(tile,i);tile.addEventListener('click',()=>{selected=i;update()})});
for(const el of [area,edges])el.addEventListener('input',update);
byId('reset').addEventListener('click',()=>{area.value='5,1';edges.value='';selected=0;update();area.focus();area.select()});
update();byId('calculator').hidden=false;
