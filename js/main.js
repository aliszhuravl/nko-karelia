(() => {
    const nav = document.querySelector('.header__nav');
    const toggle = document.querySelector('.hamburger');
    if (!nav || !toggle) return;
    const header = nav.closest('.home-header');
    const overlay = header?.querySelector('.header__overlay');
    const close = nav.querySelector('.header__close');
    const mobile = matchMedia('(max-width: 1199px)');
    let opened = false;
    function setOpen(open, restoreFocus = false) {
        opened = mobile.matches && open;
        if (!opened && restoreFocus && mobile.matches) toggle.focus();
        nav.classList.toggle('header__nav_open', opened);
        header?.classList.toggle('home-header_menu-open', opened);
        document.documentElement.classList.toggle('menu-open', opened);
        toggle.setAttribute('aria-expanded', String(opened));
        nav.inert = mobile.matches && !opened;
        if (opened) close?.focus({preventScroll:true});
    }
    toggle.addEventListener('click', () => setOpen(!opened, opened));
    close?.addEventListener('click', () => setOpen(false, true));
    overlay?.addEventListener('click', () => setOpen(false, true));
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { if (opened) setOpen(false); }));
    document.addEventListener('keydown', e => {
        if (!opened) return;
        if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); }
        if (e.key === 'Tab') {
            const focusable = [...nav.querySelectorAll('button, a[href]')];
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (e.shiftKey && (document.activeElement === first || !nav.contains(document.activeElement))) { e.preventDefault(); last?.focus(); }
            else if (!e.shiftKey && (document.activeElement === last || !nav.contains(document.activeElement))) { e.preventDefault(); first?.focus(); }
        }
    });
    mobile.addEventListener('change', () => setOpen(false));
    setOpen(false);
    const searchLink = document.querySelector('.home-search-link');
    if (document.querySelector('.home #organizations') && searchLink) searchLink.href = '#organizations';
    const path = location.pathname.split('/').pop();
    const section = /^org(?:-\d+)?\.html$/.test(path) ? 'catalog.html' :
        /^project(?:-\d+)?\.html$/.test(path) ? 'projects.html' :
        /^story(?:-\d+)?\.html$/.test(path) ? 'news.html' :
        /^request(?:-\d+)?\.html$/.test(path) || path === 'offer.html' ? 'help.html' :
        path === 'join.html' ? 'about.html' : path;
    nav.querySelectorAll('a').forEach(a => {
        if (a.getAttribute('href') === section) a.setAttribute('aria-current','page');
    });
})();

(() => {
    const ways = [...document.querySelectorAll('.ways__item')];
    const requests = [...document.querySelectorAll('.requests .card')];
    const reset = document.querySelector('.reset');
    let active = '';
    function filter(kind) {
        active = kind;
        ways.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.type === kind)));
        requests.forEach(card => card.hidden = Boolean(kind && card.dataset.kind !== kind));
        if (reset) reset.hidden = !kind;
    }
    ways.forEach(button => button.addEventListener('click', () => filter(active === button.dataset.type ? '' : button.dataset.type)));
    reset?.addEventListener('click',() => filter(''));
    const search = document.querySelector('#organizations input');
    const topics = [...document.querySelectorAll('#organizations [data-topic]')];
    const cards = [...document.querySelectorAll('#organizations .card')];
    const empty = document.querySelector('#organizations .empty');
    let topic = '';
    function searchOrgs(){
        const q = search?.value.trim().toLocaleLowerCase('ru').replace(/\s+/g,' ') || '';
        let count = 0;
        cards.forEach(card => {
            card.hidden = Boolean((topic && card.dataset.tag !== topic) || !card.innerText.toLocaleLowerCase('ru').replace(/\s+/g,' ').includes(q));
            if (!card.hidden) count++;
        });
        topics.forEach(button => button.setAttribute('aria-pressed',String(Boolean(topic && topic === button.dataset.topic))));
        if(empty) empty.textContent = count ? '' : 'По вашему запросу ничего не найдено.';
    }
    search?.addEventListener('input',searchOrgs);
    topics.forEach(button => button.addEventListener('click',()=> {topic=topic===button.dataset.topic?'':button.dataset.topic; if(!button.dataset.topic && search) search.value=''; searchOrgs();}));
})();

