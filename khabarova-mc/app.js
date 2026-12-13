(function(){
  'use strict';
  var el = function(id){return document.getElementById(id)};
  var q = el('q'), rows = Array.from(document.querySelectorAll('details'));
  var buttons = Array.from(document.querySelectorAll('[data-cat]'));
  function normalize(s){return s.toLowerCase().replace(/ё/g,'е').trim()}
  function update(cat){
    var words = normalize(q.value).split(/\s+/), found = 0;
    rows.forEach(function(row){
      var text = normalize(row.querySelector('summary span').textContent+' '+row.dataset.alias);
      row.open = false;
      row.hidden = (cat !== 'all' && row.dataset.k !== cat) || !words.every(function(w){return text.indexOf(w)!==-1});
      if(!row.hidden) found++;
    });
    buttons.forEach(function(btn){btn.setAttribute('aria-pressed',String(btn.dataset.cat===cat))});
    el('clear').hidden = !q.value;
    el('count').textContent = 'Услуги: '+found+' из '+rows.length;
    el('empty').hidden = found>0;
    document.querySelector('.catalog').hidden = !found;
  }
  function reset(){q.value='';update('all');q.focus()}
  el('reset').onclick = el('clear').onclick = reset;
  q.oninput = function(){update('all')};
  q.onkeydown = function(e){
    if(e.key==='Escape'){e.preventDefault();reset()}
    if(e.key==='Enter' && !e.isComposing){
      e.preventDefault();
      (document.querySelector('details:not([hidden]) summary')||el('reset')).focus();
    }
  };
  buttons.forEach(function(btn){btn.onclick=function(){q.value='';update(btn.dataset.cat)}});
  update('all');el('tools').hidden=false;
})();
