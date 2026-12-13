const byId=id=>document.getElementById(id);
const cats=[...document.querySelectorAll('[data-cat]')], rooms=[...document.querySelectorAll('.r')];
const ticket=byId('ticket'),statusLine=byId('status');
let category=null,room=null;
function refresh(){
  cats.forEach(b=>b.setAttribute('aria-pressed',String(b===category)));
  rooms.forEach(b=>{
    b.setAttribute('aria-pressed',String(b===room));
    b.querySelector('.arrow').textContent=b===room?'✓':'↗';
  });
  const alternate=room===rooms[1];
  document.querySelector('.header-phone small').textContent=alternate?'Б-р Энтузиастов':'Советская';
  document.querySelector('.header-phone').lastChild.textContent=alternate?'42-23-23':'25-04-04';
  ticket.hidden=!(category&&room);
  if(!category){statusLine.textContent=room?'Класс выбран. Теперь выберите категорию.':'Начните с категории или выберите удобный класс.';return}
  const letter=category.dataset.cat;
  statusLine.textContent='Категория '+letter+(room?' · '+room.querySelector('b').textContent:'. Теперь выберите класс.');
  if(!room)return;
  const first=room===rooms[0];
  byId('badge').textContent='Категория '+letter;
  byId('result').textContent=room.querySelector('b').textContent;
  byId('address').textContent=first?'Тамбов, ул. Советская, д. 194 № 4, офис 418 · 25‑04‑04':'Тамбов, бульвар Энтузиастов, д. 1А/1 · 42‑23‑23';
  byId('question').textContent='Здравствуйте! Есть ли '+(first?'на Советской':'на бульваре Энтузиастов')+' набор на категорию '+letter+'? Когда стартует ближайшая группа и сколько стоит весь курс с учётом обязательных платежей?';
  ticket.focus({preventScroll:true});
  ticket.scrollIntoView({block:'nearest'});
}
cats.forEach(b=>b.onclick=()=>{category=b;refresh()});
rooms.forEach(b=>b.onclick=()=>{room=b;refresh()});
function edit(){
  (category||cats[0]).focus({preventScroll:true});
  byId('choices').scrollIntoView({block:'start'});
}
byId('edit').onclick=edit;
byId('reset').onclick=()=>{category=room=null;refresh();edit()};
ticket.hidden=true;
byId('choices').hidden=byId('actions').hidden=false;