(() => {
    const cards = [...document.querySelectorAll('.listing .card')];
    if (!cards.length) return;
    const form = document.querySelector('.filters');
    const search = form?.querySelector('input[type=search]');
    const selects = [...(form?.querySelectorAll('select') || [])];
    const tabs = [...document.querySelectorAll('.listing-topics button')];
    const count = document.querySelector('.count');
    let kind = '';
    function filter() {
        let n=0;
        const q=search?.value.trim().toLocaleLowerCase('ru').replace(/\s+/g,' ') || '';
        cards.forEach(card => {
            const matches=(!kind || card.dataset.kind===kind) && selects.every(s=>!s.value || card.dataset[s.dataset.key]===s.value) && card.textContent.toLocaleLowerCase('ru').replace(/\s+/g,' ').includes(q);
            card.hidden=!matches;
            if(matches)n++;
        });
        if(count)count.textContent='Найдено: '+n;
        tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.kind===kind)));
    }
    form?.addEventListener('submit',e=>e.preventDefault());
    form?.addEventListener('input',filter);
    form?.addEventListener('reset',()=>{kind='';setTimeout(filter,0)});
    tabs.forEach(t=>t.addEventListener('click',()=>{kind=t.dataset.kind;filter()}));
    cards.forEach(card=>card.querySelectorAll('.card__meta button').forEach(button=>button.addEventListener('click',()=>{
        const key=button.dataset.tag?'tag':'city';
        const s=selects.find(el=>el.dataset.key===key);
        if(s){s.value=s.value===button.dataset[key]?'':button.dataset[key];s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));}
    })));
})();

