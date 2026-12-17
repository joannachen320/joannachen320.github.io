/* Shared case-study navigation for all portfolio detail views. */
(function(){
  let cleanup=()=>{};
  window.removeCaseDirectory=function(){cleanup();cleanup=()=>{};};
  window.installCaseDirectory=function(root, standalone=false){
    window.removeCaseDirectory();
    if(!root || !root.querySelector('h1'))return;
    const hero=root.querySelector('.ui-case-header,.detail,.hero');
    const heading=root.querySelector('h1');
    const oldNav=root.querySelectorAll('.ui-case-jump,.jump[aria-label="案例目录"]');
    const items=[],seen=new Set();
    const labelMap={'overview':'项目概览','prototype':'交互 Demo','architecture':'功能架构与流程','system':'设计系统','screens':'高保真界面','delivery':'状态设计与开发交付','ui-evidence':'设计依据与研究','ui-system':'设计系统与组件','ui-prototype':'界面状态浏览','ui-state-spec':'业务状态与反馈','ui-handoff':'设计交付与开发参考'};
    let seq=0;
    function add(el,label,depth=0){
      if(!el||seen.has(el)||!label)return;
      seen.add(el);
      if(!el.id){let id;do{id='case-directory-'+(++seq);}while(document.getElementById(id));el.id=id;}
      items.push({el,label:label.trim().replace(/\s+/g,' '),depth});
    }
    add(hero||heading,'项目概览');
    for(const el of root.querySelectorAll('h2,h3,h4,.pages,video')){
      if(el===heading||el.closest('.ui-case-header,.hero,.next'))continue;
      if(el.tagName==='H2'){
        const block=el.closest('section');
        // On long single-section narratives each heading is its own destination.
        const target=block&&block.querySelectorAll('h2').length===1&&!seen.has(block)?block:el;
        add(target,labelMap[target.id]||el.textContent);
      }else if(el.matches('.practice-detail .story h3,.research .research-subtitle,.bh-asset-library h3,.bh-rebuilt h3,.sz-text h3,.kit-section > h4')){
        add(el,el.textContent,1);
      }else if(standalone&&el.matches('h3')&&el.closest('#architecture,#system,#screens,#delivery')&&!el.closest('.reportPage,.report-tile,.status-card,.statebox,.variant,.panel.delivery')){
        // Only section-level headings and named subheads, not repeated screen contents.
        if(el.closest('.subhead,.flow,.sectionhead')||el.parentElement.matches('.branch,.caseblock')||['Motion & UI States','Accessibility','Cross-device Design','Developer Handoff'].includes(el.textContent.trim()))add(el,el.textContent,1);
      }else if(el.matches('video,.pages')&&el.closest('.detail')&&!el.closest('.research')){
        if(el.matches('video'))add(el,'项目演示视频');else if(el.children.length)add(el,'完整设计过程');
      }
    }
    if(items.length<2)return;
    const shell=document.createElement('div');shell.className='case-directory-layout'+(standalone?' case-directory-standalone':'');
    const panel=document.createElement('aside');panel.className='case-directory';panel.setAttribute('aria-label','项目结构');
    const toggle=document.createElement('button');toggle.type='button';toggle.className='case-directory-toggle';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','case-directory-links');
    const title=document.createElement('div');title.className='case-directory-heading';title.textContent='项目结构';
    const current=document.createElement('span');current.className='case-directory-current';current.textContent=items[0].label;
    const arrow=document.createElement('span');arrow.className='case-directory-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='⌄';
    toggle.append(title,current,arrow);
    const list=document.createElement('nav');list.className='case-directory-links';list.id='case-directory-links';list.setAttribute('aria-label','项目章节');
    const links=items.map((item,i)=>{
      const b=document.createElement('button');b.type='button';b.className='case-directory-link'+(item.depth?' case-directory-sub':'');b.textContent=item.label;b.setAttribute('aria-label','跳至 '+item.label);b.dataset.chapter=String(i);list.append(b);return b;
    });
    panel.append(toggle,list);
    const content=document.createElement('div');content.className='case-directory-content';
    const children=Array.from(root.childNodes);children.forEach(n=>content.append(n));
    root.append(shell);shell.append(panel,content);
    oldNav.forEach(el=>el.classList.add('case-directory-original'));
    const html=document.documentElement;html.classList.add('case-directory-active');
    const header=document.querySelector('.site-header');
    const narrow=matchMedia('(max-width: 1020px)');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let headerHeight=0,active=-1,raf=0,resizeObserver;
    const setOpen=open=>{panel.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));};
    function offset(){return headerHeight+(narrow.matches?toggle.getBoundingClientRect().height:0)+16;}
    function select(i){
      if(i===active)return;active=i;
      links.forEach((b,n)=>{b.classList.toggle('is-active',i===n);if(i===n)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');});
      current.textContent=items[i].label;
      if(!narrow.matches){const b=links[i],l=list.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.bottom>l.bottom)list.scrollTop+=r.bottom-l.bottom+6;else if(r.top<l.top)list.scrollTop-=l.top-r.top+6;}
    }
    function measure(){headerHeight=header?header.getBoundingClientRect().height:0;html.style.setProperty('--case-directory-header',headerHeight+'px');html.style.setProperty('--case-directory-scroll-offset',offset()+'px');schedule();}
    function update(){raf=0;if(!shell.isConnected)return;const threshold=offset()+28;let selected=0;for(let i=0;i<items.length;i++){if(items[i].el.getBoundingClientRect().top<=threshold)selected=i;else break;}if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-8)selected=items.length-1;select(selected);}
    function schedule(){if(!raf)raf=requestAnimationFrame(update);}
    function go(i){setOpen(false);const el=items[i].el;const y=window.scrollY+el.getBoundingClientRect().top-offset();window.scrollTo({top:Math.max(0,y),behavior:reduced.matches?'instant':'smooth'});select(i);}
    links.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
    toggle.addEventListener('click',()=>setOpen(!panel.classList.contains('is-open')));
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('is-open')){setOpen(false);toggle.focus();}});
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);
    if(typeof ResizeObserver!=='undefined'){resizeObserver=new ResizeObserver(measure);if(header)resizeObserver.observe(header);resizeObserver.observe(content);}
    select(0);measure();
    cleanup=()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);resizeObserver?.disconnect();cancelAnimationFrame(raf);html.classList.remove('case-directory-active');html.style.removeProperty('--case-directory-header');html.style.removeProperty('--case-directory-scroll-offset');};
  };
})();