/* Public educational diagrams. All quantities in the experiment describe its synthetic circuit. */
(() => {
  'use strict';
  const steps = [
    ['引血端', '从人体进入体外管路', '沿引血管向右看，血液从人体端流向血泵。'],
    ['血泵', '血泵推动血液前进', '泵头持续挤压软管，让血液按箭头方向流向滤器。'],
    ['滤器', '血液沿中空纤维流动', '纤维壁构成半透膜。水和部分溶质可跨膜，血细胞保留在血液一侧。'],
    ['静脉壶', '观察回流侧', '离开滤器的血液经过静脉壶。设备可在回流侧监测液位、气泡等状态。'],
    ['回血端', '血液回到人体', '顺着下方箭头向左，血液从回血端返回人体，完成这一段体外循环。']
  ];
  const mechanisms = [
    ['水分跨膜', '压力差推动水分穿过膜。膜两侧的液体分别沿各自的空间流动。'],
    ['对流', '水分穿过膜时，携带一部分可透过的溶质。图中的水流箭头和小圆点一起移动。'],
    ['扩散', '以血液中某种小溶质浓度较高为例，它沿浓度梯度向透析液一侧净迁移。']
  ];
  const modes = {
    SCUF: ['以移除水分为主。滤出的液体进入废液袋。', '跨膜滤液'],
    CVVH: ['水分跨膜时携带可透过的溶质；置换液补入血路。图中以滤器后补入为例。', '跨膜滤液'],
    CVVHD: ['透析液经过膜外侧，小溶质主要沿浓度梯度扩散。流出滤器的透析液汇入废液。', '流出滤器的透析液和净超滤液'],
    CVVHDF: ['透析液经过膜外侧，同时置换液补入血路。扩散与对流都参与溶质清除。', '流出滤器的透析液和跨膜滤液']
  };
  const svg = (title, body, viewBox='0 0 600 285') =>
    '<svg class="lc-svg" viewBox="'+viewBox+'" role="img" aria-label="'+title+'">'+body+'</svg>';
  const label = (x,y,t,cls='') => '<text x="'+x+'" y="'+y+'" text-anchor="middle" class="'+cls+'">'+t+'</text>';
  function defs() {
    return '<defs>'+['blood','back','teal','gold','blue','off'].map(k=>'<marker id="lc-'+k+'" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="3.4" markerHeight="3.4" orient="auto"><path class="lc-fill-'+k+'" d="M0 0 8 4 0 8 2 4Z"/></marker>').join('')+'</defs>';
  }
  const path=(d,color,arrow=true)=>'<path class="lc-line lc-line-'+color+'" d="'+d+'" '+(arrow?'marker-end="url(#lc-'+color+')"':'')+'/>';
  const bloodRoutes=[
    'M108 99 H223','M282 99 H402','M428 129 V192 Q428 216 400 216 H349','M310 216 H237','M227 216 H110'
  ];
  function bloodFigure(step) {
    const symbol=(i,x,y,body)=>'<g transform="translate('+x+' '+y+')" class="lc-node '+(i===step?'lc-focus':'')+'" data-stage="'+i+'">'+body+'</g>';
    return svg('从人体端经血泵、滤器、静脉壶返回人体的体外血路，当前为'+steps[step][0], defs()+
      '<g class="lc-patient"><circle cx="73" cy="105" r="17"/><path d="M39 209 V163 Q39 135 69 132 H78 Q108 136 108 163 V209Z"/></g>'+label(73,247,'人体端')+
      bloodRoutes.map((d,i)=>'<g opacity="'+(i===step?1:.48)+'">'+path(d,i<2?'blood':'back')+'</g>').join('')+
      symbol(0,108,99,'<circle r="7"/>')+label(152,76,'引血端')+
      symbol(1,254,99,'<circle r="25"/><path d="M-11 -9 Q12 -22 12 0 Q6 16 -9 10 Q-17 4 -11 -9Z"/><circle r="4"/>')+label(254,57,'血泵')+
      symbol(2,428,101,'<rect x="-21" y="-36" width="42" height="72" rx="9"/><path d="M-11 -26 V26 M-4 -26 V26 M4 -26 V26 M11 -26 V26"/>')+label(496,106,'滤器')+
      symbol(3,330,216,'<rect x="-16" y="-25" width="32" height="50" rx="8"/><path d="M-13 1 Q-5 -3 2 1 T13 1"/>')+label(330,264,'静脉壶')+
      symbol(4,108,216,'<circle r="7"/>')+label(157,246,'回血端'));
  }
  function membraneFigure(state) {
    const [name]=mechanisms[state];
    const cell=(x,y)=>'<g transform="translate('+x+' '+y+') rotate(-18)"><ellipse rx="13" ry="8" fill="#a94554"/><ellipse rx="6" ry="3" fill="#d98186"/></g>';
    const particles=(points,cls)=>points.map(([x,y])=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="4"/>').join('');
    const water=state!==2;
    const crosses=water ? [218,300,382].map(x=>path('M'+x+' 98 V173','blue')).join('') : '';
    const moving=state>0 ? [221,298,378].map((x,i)=>'<circle class="lc-solute lc-cross" style="animation-delay:-'+i*.8+'s" cx="'+x+'" cy="120" r="4"/>').join('') : '';
    return svg(name+'示意，图上方为血液，下方为膜外侧。',defs()+
      '<rect x="30" y="32" width="540" height="104" rx="20" fill="#f8e2e1"/><rect x="30" y="137" width="540" height="105" rx="20" fill="#dceeea"/>'+
      label(101,65,'纤维内 · 血液')+label(102,217,'膜外侧')+cell(120,98)+cell(450,80)+cell(514,102)+
      '<path d="M48 137 H551" stroke="#536e72" stroke-width="11" stroke-dasharray="18 7"/>'+label(509,167,'半透膜')+
      crosses+moving+(state===2?path('M302 98 V174','teal'):'')+
      (state>0?particles([[184,77],[208,103],[249,76],[276,91],[311,76],[332,102],[381,84],[399,106],[259,197],[379,199]],'lc-solute'):'')+
      label(301,265,water?'箭头表示水分跨膜的方向':'箭头表示所示溶质的净迁移方向','lc-small'));
  }
  function modeFigure(key) {
    const {replacement:rep,dialysate:dia}=window.CRRT_MODES[key];
    function branch(active,color,d){return '<g class="'+(active?'':'lc-idle')+'">'+path(d,active?color:'off',active)+'</g>';}
    const bag=(x,y,title,state)=>'<g class="lc-bag '+(state?'':'lc-idle')+'"><rect x="'+(x-48)+'" y="'+(y-17)+'" width="96" height="34" rx="8"/>'+label(x,y+5,title)+'</g>'+label(x,y+37,state?'启用':'停用','lc-small');
    return svg(key+'液路图，血液从左向右经过滤器后回流。',defs()+
      path('M50 130 H246','blood')+path('M346 130 H539','back')+
      '<rect class="lc-filter-box" x="252" y="99" width="90" height="82" rx="13"/>'+label(296,80,'滤器')+
      path('M266 130 H324','blood')+'<path d="M259 147 H335" stroke="#67878a" stroke-width="2" stroke-dasharray="4 3"/>'+
      (dia?path('M324 163 H271','blue'):path('M297 152 V167','gold'))+
      label(86,114,'引血')+label(507,114,'回血')+
      branch(rep,'teal','M444 45 H480 V122')+bag(391,45,'置换液袋',rep)+
      branch(dia,'blue','M411 218 H378 Q364 218 364 204 V176 Q364 164 351 164 H345')+bag(463,218,'透析液袋',dia)+
      path('M253 164 H235 Q221 164 221 179 V204 Q221 218 206 218 H184','gold')+bag(128,218,'废液袋',true));
  }
  function panel(root,title,intro,body) {
    root.innerHTML='<div class="lc"><header class="lc-header"><h2>'+title+'</h2><p>'+intro+'</p></header>'+body+'</div>';
  }
  const options=(items,attr)=>items.map((s,i)=>'<button type="button" '+attr+'="'+i+'">'+s+'</button>').join('');
  function choices(root,attr,selected) {
    root.querySelectorAll('['+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attr)===String(selected))));
  }
  function tour(root,section) {
    const blood=section==='blood',data=blood?steps:mechanisms;
    panel(root,blood?'跟着血液走一圈':'放大看一层膜',blood?'从引血端出发，沿箭头走到回血端。':'展开中空纤维的一小段，比较同一层膜两侧的变化。',
      '<div class="lc-layout"><figure class="lc-canvas"></figure><div class="lc-guide"><div class="lc-options" role="group" aria-label="'+(blood?'血路步骤':'跨膜机制')+'">'+options(data.map(s=>s[0]),'data-lc-step')+'</div><div class="lc-readout" aria-live="polite"></div>'+
      (blood?'<div class="lc-actions"><button data-prev>上一步</button><button data-next>下一步 →</button></div>':'<button type="button" data-motion aria-pressed="false">暂停粒子动画</button>')+
      '<a class="lc-link" href="'+(blood?'#filter':'#modes')+'">'+(blood?'打开滤器剖面':'比较四种模式')+' →</a></div></div>');
    let index=0;
    function show(i) {
      index=i; choices(root,'data-lc-step',i);
      root.querySelector('figure').innerHTML=blood?bloodFigure(i):membraneFigure(i);
      if(!blood)root.querySelector('[data-motion]').hidden=i===0||matchMedia('(prefers-reduced-motion: reduce)').matches;
      const s=data[i];root.querySelector('.lc-readout').innerHTML='<h3>'+(blood?s[1]:s[0])+'</h3><p>'+(blood?s[2]:s[1])+'</p>';
      if(blood) {
        root.querySelector('[data-prev]').disabled=i===0;
        root.querySelector('[data-next]').disabled=i===data.length-1;
      }
    }
    root.onclick=e=>{
      const step=e.target.closest('[data-lc-step],[data-stage]');
      if(e.target.closest('[data-motion]')) {
        const button=e.target.closest('[data-motion]');
        const paused=button.getAttribute('aria-pressed')==='false';
        button.setAttribute('aria-pressed',paused);button.textContent=paused?'继续粒子动画':'暂停粒子动画';
        root.querySelector('.lc').classList.toggle('lc-still',paused);
      } else if(step)show(Number(step.getAttribute('data-lc-step')??step.getAttribute('data-stage')));
      else if(e.target.closest('[data-prev]'))show(Math.max(0,index-1));
      else if(e.target.closest('[data-next]'))show(Math.min(data.length-1,index+1));
    };
    show(0);
  }
  function comparison(root) {
    const keys=Object.keys(modes);
    panel(root,'比较四种常见模式','保持血路和滤器的位置不变，观察哪些辅助液路接入。',
      '<div class="lc-options lc-modes" role="group" aria-label="模式">'+keys.map(k=>'<button data-lc-mode="'+k+'">'+k+'</button>').join('')+'</div>'+
      '<div class="lc-layout"><figure class="lc-canvas"></figure><div class="lc-guide"><div class="lc-readout" aria-live="polite"></div><button data-open-lab class="lc-primary">试一试 CVVHD 零平衡实验</button></div></div>'+
      '<section class="lc-lab" hidden><h3 tabindex="-1">废液袋在增加，净去水可以是零吗？</h3><p>在这个简化的 CVVHD 回路中，透析液以 1200 mL/h 输入，净去水设为零。运行 30 分钟模拟时间，比较三项累计量。</p><div class="lc-measures">'+['透析液输入','废液收集','机器净去水'].map((s,i)=>'<div><span>'+s+'</span><strong><output data-reading="'+i+'">0</output> mL</strong><small>速率 '+(i<2?'1200':'0')+' mL/h</small></div>').join('')+'</div><p class="lc-clock">模拟时间 <b>00:00</b> / 30:00 · 现实中每秒推进 2 分钟</p><div class="lc-actions"><button class="lc-primary" data-run>开始实验</button><button data-reset>从零重置</button></div><p role="status" class="lc-result"></p></section>');
    let simulated=0, started=null, timer, current;
    function stop(){clearInterval(timer);started=null;}
    function paint(){
      const mins=Math.floor(simulated/60),secs=Math.floor(simulated%60);
      root.querySelector('.lc-clock b').textContent=String(mins).padStart(2,'0')+':'+String(secs).padStart(2,'0');
      const ml=Math.round(simulated*1200/3600);
      root.querySelectorAll('[data-reading]').forEach((e,i)=>e.textContent=i<2?ml:'0');
      root.querySelector('[data-run]').textContent=simulated>=1800?'重新运行':started!==null?'暂停':simulated>0?'继续':'开始实验';
    }
    function advance() {
      const now=performance.now();
      simulated=Math.min(1800,simulated+(now-started)*.12);started=now;
      if(simulated===1800) {stop();root.querySelector('.lc-result').textContent='30 分钟内，输入 600 mL 透析液，收集 600 mL 废液。两者相抵，机器净去水为 0 mL。';}paint();
    }
    function reset(){stop();simulated=0;root.querySelector('.lc-result').textContent='';paint();}
    function show(k) {
      current=k;window.crrtSelectedMode=k;reset();choices(root,'data-lc-mode',k);
      const {name,replacement:rep,dialysate:dia}=window.CRRT_MODES[k];
      const [description,waste]=modes[k];
      root.querySelector('figure').innerHTML=modeFigure(k);
      root.querySelector('.lc-readout').innerHTML='<h3>'+name+'</h3><p>'+description+'</p><dl><dt>辅助液路</dt><dd>'+(rep&&dia?'置换液、透析液':rep?'置换液':dia?'透析液':'两条支路均关闭')+'</dd><dt>废液来源</dt><dd>'+waste+'</dd></dl>';
      root.querySelector('.lc-lab').hidden=true;
    }
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.lcMode)show(b.dataset.lcMode);
      else if(b.hasAttribute('data-open-lab')){
        if(current!=='CVVHD')show('CVVHD');
        const lab=root.querySelector('.lc-lab');lab.hidden=false;lab.querySelector('h3').focus();
      } else if(b.hasAttribute('data-reset'))reset();
      else if(b.hasAttribute('data-run')){
        if(started!==null){advance();stop();paint();}
        else {if(simulated>=1800)reset();started=performance.now();timer=setInterval(advance,150);paint();}
      }
    };
    show(Object.hasOwn(modes,window.crrtSelectedMode)?window.crrtSelectedMode:'SCUF');return stop;
  }
  let cleanup;
  window.disposeCRRTLearning=()=>{ cleanup?.();cleanup=null; };
  window.mountCRRTLearning=(root,section)=>{
    window.disposeCRRTLearning();
    const stop=section==='modes'?comparison(root):tour(root,section);
    cleanup=()=>{stop?.();root.onclick=null;};
  };
})();