(() => {
    const dialog = document.querySelector('.trust-info');
    document.querySelectorAll('.trust-badge').forEach(button=>button.addEventListener('click',()=>dialog?.showModal()));
    dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    document.querySelectorAll('.demo-form').forEach(form=>form.addEventListener('submit',e=>{
        e.preventDefault();
        form.querySelector('[role=status]').textContent='Демонстрация: данные не отправлены.';
    }));
})();
(() => {
    const report=document.querySelector('.report-dialog');
    document.querySelectorAll('.report-btn').forEach(button=>button.addEventListener('click',()=>report?.showModal()));
    document.querySelectorAll('.detail-hero__gallery').forEach(gallery=>{
        let index=0;
        const image=gallery.querySelector('.detail-hero__image');
        const status=gallery.querySelector('.gallery-controls span');
        gallery.querySelectorAll('[data-slide]').forEach(button=>button.addEventListener('click',()=>{
            index=(index+1)%2;
            image.classList.toggle('robot',index===0);
            image.classList.toggle('team',index===1);
            status.textContent=(index+1)+' / 2';
        }));
    });
})();
(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Reveal complete content blocks, never both a parent and its descendants.
    const blocks = document.querySelectorAll('.home .home-section, .home .home-join, .home .home-start, .page-inner .page__inner > .page__item:not(.detail-hero), .home-footer');
    const reveal = block => {
        block.classList.remove('site-reveal_pending');
        block.classList.add('site-reveal_running');
        block.addEventListener('animationend', () => block.classList.remove('site-reveal_running'), { once: true });
    };
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            reveal(entry.target);
        });
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
    blocks.forEach(block => {
        // Navigation back to an already-scrolled page must not hide preceding sections.
        if (block.getBoundingClientRect().bottom <= 0) return;
        block.classList.add('site-reveal_pending');
        observer.observe(block);
        block.addEventListener('focusin', () => {
            if (!block.classList.contains('site-reveal_pending')) return;
            observer.unobserve(block);
            reveal(block);
        });
    });
})();
(() => {
    const widgets = [];
    let id = 0;
    document.querySelectorAll('.filters select, .demo-form select').forEach(select => {
        if (select.multiple || select.required || select.disabled) return;
        const wrap = document.createElement('div');
        wrap.className = 'site-select';
        select.before(wrap);
        wrap.append(select);
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'site-select__trigger';
        trigger.setAttribute('role','combobox');
        trigger.setAttribute('aria-haspopup','listbox');
        trigger.setAttribute('aria-expanded','false');
        const label = select.getAttribute('aria-label') || select.labels?.[0]?.firstChild?.textContent?.trim() || 'Выберите вариант';
        trigger.setAttribute('aria-label',label);
        const value = document.createElement('span');
        value.className = 'site-select__value';
        trigger.append(value);
        const list = document.createElement('div');
        list.className = 'site-select__list';
        list.id = 'site-select-options-' + (++id);
        list.setAttribute('role','listbox');
        list.setAttribute('aria-label',label);
        list.hidden = true;
        trigger.setAttribute('aria-controls',list.id);
        wrap.append(trigger,list);
        select.hidden = true;
        select.tabIndex = -1;
        const options = [...select.options];
        const rows = options.map((option,i) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'site-select__option';
            row.id = list.id + '-' + i;
            row.setAttribute('role','option');
            row.tabIndex = -1;
            row.disabled = option.disabled;
            row.textContent = option.text;
            row.addEventListener('pointerdown',e=>e.preventDefault());
            row.addEventListener('click',()=> choose(i));
            list.append(row);
            return row;
        });
        let active = Math.max(0,select.selectedIndex);
        let search = '', searchTime = 0;
        function sync() {
            value.textContent = select.selectedOptions[0]?.text || '';
            trigger.setAttribute('aria-label', label + ': ' + value.textContent);
            rows.forEach((row,i)=>row.setAttribute('aria-selected',String(i===select.selectedIndex)));
        }
        function highlight(i) {
            active = i;
            rows.forEach((row,j)=>row.classList.toggle('is-highlighted',j===i));
            if (i>=0 && rows[i]) {
                trigger.setAttribute('aria-activedescendant',rows[i].id);
                const row = rows[i];
                if(row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
                else if(row.offsetTop+row.offsetHeight > list.scrollTop+list.clientHeight) list.scrollTop = row.offsetTop+row.offsetHeight-list.clientHeight;
            }
        }
        function close() {
            list.hidden = true;
            wrap.classList.remove('site-select_above');
            trigger.setAttribute('aria-expanded','false');
            trigger.removeAttribute('aria-activedescendant');
        }
        function open() {
            widgets.forEach(w=>{if(w.wrap!==wrap)w.close();});
            list.hidden = false;
            wrap.classList.toggle('site-select_above',window.innerHeight-trigger.getBoundingClientRect().bottom < list.offsetHeight+12 && trigger.getBoundingClientRect().top > list.offsetHeight+12);
            trigger.setAttribute('aria-expanded','true');
            highlight(select.selectedIndex >= 0 ? select.selectedIndex : options.findIndex(o=>!o.disabled));
        }
        function choose(i) {
            if(i<0 || options[i]?.disabled) return;
            select.selectedIndex=i;
            sync();
            select.dispatchEvent(new Event('input',{bubbles:true}));
            select.dispatchEvent(new Event('change',{bubbles:true}));
            close();
            trigger.focus();
        }
        function step(dir) {
            let i=active;
            do {i+=dir;} while(i>=0 && i<options.length && options[i].disabled);
            if(i>=0 && i<options.length) highlight(i);
        }
        trigger.addEventListener('click',()=>list.hidden?open():close());
        trigger.addEventListener('keydown',e=>{
            if(e.key==='Escape'){if(!list.hidden){e.preventDefault();close();}return;}
            if(e.key==='Tab'){close();return;}
            if(e.key==='ArrowDown'||e.key==='ArrowUp'){
                e.preventDefault();
                if(list.hidden)open();else step(e.key==='ArrowDown'?1:-1);
            }else if(e.key==='Home'||e.key==='End'){
                if(list.hidden)return;
                e.preventDefault();
                const i=e.key==='Home'?options.findIndex(o=>!o.disabled):options.map(o=>!o.disabled).lastIndexOf(true);
                if(i>=0)highlight(i);
            }else if(e.key==='Enter'||e.key===' '){
                e.preventDefault();
                if(list.hidden)open();else choose(active);
            }else if(e.key.length===1 && !e.ctrlKey && !e.metaKey && !e.altKey){
                const now=Date.now();
                search=(now-searchTime>700?'':search)+e.key.toLocaleLowerCase('ru');
                searchTime=now;
                const i=options.findIndex(o=>!o.disabled&&o.text.toLocaleLowerCase('ru').startsWith(search));
                if(i>=0){e.preventDefault();if(list.hidden)open();highlight(i);}
            }
        });
        trigger.addEventListener('blur',()=>close());
        select.addEventListener('input',sync);
        select.addEventListener('change',sync);
        select.form?.addEventListener('reset',()=>{setTimeout(sync,0);close();});
        widgets.push({wrap,close});
        sync();
    });
    document.addEventListener('pointerdown',e=>widgets.forEach(w=>{if(!w.wrap.contains(e.target))w.close();}));
    window.addEventListener('resize',()=>widgets.forEach(w=>w.close()));
})();
