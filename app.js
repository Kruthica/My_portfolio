const el=s=>document.querySelector(s)
const navlinks=Object.entries(site.nav).slice(0,3).map(([id,label])=>'<a href="#'+id+'">'+label+'</a>').join('')
el('nav').innerHTML=navlinks
el('.pill').textContent=site.nav.contact+' ↗'
el('small').textContent=site.role
el('h1').textContent=site.name
el('.intro p').textContent=HERO_SUBTITLE
const layer=(name,i)=>'<img alt="" src="fold-'+name+'.svg" class="layer l'+i+'">'

el('#hills').innerHTML=site.layers.slice(-3).map(layer).join('')
const heading=i=>'<small>0'+(i+1)+' / Portfolio</small><h2>'+site.headings[i]+'</h2>'
const details=(q,a)=>'<details><summary>'+q+'</summary>'+a+'</details>'
el('#about').innerHTML=`
<div class="story">
 <div class="bio"><small>03 / About me</small>
 <h2>Hi, I’m <em>Kruthica.</em></h2>
 <p>${profile.intro}</p><p>${profile.interest}</p>
 <div class="bioLinks"><details class="letter"><summary><span aria-hidden="true"></span> My résumé</summary><a download="Kruthica-D-Resume.pdf" href="${extras.cv}">Download PDF ↓</a></details>
 <a href="#skills">Explore my tools ↘</a></div></div>
 <figure><div class="vista"><div class="sun"></div>
 ${site.layers.map(layer).join('')}
 <svg viewBox="0 0 400 500" aria-hidden="true"><path d="M-10 338C130 324 24 157 167 175S325 192 393 51" fill="none" stroke="#fff4df" stroke-width="2" stroke-dasharray="6 7"/><path fill="#fff6df" d="M116 80l4 15 14 5-14 4-4 15-4-15-14-4 14-5ZM277 212l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/></svg>
 </div><figcaption>✦　${profile.place}　✦</figcaption></figure>
</div>
<div class="route"><b>How I build</b><div class="stops">${PROCESS.map(([name],i)=>`<button aria-pressed="${!i}">${name}</button>`).join('')}</div><p aria-live="polite"></p></div>`
const stops=[...document.querySelectorAll('.stops button')]
stops.forEach((button,i)=>button.onclick=()=>{
 stops.forEach(s=>s.setAttribute('aria-pressed',s===button))
 el('.route p').textContent=profile.process[i]
})
stops[0].click()
el('#links').innerHTML='<h2>'+site.headings[3]+'</h2><a href="mailto:'+LINKS.email+'">'+LINKS.email+'</a><p><a href="'+LINKS.github+'">GitHub ↗</a>　<a href="'+LINKS.linkedin+'">LinkedIn ↗</a></p><nav>'+navlinks+'</nav>'
function artwork(p){
 if(p.screenshot)return '<img class="art" loading="lazy" alt="3D storefront of Keerthi Electronics with signs in Tamil and English" src="'+p.screenshot+'">'
 const graphic=p.id==='langrag'?
 '<path fill="#ffedce" d="M178 30H310L345 65V209H178Z"/><path fill="#eb957d" d="M310 30V65H345Z"/><path stroke="#91628a" stroke-width="8" d="M202 85H290M202 107H317M202 129H308"/><path fill="#644478" d="M283 145H435V205H325L300 228V205H283Z"/><g fill="#fff0cd"><circle cx="333" cy="175" r="6"/><circle cx="358" cy="175" r="6"/><circle cx="383" cy="175" r="6"/></g>':
 '<g transform="translate(260 115) rotate(-9)"><path fill="#6f4772" d="M-143 -58Q-54 -85 0 -32Q54 -85 143 -58V82Q65 58 0 100Q-65 58 -143 82Z"/><path fill="#fff0ce" d="M-130 -72Q-54 -94 0 -38Q54 -94 130 -72V63Q65 45 0 92Q-65 45 -130 63Z"/><path fill="#efb38c" d="M0 -38Q54 -94 130 -72V63Q65 45 0 92Z"/><path fill="#bd545b" d="M64 -73L89 -77V10L76 -5L64 12Z"/></g>'
 return '<svg class="art" viewBox="0 0 520 250" aria-hidden="true"><circle cx="260" cy="126" r="113" fill="#ffc39c" opacity=".55"/>'+graphic+'<path fill="#fff3cf" d="M80 77l6 20 18 5-18 5-6 20-6-20-18-5 18-5ZM419 20l5 16 15 4-15 4-5 16-5-16-15-4 15-4Z"/></svg>'
}
el('#work').innerHTML=heading(0)+'<div class="cards">'+PROJECTS.map((p,i)=>`
 <article class="card ${p.id}">${artwork(p)}<div class="copy"><b>Postcard 0${i+1} · ${p.role}</b><h3>${p.title}</h3>
 <p>${p.summary}</p><strong>${p.stack.join(' · ')}</strong>
 ${details('Build notes','<ul>'+p.points.map(t=>'<li>'+t+'</li>').join('')+'</ul>')}
 <a class="pill" href="${p.repo}">GitHub ↗</a> ${p.live?'<a class="pill" href="'+p.live+'">Live demo ↗</a>':''}</div></article>`).join('')+'</div>'

