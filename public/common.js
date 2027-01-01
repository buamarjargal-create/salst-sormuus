/* biologybyamra — ерөнхий туслах функцууд */
(function(){
var W=window;
W.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
W.fmt=function(ms){ms=Math.max(0,Math.ceil(ms/1000));var m=Math.floor(ms/60),s=ms%60;return (m<10?'0':'')+m+':'+(s<10?'0':'')+s};
W.dna=function(sz){sz=sz||30;return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 3c0 8 16 8 16 13S8 21 8 29M24 3c0 8-16 8-16 13s16 5 16 13" fill="none" stroke="#b79df0" stroke-width="2.4" stroke-linecap="round"/><path d="M11 8h10M9.5 16h13M11 24h10" stroke="#f5a3c7" stroke-width="2" stroke-linecap="round"/></svg>'};
W.toast=function(msg,kind){var t=document.createElement('div');t.className='toast '+(kind||'');t.setAttribute('role','status');t.textContent=msg;document.body.appendChild(t);setTimeout(function(){t.remove()},kind==='bad'?4200:2600)};
W.api=function(url,opt){opt=opt||{};var h={'Content-Type':'application/json'};if(opt.token)h['x-token']=opt.token;
  var ac=W.AbortController?new AbortController():null,tm=ac?setTimeout(function(){ac.abort()},15000):null; // хариу ирэхгүй гацахаас сэргийлнэ
  return fetch(url,{method:opt.method||(opt.body?'POST':'GET'),headers:h,body:opt.body?JSON.stringify(opt.body):undefined,credentials:'same-origin',signal:ac?ac.signal:undefined}).then(function(r){clearTimeout(tm);return r.json().catch(function(){return {ok:false,err:'Серверийн хариу буруу байна.'}}).then(function(j){j._status=r.status;return j})},function(e){clearTimeout(tm);throw e})};
/* Сайт (Render үнэгүй) хичээлийн дундуур унтахгүй байлгах: хуудас нээлттэй үед 4 минут тутам жижиг хүсэлт илгээнэ */
setInterval(function(){try{fetch('/api/public',{cache:'no-store'}).catch(function(){})}catch(e){}},240000);
W.graphSVG=function(g){
  if(!g||!g.series||!g.series.length)return '';
  var w=520,h=290,L=56,R=16,T=34,B=52,xs=[],ymax=0,xmin=1e9,xmax=-1e9;
  g.series.forEach(function(s){s.points.forEach(function(p){if(xs.indexOf(p[0])<0)xs.push(p[0]);ymax=Math.max(ymax,p[1]);xmin=Math.min(xmin,p[0]);xmax=Math.max(xmax,p[0])})});
  xs.sort(function(a,b){return a-b});if(xmax===xmin)xmax=xmin+1;
  var raw=(ymax||1)/5,pw=Math.pow(10,Math.floor(Math.log10(raw))),fr=raw/pw,yt=(fr<=1?1:fr<=2?2:fr<=5?5:10)*pw;var top=Math.ceil(ymax/yt)*yt||1;var cols=['#9d7fe0','#f08fb5','#e8b94a','#7fc4a4'];
  var X=function(x){return L+(x-xmin)/(xmax-xmin)*(w-L-R)},Y=function(y){return h-B-(y/top)*(h-B-T)};
  var o='<svg class="graph" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(g.title||'График')+'" xmlns="http://www.w3.org/2000/svg" font-family="Nunito,ui-rounded,system-ui,Arial,sans-serif">';
  o+='<text x="'+w/2+'" y="20" text-anchor="middle" font-size="14" font-weight="700" fill="#4a3a5c">'+esc(g.title||'')+'</text>';
  for(var v=0;v<=top+1e-9;v+=yt){var yy=Y(v);o+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="#efe6f7"/><text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="#8a7a9c">'+(Math.round(v*100)/100)+'</text>'}
  var skip=Math.ceil(xs.length/9);xs.forEach(function(x,i){if(i%skip)return;var xx=X(x);o+='<line x1="'+xx+'" x2="'+xx+'" y1="'+(h-B)+'" y2="'+(h-B+4)+'" stroke="#b9a9cc"/><text x="'+xx+'" y="'+(h-B+17)+'" text-anchor="middle" font-size="11" fill="#8a7a9c">'+x+'</text>'});
  o+='<line x1="'+L+'" x2="'+L+'" y1="'+T+'" y2="'+(h-B)+'" stroke="#b9a9cc"/><line x1="'+L+'" x2="'+(w-R)+'" y1="'+(h-B)+'" y2="'+(h-B)+'" stroke="#b9a9cc"/>';
  o+='<text x="'+(L+(w-L-R)/2)+'" y="'+(h-18)+'" text-anchor="middle" font-size="12" font-weight="600" fill="#5b4a6e">'+esc(g.xlabel||'')+'</text>';
  o+='<text transform="translate(14 '+(T+(h-B-T)/2)+') rotate(-90)" text-anchor="middle" font-size="12" font-weight="600" fill="#5b4a6e">'+esc(g.ylabel||'')+'</text>';
  g.series.forEach(function(s,k){var c=cols[k%4];var pts=s.points.slice().sort(function(a,b){return a[0]-b[0]});o+='<polyline fill="none" stroke="'+c+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+pts.map(function(p){return X(p[0])+','+Y(p[1])}).join(' ')+'"/>';pts.forEach(function(p){o+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="3.6" fill="'+c+'"/>'})});
  if(g.series.length>1){g.series.forEach(function(s,k){var lx=L+12,ly=T+12+k*16;o+='<rect x="'+lx+'" y="'+(ly-8)+'" width="12" height="4" fill="'+cols[k%4]+'"/><text x="'+(lx+18)+'" y="'+(ly-3)+'" font-size="11.5" fill="#4a3a5c">'+esc(s.name)+'</text>'})}
  return o+'</svg>'};
W.describeAnswer=function(q,a){try{
  if(q.type==='mcq'||q.type==='multi'){var m={};(q.options||[]).forEach(function(o){m[o.i]=o.text});return q.type==='mcq'?m[a.i]:a.arr.slice().sort(function(x,y){return x-y}).map(function(i){return m[i]}).join(' • ')}
  if(q.type==='tf')return a.v?'Үнэн':'Худал';
  if(q.type==='order'){var t={};q.items.forEach(function(o){t[o.i]=o.text});return a.arr.map(function(i,k){return (k+1)+'. '+t[i]}).join(' ')}
  if(q.type==='match'){var r={};q.rights.forEach(function(o){r[o.i]=o.text});return a.arr.map(function(ri,k){return q.lefts[k]+' ⇒ '+r[ri]}).join(' • ')}
  if(q.type==='short')return a.text}catch(e){}return ''};

W.connectWS=function(qs,h){var ws,delay=800,stopped=false,last=Date.now(),api={close:function(){stopped=true;try{ws.close()}catch(e){}}};
  function open(){var u=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?'+qs();try{ws=new WebSocket(u)}catch(e){setTimeout(open,delay);return}
    ws.onopen=function(){delay=800;last=Date.now();h.open&&h.open()};
    ws.onmessage=function(m){last=Date.now();var j;try{j=JSON.parse(m.data)}catch(e){return}if(j.e==='denied'){stopped=true;h.denied&&h.denied();return}h.msg&&h.msg(j.e,j.d)};
    ws.onclose=function(){h.close&&h.close();if(!stopped){setTimeout(open,delay);delay=Math.min(Math.round(delay*1.6),4000)}};
    ws.onerror=function(){try{ws.close()}catch(e){}}}
  open();setInterval(function(){if(ws&&ws.readyState===1&&Date.now()-last>20000){try{ws.close()}catch(e){}}},5000);return api};
})();

document.addEventListener('DOMContentLoaded', function () { document.querySelectorAll('[data-dna]').forEach(function (el) { el.innerHTML = dna(+el.getAttribute('data-dna') || 30); }); });


/* ---------- наалт зураг ---------- */
var STK={happy:['tongue','dance','egg'],sad:['strawberry','black','bread'],wait:['bread','egg','mouse2','tongue','dance','strawberry','orange'],science:['lab','flask','atom','mol','plant','dna','mouse'],cheer:['dance','tongue','bubble'],team:['purple','blue','green','orange'],all:['atom','black','blue','bread','bubble','dance','dna','egg','flask','green','lab','mol','mouse','mouse2','orange','pencil','plant','purple','strawberry','tongue']};
var TEAMIMG={1:'purple',2:'blue',3:'green',4:'orange'};
function hashStr(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pick(group,seed){var a=STK[group]||STK.all;return a[hashStr(seed==null?Math.random():seed)%a.length]}
function stk(n,w,cls,st){return '<img class="sticker '+(cls||'')+'" src="/img/'+n+'.png" width="'+(w||80)+'" alt="" loading="lazy"'+(st?' style="'+st+'"':'')+'>'}
/* ---------- хөөрхөн үгс ---------- */
var CUTE={
  wait:['Найзуудаа хүлээж байна… 🌸','Сормуус халаагаа хийж байна 🧹','Нэг гүнзгий амьсгаа аваад бэлд ✨','Өнөөдөр бид хамтдаа гялалзана 💖','Субстрат ба энзим уулзахад бэлэн 🧬','Багийнхаа хүмүүстэй инээмсэглэж үз 🌷','Хамгийн хөөрхөн баг хэн бол оо? 🍓','Чи чадна, багш чамд итгэж байна 🫶','Санаа зоволгүй, алдаа бол суралцах алхам 🌼','Жижигхэн ДНХ-ууд бүжиглэж байна 💃'],
  right:['Гайхалтай! ✨','Яг зөв! 🌸','Ухаалаг байна! 💖','Сайхан! 🎀','Төгс хариулт! 🌷','Баг чинь бахархаж байна! 🍓'],
  wrong:['Зүгээр дээ, дараагийнх чинь болно 🌷','Алдаанаас л суралцдаг юм шүү 🍓','Тайлбарыг нь хамт уншъя 🌼','Одоо мэддэг болчихлоо ✨'],
  team:['Хамтдаа бодоцгооё 💬','Нэг нэгнийхээ санааг сонс 🌸','Хамгийн сайн үндэслэлийг сонго ✨','Баг бол хүч 💪'],
  done:['Та нар гайхалтай байлаа! 💖','Хамтдаа маш сайн ажилласан 🎀','Сормуус та нарыг сайхан харж байна 🫁','Ямар ухаалаг баг вэ! 🌷']
};
function cutePick(k,seed){var a=CUTE[k]||CUTE.wait;return a[hashStr(seed==null?Math.random():seed)%a.length]}
/* ---------- диаграмм (SVG/HTML string) ---------- */
var CH={pink:'#f5a8c8',lilac:'#b9a3ec',butter:'#f6d56f',mint:'#a9dcc0',peach:'#ffc9a8',sky:'#a9cdf2',rose:'#f19aa6',track:'#f1e9f8',ink:'#4a3a5c'};
var TEAMCOL={1:'#b9a3ec',2:'#a9cdf2',3:'#a9dcc0',4:'#ffc9a8'};
var Charts={
  // donut: items [{label,value,color}], opt {center,sub,size}
  donut:function(items,opt){opt=opt||{};var sz=opt.size||200,r=sz*0.36,sw=sz*0.17,c=2*Math.PI*r,tot=items.reduce(function(a,b){return a+(+b.value||0)},0)||1,off=0;
    var o='<svg class="chart donut" viewBox="0 0 '+sz+' '+sz+'" width="'+sz+'" height="'+sz+'" role="img" aria-label="'+esc(opt.label||'Диаграмм')+'"><circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="'+CH.track+'" stroke-width="'+sw+'"/>';
    items.forEach(function(it){var v=(+it.value||0);if(v<=0)return;var len=v/tot*c;o+='<circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="'+it.color+'" stroke-width="'+sw+'" stroke-dasharray="'+Math.max(0,len-3)+' '+(c-len+3)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 '+sz/2+' '+sz/2+')" stroke-linecap="round"/>';off+=len});
    o+='<text x="'+sz/2+'" y="'+(sz/2+(opt.sub?2:8))+'" text-anchor="middle" font-size="'+sz*0.15+'" font-weight="800" fill="'+CH.ink+'" font-family="Nunito,ui-rounded,system-ui,sans-serif">'+esc(opt.center==null?tot:opt.center)+'</text>';
    if(opt.sub)o+='<text x="'+sz/2+'" y="'+(sz/2+sz*0.11)+'" text-anchor="middle" font-size="'+sz*0.07+'" fill="#8a7a9c" font-family="Nunito,ui-rounded,system-ui,sans-serif">'+esc(opt.sub)+'</text>';
    return o+'</svg>'},
  legend:function(items){return '<div class="legend">'+items.map(function(it){return '<span><i style="background:'+it.color+'"></i>'+esc(it.label)+(it.value!=null?' <b>'+esc(it.value)+'</b>':'')+'</span>'}).join('')+'</div>'},
  // хэвтээ мөр: items [{label,value,max?,color,mark?}]
  hbars:function(items,opt){opt=opt||{};var mx=opt.max||Math.max.apply(null,items.map(function(i){return i.value}).concat([1]));
    return '<div class="hbars">'+items.map(function(it){var p=Math.max(0,Math.min(100,it.value/mx*100));return '<div class="hb'+(it.mark?' mark':'')+'"><div class="hb-l">'+esc(it.label)+'</div><div class="hb-t"><div class="hb-f" style="width:'+p+'%;background:'+(it.color||CH.lilac)+'"></div></div><div class="hb-v">'+esc(it.text!=null?it.text:it.value)+'</div></div>'}).join('')+'</div>'},
  // босоо капсул багана (лавлагаа дахь Total Sales Overview шиг): items [{label,value,color}]
  columns:function(items,opt){opt=opt||{};var mx=opt.max||Math.max.apply(null,items.map(function(i){return i.value}).concat([1]));var h=opt.height||190;
    return '<div class="cols" style="height:'+h+'px">'+items.map(function(it){var p=Math.max(4,it.value/mx*100);return '<div class="col"><div class="col-track"><div class="col-fill hatch" style="height:'+p+'%;background-color:'+(it.color||CH.pink)+'"><span class="col-v">'+esc(it.text!=null?it.text:it.value)+'</span></div></div><div class="col-l">'+esc(it.label)+'</div></div>'}).join('')+'</div>'},
  // багуудын шатлал бүрийн оноо: rows [{name,color,stages:[0,s1,s2,s3,s4],score}]
  names:[],
  stacked:function(rows){var cs=[CH.lilac,CH.mint,CH.butter,CH.peach,CH.sky],nm=Charts.names.length?Charts.names:['1-р шат','2-р шат','3-р шат','4-р шат'],ks=nm.map(function(_,i){return i+1});var mx=Math.max.apply(null,rows.map(function(r){return r.score}).concat([1]));
    return '<div class="stackw">'+rows.map(function(r){var v=function(k){return Math.max(0,+r.stages[k]||0)},tot=ks.reduce(function(a,k){return a+v(k)},0)||1;return '<div class="sk"><div class="sk-l"><span class="sk-dot" style="background:'+r.color+'"></span>'+esc(r.name)+'</div><div class="sk-t" style="width:'+Math.max(8,r.score/mx*100)+'%">'+ks.map(function(k,i){var x=v(k);return x?'<div class="sk-s" style="flex:'+x+';background:'+cs[i%5]+'" title="'+esc(nm[i])+': '+x+'">'+(x/tot>0.12?Math.round(x*10)/10:'')+'</div>':''}).join('')+'</div><div class="sk-v">'+r.score+'</div></div>'}).join('')+'<div class="legend">'+nm.map(function(n,i){return '<span><i style="background:'+cs[i%5]+'"></i>'+(i+1)+' '+esc(n)+'</span>'}).join('')+'</div></div>'},
  // асуултын хариултын тархалт (dist объект серверээс)
  dist:function(d){if(!d)return '';var items=[];if(d.opts&&d.opts.length){var L='АБВГДЕЖЗ';return Charts.hbars(d.opts.map(function(o,i){return {label:L[i]+') '+o.text,value:o.n,color:o.correct?CH.mint:CH.lilac,text:o.n+' · '+(d.answered?Math.round(o.n/d.answered*100):0)+'%',mark:o.correct}}),{max:Math.max(d.answered,1)})}
    var none=Math.max(0,d.total-d.answered);return Charts.donut([{label:'Зөв',value:d.correct,color:CH.mint},{label:'Хэсэгчлэн',value:d.partial||0,color:CH.butter},{label:'Буруу',value:d.wrong,color:CH.rose},{label:'Хариулаагүй',value:none,color:CH.track}],{center:d.answered?Math.round(d.correct/d.answered*100)+'%':'–',sub:'зөв',size:150})+Charts.legend([{label:'Зөв',value:d.correct,color:CH.mint},{label:'Буруу',value:d.wrong,color:CH.rose},{label:'Хариулаагүй',value:none,color:CH.track}])}
};

/* ---------- тоглоомын дүрслэл: вирус, аяны зураг ---------- */
function virusSVG(hp,dead,w){
  var c=dead?'#c9c2d3':hp>60?'#e98db6':hp>30?'#f0a45c':'#e7c34f',d=dead?'#a79db6':hp>60?'#c75f92':hp>30?'#cc7a2f':'#b8932a',sp='';
  for(var i=0;i<12;i++){var a=i*30*Math.PI/180,x1=100+52*Math.cos(a),y1=100+52*Math.sin(a),x2=100+78*Math.cos(a),y2=100+78*Math.sin(a);sp+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+d+'" stroke-width="6" stroke-linecap="round"/><circle cx="'+x2.toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="8" fill="'+d+'"/>'}
  var face=dead?'<path d="M76 84l14 14M90 84l-14 14M110 84l14 14M124 84l-14 14" stroke="#5b4472" stroke-width="5" stroke-linecap="round"/><path d="M84 124q16-12 32 0" fill="none" stroke="#5b4472" stroke-width="5" stroke-linecap="round"/>'
    :'<path d="M70 78l22 9M130 78l-22 9" stroke="#5b4472" stroke-width="5" stroke-linecap="round"/><circle cx="83" cy="95" r="7" fill="#5b4472"/><circle cx="117" cy="95" r="7" fill="#5b4472"/>'+(hp>30?'<path d="M80 118q20 16 40 0z" fill="#5b4472"/>':'<path d="M82 126q9-10 18 0t18 0" fill="none" stroke="#5b4472" stroke-width="5" stroke-linecap="round"/>');
  return '<svg class="virus'+(dead?' dead':'')+'" viewBox="0 0 200 200" width="'+(w||120)+'" height="'+(w||120)+'" role="img" aria-label="Вирус, ами '+hp+' хувь">'+sp+'<circle cx="100" cy="100" r="56" fill="'+c+'"/><circle cx="78" cy="68" r="7" fill="#fff" opacity=".45"/>'+face+'</svg>';
}
function virusBlock(g,w){
  return '<div class="gv"><div class="gvi">'+virusSVG(g.hp,g.dead,w)+'</div><div class="gvt"><div class="gvh">'+(g.dead?'🎉 Вирус ялагдлаа!':'🦠 Вирусын ами: '+g.hp+'%')+'</div><div class="hpbar"><i style="width:'+g.hp+'%;background:'+(g.hp>60?'#e98db6':g.hp>30?'#f0a45c':'#e7c34f')+'"></i></div><div class="gvl">'+g.teams.map(function(t){return '<span class="gvc" style="--tc:'+TEAMCOL[t.team]+'">'+esc(t.name)+': <b>'+t.hits+'</b> цохилт'+(t.fire?' 🔥'+t.fire:'')+'</span>'}).join('')+'</div></div></div>';
}
function journeyBlock(g,stages,me){
  var n=stages.length||5,P=function(p){p=Math.max(0,Math.min(1,p));return [34+532*p,96+40*Math.sin(p*Math.PI*2.5)]},d='';
  for(var i=0;i<=60;i++){var q=P(i/60);d+=(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}
  var o='<svg class="jmap" viewBox="0 0 600 190" role="img" aria-label="Багуудын аяны зураг"><path d="'+d+'" fill="none" stroke="#d9cbf5" stroke-width="22" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>';
  for(var k=0;k<=n;k++){var s=P(k/n);o+='<circle cx="'+s[0].toFixed(1)+'" cy="'+s[1].toFixed(1)+'" r="'+(k===n?17:14)+'" fill="'+(k===0?'#fff':k===n?'#f6d56f':'#fff')+'" stroke="#9d85dc" stroke-width="3"/><text x="'+s[0].toFixed(1)+'" y="'+(s[1]+6).toFixed(1)+'" text-anchor="middle" font-size="16" font-weight="900" fill="#5b4472">'+(k===0?'▶':k===n?'🏁':k)+'</text>'}
  var off={1:[-14,-44],2:[14,-44],3:[-14,16],4:[14,16]};
  g.teams.forEach(function(t){var s=P(t.pos/100),w=me===t.team?40:32,f=off[t.team];o+='<g class="jtok"><circle cx="'+(s[0]+f[0]).toFixed(1)+'" cy="'+(s[1]+f[1]+14).toFixed(1)+'" r="'+(w/2+1)+'" fill="'+TEAMCOL[t.team]+'" stroke="'+(me===t.team?'#5b4472':'#fff')+'" stroke-width="3"/><image href="/img/'+TEAMIMG[t.team]+'.png" x="'+(s[0]+f[0]-w*.4).toFixed(1)+'" y="'+(s[1]+f[1]+14-w*.4).toFixed(1)+'" width="'+(w*.8)+'" height="'+(w*.8)+'"/></g>'});
  return o+'</svg><div class="gvl">'+g.teams.slice().sort(function(a,b){return b.pos-a.pos}).map(function(t){return '<span class="gvc'+(me===t.team?' me':'')+'" style="--tc:'+TEAMCOL[t.team]+'">'+esc(t.name)+': <b>'+t.pos+'%</b>'+(t.fire?' 🔥'+t.fire:'')+'</span>'}).join('')+'</div>';
}
function fireLine(g){var f=g.teams.filter(function(t){return t.fire});return f.length?'<div class="gvl">'+f.map(function(t){return '<span class="gvc" style="--tc:'+TEAMCOL[t.team]+'">🔥 '+esc(t.name)+': <b>'+t.fire+'</b> сурагч галтай</span>'}).join('')+'</div>':''}
function gameBlock(g,stages,me,w){if(!g)return '';return g.mode==='virus'?virusBlock(g,w):g.mode==='journey'?journeyBlock(g,stages,me):fireLine(g)}
