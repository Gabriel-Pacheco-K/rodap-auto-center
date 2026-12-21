'use strict';
document.documentElement.classList.add('js');
const $ = (q) => document.querySelector(q);
const $$ = (q) => [...document.querySelectorAll(q)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const nav = $('#nav');
const menu = $('.menu-toggle');
const searchToggle = $('.search-toggle');
const searchPanel = $('#search-panel');
const searchInput = $('#site-search');
const results = $('#search-results');
const form = $('#quote-form');
const service = $('#service');
const details = $('#details');
const vehicle = $('#vehicle');
const review = $('#quote-review');
const prepare = $('#prepare');
const fav = new Set();
const items = ['Pneus e borracharia','Pneus para carros','Pneus para caminhonetes','Pneus off-road','Mecânica geral','Manutenção preventiva','Troca de óleo','Acessórios automotivos'];
function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
function setSearch(open, focus=true) {
    searchPanel.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
        setMenu(false);
        if (focus) searchInput.focus();
    } else if (focus) searchToggle.focus();
}
menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) setSearch(false, false);
});
searchToggle.addEventListener('click', () => setSearch(searchPanel.hidden));
$('#search-close').addEventListener('click', () => setSearch(false));
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (!searchPanel.hidden) setSearch(false);
        if (menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
    }
});
document.addEventListener('click', e => {
    if (!e.target.closest('.header')) {
        setMenu(false);
        setSearch(false, false);
    }
});
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function selectService(value) {
    if (!review.hidden) editQuote();
    service.value = value;
    if (service.value !== value) service.value = 'Outro serviço';
    setSearch(false, false);
    setMenu(false);
    $('#orcamento').scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
    service.focus({preventScroll:true});
}
searchInput.addEventListener('input', () => {
    const q = normalize(searchInput.value);
    results.replaceChildren();
    if (!q) return;
    const matches = items.filter(item => normalize(item).includes(q) || (q.includes('aro') && item === 'Pneus para carros') || (q.includes('freio') && item === 'Mecânica geral') || (q.includes('revisao') && item === 'Manutenção preventiva'));
    if (!matches.length) {
        const p = document.createElement('p');
        p.textContent = 'Não encontramos esse serviço. Você pode consultar nossa equipe pelo orçamento.';
        results.append(p);
        return;
    }
    matches.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-result';
        btn.textContent = item;
        btn.addEventListener('click', () => selectService(item));
        results.append(btn);
    });
});
const links = $$('#nav a');
const indicator = $('.nav-indicator');
function activeNav() {
    let current = links[0];
    for (const link of links) {
        const section = document.getElementById(link.dataset.section);
        if (section && section.getBoundingClientRect().top <= 180) current = link;
    }
    links.forEach(link => {
        link.classList.toggle('active',link===current);
        if(link===current) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
    });
    indicator.style.width = current.offsetWidth + 'px';
    indicator.style.transform = 'translateX('+current.offsetLeft+'px)';
    const extent = document.documentElement.scrollHeight - innerHeight;
    $('.reading-progress').style.transform = 'scaleX('+Math.max(0,Math.min(1,extent>0?scrollY/extent:0))+')';
}
let tick = false;
addEventListener('scroll', () => {
    if(!tick) { tick=true; requestAnimationFrame(() => { activeNav(); tick=false; }); }
}, {passive:true});
addEventListener('resize', activeNav);
const header = $('#header');
let lastY = scrollY;
addEventListener('scroll', () => {
    const y = Math.max(0, scrollY);
    const keepOpen = menu.getAttribute('aria-expanded') === 'true' || !searchPanel.hidden;
    if (keepOpen || y < 120 || Math.abs(y - lastY) < 6) { header.classList.remove('header-hidden'); }
    else header.classList.toggle('header-hidden', y > lastY);
    lastY = y;
}, {passive:true});
links.forEach(link => link.addEventListener('click',()=>setMenu(false)));
activeNav();
if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.remove('waiting');
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    },{threshold:.08});
    $$('.reveal').forEach(el => {
        if(el.getBoundingClientRect().top > innerHeight+15) el.classList.add('waiting');
        observer.observe(el);
    });
}
$$('img[loading=lazy]').forEach(img=>{
    const parent=img.parentElement;
    if(!img.complete) {
        parent.classList.add('loading');
        img.addEventListener('load',()=>parent.classList.remove('loading'),{once:true});
        img.addEventListener('error',()=>parent.classList.remove('loading'),{once:true});
    }
});
if (matchMedia('(pointer:fine)').matches && !reduced.matches) {
    $$('.magnetic').forEach(btn => {
        btn.addEventListener('pointermove', e => {
            const r=btn.getBoundingClientRect();
            btn.style.transform='translate('+((e.clientX-r.left-r.width/2)*.08)+'px,'+((e.clientY-r.top-r.height/2)*.13)+'px)';
        });
        btn.addEventListener('pointerleave', () => btn.style.transform='');
    });
}
$$('.filter').forEach(btn => btn.addEventListener('click',()=>{
    $$('.filter').forEach(other=>{
        const chosen=btn===other;
        other.classList.toggle('active', chosen);
        other.setAttribute('aria-pressed',String(chosen));
    });
    $$('.tire-card').forEach(card=>{
        card.hidden=btn.dataset.filter!=='todos' && card.dataset.type!==btn.dataset.filter;
        if(!card.hidden) card.classList.remove('waiting');
    });
}));
function syncFav(){
    $$('.heart').forEach(btn=>{
        const selected=fav.has(btn.dataset.fav);
        btn.setAttribute('aria-pressed',String(selected));
        btn.setAttribute('aria-label',(selected?'Remover ':'Salvar ')+btn.dataset.fav);
    });
    $('#favorites-bar').hidden=!fav.size;
    $('#favorites-count').textContent=fav.size+' '+(fav.size===1?'item salvo':'itens salvos');
    $('#favorites-list').textContent=[...fav].join(' · ');
}
$$('.heart').forEach(btn => btn.addEventListener('click',()=>{
    const name=btn.dataset.fav;
    if(fav.has(name))fav.delete(name);else fav.add(name);
    syncFav();
}));
const clear=$('#clear-favorites');
const dialog=$('#clear-dialog');
let holdTimer=null, held=false;
function cancelHold(){clearTimeout(holdTimer);holdTimer=null;clear.classList.remove('holding');}
clear.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    held=false;
    clear.classList.add('holding');
    holdTimer=setTimeout(()=>{held=true;fav.clear();syncFav();cancelHold();$('.filter.active').focus();},850);
});
['pointerup','pointercancel','pointerleave'].forEach(event=>clear.addEventListener(event,cancelHold));
clear.addEventListener('click',()=>{if(!held && fav.size)dialog.showModal();held=false;});
$('#cancel-clear').addEventListener('click',()=>dialog.close());
$('#confirm-clear').addEventListener('click',()=>{fav.clear();syncFav();dialog.close();$('.filter.active').focus();});
$('#quote-favorites').addEventListener('click',()=>{
    const list=[...fav].join(', ');
    selectService('Seleção de pneus');
    details.value=list;
});
$$('.quote-service').forEach(btn=>btn.addEventListener('click',()=>selectService(btn.dataset.service)));
function editQuote(){
    review.hidden=true;form.hidden=false;
    $('#step1').classList.add('current');$('#step2').classList.remove('current');
    $('#step-progress').style.width='40%';
    service.focus({preventScroll:true});
}
$('#edit-message').addEventListener('click',editQuote);
form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const parts=['Olá, Rodap! Gostaria de solicitar um orçamento.','Serviço: '+service.value];
    if(vehicle.value.trim())parts.push('Veículo: '+vehicle.value.trim());
    if(details.value.trim())parts.push('Detalhes: '+details.value.trim());
    const msg=parts.join('\n');
    prepare.disabled=true;prepare.classList.add('preparing');prepare.querySelector('span').textContent='Preparando…';
    setTimeout(()=>{
        $('#message-preview').textContent=msg;
        $('#send-whatsapp').href='https://wa.me/554835220255?text='+encodeURIComponent(msg);
        prepare.disabled=false;prepare.classList.remove('preparing');prepare.querySelector('span').textContent='Preparar mensagem';
        form.hidden=true;review.hidden=false;
        $('#step1').classList.remove('current');$('#step2').classList.add('current');$('#step-progress').style.width='100%';
        $('#quote-status').textContent='Mensagem preparada. Confira antes de abrir o WhatsApp.';
        $('#send-whatsapp').focus({preventScroll:true});
    },reduced.matches?0:250);
});
// Em computador não há como discar: os links de telefone abrem o WhatsApp.
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('a[href="tel:+554835220255"]').forEach(a => {
        a.href = 'https://wa.me/554835220255';
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', 'Falar com a Rodap no WhatsApp: (48) 3522-0255');
    });
    $$('.call-btn span:not([aria-hidden])').forEach(span => span.textContent = 'Chame no WhatsApp');
}
const banner=$('#cookie-banner');
const key='rodap_privacy_notice';
let preference=false;
try{preference=localStorage.getItem(key)==='acknowledged'||sessionStorage.getItem(key)==='acknowledged';}catch{}
banner.hidden=preference;
function closeNotice(persistent){
    try{if(persistent)localStorage.setItem(key,'acknowledged');else{localStorage.removeItem(key);sessionStorage.setItem(key,'acknowledged');}}catch{}
    banner.hidden=true;
}
$('#cookie-accept').addEventListener('click',()=>closeNotice(true));
$('#cookie-session').addEventListener('click',()=>closeNotice(false));
$('#cookie-settings').addEventListener('click',()=>{banner.hidden=false;$('#cookie-session').focus();});