const coords=[[19,24],[51,11],[79,32],[59,54],[19,61],[76,82]]
const sky=Object.entries(SKILL_GROUPS).map(([group,names])=>`
 <div class="cluster"><b>${group}</b><div class="map">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#dcc5ee" stroke-width=".45" stroke-dasharray="2 1" points="${coords.slice(0,names.length).join(' ')}"/></svg>
 ${names.map((name,i)=>`<button style="left:${coords[i][0]}%;top:${coords[i][1]}%" aria-pressed="false"><span aria-hidden="true">✦</span>${name}</button>`).join('')}</div></div>`).join('')
el('main').insertAdjacentHTML('beforeend',`<section class="inner" id="skills"><small>04 / Toolkit</small><h2>${extras.skills}</h2><div class="sky">${sky}</div><p id="tool" aria-live="polite">Select a star to explore my tools.</p></section>
<section class="inner" id="github"><small>05 / Activity</small><h2>${extras.github}</h2><p>${activity.total} contributions · ${activity.start} to ${activity.end}</p>
<svg viewBox="0 0 1060 250" class="range" role="img" aria-label="Weekly GitHub activity. Higher peaks indicate more active days."></svg>
<label>Explore by week <input type="range" min="0" value="0" id="week"></label><p id="readout" aria-live="polite"></p><a class="pill" href="${LINKS.github}">Visit GitHub ↗</a></section>`)
const uses=['Building reusable interfaces','Running and bundling React apps','Styling responsive screens','Managing interactions and data','Structuring and styling pages','Calling APIs','Running server-side JavaScript','Routing API requests','Storing application records','Connecting interfaces to backend data','Tracking changes','Hosting repositories','Working with design files','Writing and debugging code','Deploying frontends','Hosting backend services']
const stars=[...document.querySelectorAll('.map button')]
stars.forEach((star,i)=>{
 const select=()=>{
 stars.forEach(s=>s.setAttribute('aria-pressed',s===star))
 el('#tool').textContent=star.lastChild.textContent+' · '+uses[i]
 }
 for(const type of ['click','focus','mouseenter'])star.addEventListener(type,select)
})
const weeks=activity.levels.match(/.{1,7}/g),slider=el('#week')
slider.max=weeks.length-1
slider.value=weeks.findIndex(w=>w.includes('4'))
const date=d=>new Date(Date.parse(activity.start)+86400000*d).toISOString().slice(0,10)
function draw(){
 const index=Number(slider.value)
 el('.range').innerHTML=weeks.map((w,i)=>{
 const x=i*20+10,y=221-28*w.replaceAll('0','').length
 return `<g data-index="${i}"><path fill="${i===index?'#ffb378':'#b48fd5'}" d="M${x-27} 250L${x} ${y}L${x+28} 250Z"/><path fill="#523a79" d="M${x} ${y}l28 ${250-y}h-24Z"/><circle fill="#fff2cd" cx="${x}" cy="${y}" r="${i===index?8:3}"/></g>`
 }).join('')
 const w=weeks[index]
 el('#readout').textContent=date(index*7)+' to '+date(index*7+w.length-1)+' · Active days: '+w.replaceAll('0','').length+' / '+w.length
 slider.setAttribute('aria-valuetext',el('#readout').textContent)
}
slider.oninput=draw
el('.range').onclick=e=>{const box=e.currentTarget.getBoundingClientRect();slider.value=Math.floor((e.clientX-box.left)/box.width*53);draw()}
draw()
el('#links').insertAdjacentHTML('afterbegin',`<form><h3>${extras.contact}</h3><label>Your name<input name="sender" autocomplete="name" maxlength="80" required></label><label>Email<input name="reply" type="email" autocomplete="email" required></label><label>Message<textarea name="message" rows="4" maxlength="1000" required></textarea></label>
<button class="pill">Open email draft <svg viewBox="0 0 40 40" width="26" aria-hidden="true"><path fill="#ffccaa" d="M1 16L39 1L26 39L16 24L7 32L10 21Z"/><path fill="#bd7894" d="M10 21L39 1L16 24L7 32Z"/></svg></button><p role="status">Review and send in your email app.</p></form>`)
const form=el('form')
form.onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(form)
 const body=data.get('message')+'\\n\\n'+data.get('sender')+'\\n'+data.get('reply')
 const plane=form.querySelector('svg')
 if(!reduced.matches)plane.animate?.([{transform:'translate(0)'},{transform:'translate(90px,-110px) rotate(-14deg)',opacity:0}],850)
 form.querySelector('p').textContent='Send in your email app. If it didn’t open, email me directly below.'
 location.href='mailto:'+LINKS.email+'?subject=Portfolio%20enquiry&body='+encodeURIComponent(body)
}
el('#links nav').insertAdjacentHTML('beforeend','<a href="#skills">Skills</a><a href="#github">GitHub</a>')
const clouds=(items)=>items.map(([x,y,w,h],i)=>`<i aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--drift:${i%2?1:-1}"></i>`).join('')
el('#scene').innerHTML=clouds([[3,-17,36,38.5],[61,-21,33,37],[66,-24,22,24],[36.5,24,20,21],[70,24,27,29],[12,53,16.5,18]])+'<div class="summit"></div>'
el('#home').insertAdjacentHTML('afterend',`<section id="valley"><div class="mist"></div><div class="ridge"><h2>Selected work</h2><p>${HERO_SUBTITLE}</p><a class="pill" href="#work">Browse projects</a></div></section>`)
el('main').insertAdjacentHTML('beforeend',`<section id="dusk"><div class="bank">${clouds([[-9,5,24,15],[14,1,18,14],[29,10,24,12],[49,2,18,13],[67,6,16,15],[85,0,25,17],[-10,31,28,8],[12,41,17,6],[64,30,18,7],[85,36,24,7]])}</div><h2>Have a project in mind?<br><em>Let’s talk.</em></h2><div class="orb"></div><div class="horizon"></div></section>`)
el('header').innerHTML=`<nav><a href="#work">Projects</a><a href="#experience">Experience</a><a href="#home" class="peak" aria-label="Home">◢◣</a><a href="#about">About</a><a href="#contact">Contact</a></nav>`
el('.intro small').textContent=site.role+' · VIT Chennai'
el('h1').innerHTML='Kruthica <span>D.</span>'
el('.intro p').textContent='I love frontend development and bringing designs to life with code.'
el('.scroll').remove()
el('.intro').insertAdjacentHTML('beforeend','<a class="pill" href="#work">Explore work</a>')
document.body.insertAdjacentHTML('beforeend',`<aside><div><a href="${LINKS.github}">GitHub</a><a href="${LINKS.linkedin}">LinkedIn</a></div><a download href="${extras.cv}">Résumé ↓</a></aside><img alt="" class="balloon" src="${site.balloon}">`)
el('#experience').innerHTML='<h2>Experience</h2><small>Internships · Web development</small><div class="columns">'+EXPERIENCE.map(e=>`<article><b>${e.dates}</b><h3>${e.title}</h3><strong>${e.company}</strong><p>${e.text}</p></article>`).join('')+'</div>'
const balloon=el('.balloon'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
let pending=false
function paint(){
 pending=false
 const w=innerWidth,h=innerHeight,y=Math.max(0,scrollY),mobile=w<810
 const top=e=>el(e).getBoundingClientRect().top+y
 const base=top('#valley')||h
 const end=document.documentElement.scrollHeight-h>0?document.documentElement.scrollHeight-h:base*8
 const work=top('#work')||base*2,exp=top('#experience')||base*3,about=top('#about')||base*4
 const sky=top('#skills')||base*5,git=top('#github')||base*6,sunset=top('#dusk')||base*7
 const box=el('.vista').getBoundingClientRect()
 const gutter=Math.max(.045,(w-1000)/w*.5),edge=1-gutter*.86
 const route=[
 [0,.135,.28,.133],[base*.32,.24,.47,.127],[base*.68,.63,.64,.12],[base,.875,.51,.115],
 [work-h*.18,edge,.66,.054],[work+(exp-work)*.45,edge,.35,.05],
 [exp-h*.58,.74,.18,.075],[exp,.31,.72,.082],[about-h*.46,.23,.66,.075],
 [about, .77,.43,.08],[sky-h*.38,edge,.32,.05],[sky,edge,.61,.05],[git,edge,.32,.052],
 [sunset-h*.55,.79,.72,.09],[sunset-h*.18,.63,.26,.097],[sunset,.5,.56,.101],
 [sunset+h*.52,.50,.66,.085],[end,.5,.79,.072]]
 route.sort((a,b)=>a[0]-b[0])
 let i=1
 while(i<route.length-1&&route[i][0]<y)i++
 const a=route[i-1],b=route[i],t=ease((y-a[0])/Math.max(1,b[0]-a[0]))
 let [,x,z,size]=a.map((v,j)=>v+(b[j]-v)*t)
 const visit=box.width?ease(1-Math.abs((box.top+box.height*.4)/h-.46)/.48):0
 if(mobile){
 const near=Math.max(ease(y/(base*.58))*(1-ease((y-sunset+h*.5)/(h*.5))),ease((y-sunset-h*.25)/(h*.5))*(1-ease((y-end+h*.38)/(h*.38))))
 x=.5+(x-.5)*.92
 x+=(.952-x)*near
 z-=.105*(1-ease(y/(base*.26)))
 z+=((.34+.2*Math.sin(y/h*2))-z)*near
 size=(.21-.136*near)*(1-.38*ease((y-sunset)/h))
 }else if(y>work-h*.23&&y<sky){
 const safe=ease((y-work+.23*h)/(.2*h))*(1-ease((y-sky+.3*h)/(.3*h)))
 const margin=Math.min(.085,gutter*1.28)
 const allow=(y<exp-h*.65||y>exp+h*.03)?1:Math.abs(y-exp+h*.32)/(.36*h)
 const weight=safe*ease(allow)
 x+=(edge-x)*weight
 size+=(margin-size)*weight
 }
 if(!mobile && y>sky && y<sunset){
 const stay=1-ease((y-sunset+h*.67)/(.48*h))
 x+=(edge-x)*stay
 size+=(.053-size)*stay
 }
 if(visit){x+=( (box.left+box.width*.59)/w-x)*visit;z+=((box.top+box.height*.4)/h-z)*visit;size+=(box.width*.28/w-size)*visit}
 if(reduced.matches){x=.15;z=.29-y/h;size=mobile?.2:.133}
 const width=Math.min(w*size,h*.31)
 // Keep the balloon behind the readable foreground during crossings.
 balloon.style.zIndex=y>base*.4&&y<sunset+h*.45?'2':'5' 
 balloon.style.transform='translate3d('+x*w+'px,'+z*h+'px,0) translate(-50%,-50%) rotate('+(reduced.matches?0:Math.sin(y/h*4)*3)+'deg) scale('+width/160+')'
 const first=reduced.matches?0:Math.min(y/base,1)
 el('#scene').style.setProperty('--travel',first)
 el('.mist').style.transform='translateY('+first*10+'vh)'
 el('.intro').style.opacity=1-ease((first-.23)*2.5)
 el('.orb').style.transform='translateY('+(reduced.matches?0:Math.max(-1,Math.min(1,(sunset-y)/h))*13)+'vh)'
}
function update(){if(!pending){pending=true;requestAnimationFrame(paint)}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);reduced.addEventListener('change',update)
if(window.ResizeObserver)new ResizeObserver(update).observe(el('main'))
update()
