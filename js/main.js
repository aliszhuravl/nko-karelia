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
if (!document.querySelector('.home.structure')) return;
const helpFilters = document.querySelectorAll('.request_filters [data-type]');
const requests = document.querySelectorAll('#help-requests [data-kind]');

function filterRequests(type) {
  helpFilters.forEach(button => button.setAttribute('aria-pressed', button.dataset.type === type));
  requests.forEach(card => {
    card.hidden = type ? card.dataset.kind !== type : card.hasAttribute('data-more');
  });
}

helpFilters.forEach(button => {
  button.addEventListener('click', () => filterRequests(button.dataset.type));
});

const mapStage = document.querySelector('.geo_map_stage');
const mapFrame = mapStage.querySelector('svg').viewBox.baseVal;
const cityButtons = [...document.querySelectorAll('.geo_cities button')];
const layerButtons = document.querySelectorAll('#geography [data-layer]');
const scope = document.querySelector('.geo_scope');
const count = document.querySelector('.geo_count');
const countLabel = document.querySelector('.geo_label');
const layerLabels = {orgs: 'НКО', projects: 'Активные проекты', help: 'Запросы помощи'};
let selectedCity = cityButtons[0];
let layer = 'orgs';

const mapPins = cityButtons.map(city => {
  const pin = document.createElement('button');
  pin.type = 'button';
  pin.className = 'geo_pin';
  pin.style.left = `${(city.dataset.x - mapFrame.x) / mapFrame.width * 100}%`;
  pin.style.top = `${(city.dataset.y - mapFrame.y) / mapFrame.height * 100}%`;
  pin.title = city.dataset.city;
  pin.addEventListener('click', () => selectCity(city));
  city.addEventListener('click', () => selectCity(city));
  mapStage.append(pin);
  return pin;
});

function selectCity(city) {
  selectedCity = city;
  updateMap();
}

function updateMap() {
  layerButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.layer === layer));
  cityButtons.forEach((city, index) => {
    const value = city.dataset[layer];
    const isSelected = city === selectedCity;
    const pin = mapPins[index];
    city.setAttribute('aria-pressed', isSelected);
    city.querySelector('strong').textContent = value;
    pin.setAttribute('aria-pressed', isSelected);
    pin.setAttribute('aria-label', `${city.dataset.city}. ${layerLabels[layer]}: ${value}`);
    pin.textContent = value;
  });
  scope.textContent = selectedCity.dataset.city;
  count.textContent = selectedCity.dataset[layer];
  countLabel.textContent = layerLabels[layer];
}

layerButtons.forEach(button => {
  button.addEventListener('click', () => {
    layer = button.dataset.layer;
    updateMap();
  });
});
updateMap();

const search = document.querySelector('#geo-org-search');
const categoryButtons = document.querySelectorAll('.geo_categories [data-category]');
const organizations = [...document.querySelectorAll('#geo-org-list li')];
const cityFilter = document.querySelector('.geo_clear_city');
const catalogStatus = document.querySelector('.geo_status');
const normalize = text => text.trim().toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ');
let category = '';
let catalogCity = '';

function filterOrganizations() {
  const query = normalize(search.value);
  let visibleCount = 0;
  for (const organization of organizations) {
    const {category: direction, city} = organization.dataset;
    const name = organization.querySelector('strong').textContent;
    const matches = (!category || category === direction)
      && (!catalogCity || catalogCity === city)
      && (!query || normalize(name).includes(query) || normalize(city).includes(query));
    organization.hidden = !matches;
    if (matches) visibleCount++;
  }
  categoryButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.category === category));
  cityFilter.hidden = !catalogCity;
  cityFilter.textContent = catalogCity ? `${catalogCity} ×` : '';
  cityFilter.setAttribute('aria-label', `Сбросить фильтр по городу: ${catalogCity}`);
  catalogStatus.textContent = visibleCount
    ? `Показано ${visibleCount} из ${organizations.length} организаций в демо-каталоге.`
    : 'В демо-каталоге ничего не найдено.';
}

search.addEventListener('input', filterOrganizations);
window.addEventListener('pageshow', filterOrganizations);
categoryButtons.forEach(button => {
  button.addEventListener('click', () => {
    category = button.dataset.category;
    filterOrganizations();
  });
});
cityFilter.addEventListener('click', () => {
  catalogCity = '';
  filterOrganizations();
  search.focus({preventScroll: true});
});
document.querySelector('.geo_find').addEventListener('click', () => {
  catalogCity = selectedCity.dataset.city;
  category = '';
  search.value = '';
  filterOrganizations();
});
document.querySelectorAll('[href="#organizations"]').forEach(link => {
  link.addEventListener('click', () => search.focus({preventScroll: true}));
});

})();

(() => {
if (!document.querySelector('.page-inner.structure')) return;
const filters = document.querySelector('.filters');
if (filters) {
  const normalize = value => value.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim();
  const search = filters.querySelector('input');
  const selects = [...filters.querySelectorAll('select')];
  if (location.pathname.endsWith('/catalog.html')) {
    const city = new URLSearchParams(location.search).get('city')?.trim();
    const cityFilter = selects.find(field => field.dataset.key === 'city');
    if (city && city.length <= 90 && cityFilter) {
      if (![...cityFilter.options].some(option => option.value === city)) {
        cityFilter.add(new Option(city, city));
      }
      cityFilter.value = city;
    }
  }
  const cards = [...document.querySelectorAll('.listing article')];
  const methods = document.querySelectorAll('.board [data-type]');
  const directionTopics = document.querySelector('.direction_topics');
  const directions = selects.find(field => field.dataset.key === 'tag');
  const directionButtons = [];
  if (directionTopics && directions) {
    for (const option of directions.options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option.value || 'Все направления';
      button.onclick = () => {
        directions.value = directions.value === option.value ? '' : option.value;
        directions.dispatchEvent(new Event('change', {bubbles:true}));
        filter();
      };
      directionTopics.append(button);
      directionButtons.push({button, value:option.value});
    }
    directionTopics.hidden = false;
  }
  const tags = [];
  const requestedKind = new URLSearchParams(location.search).get('kind');
  let kind = [...methods].some(button => button.dataset.type === requestedKind) ? requestedKind : '';
  for (const card of cards) {
    const group = card.querySelector('small');
    const projectCity = card.querySelector('.project_city');
    const keys = card.classList.contains('task') ? ['kind', 'city']
      : card.closest('.portfolio') ? ['city', 'tag'] : ['tag', 'city'];
    group.classList.add('filter_tags');
    group.replaceChildren();
    projectCity?.replaceChildren();
    for (const key of keys) {
      const field = selects.find(select => select.dataset.key === key);
      const value = card.dataset[key];
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = value;
      button.onclick = () => {
        if (field) { field.value = field.value === value ? '' : value; field.dispatchEvent(new Event('change', {bubbles:true})); }
        else kind = kind === value ? '' : value;
        filter();
        button.scrollIntoView({block: 'nearest'});
      };
      (key === 'city' && projectCity ? projectCity : group).append(button, ' ');
      tags.push({button, field, value});
    }
  }
  methods.forEach(button => {
    button.onclick = () => {
      kind = kind === button.dataset.type ? '' : button.dataset.type;
      filter();
    };
  });
  function filter() {
    methods.forEach(button => button.setAttribute('aria-pressed', button.dataset.type === kind));
    for (const {button, value} of directionButtons) {
      button.setAttribute('aria-pressed', directions.value === value);
    }
    for (const {button, field, value} of tags) {
      button.setAttribute('aria-pressed', (field ? field.value : kind) === value);
    }
    const words = normalize(search.value).split(/\s+/);
    let count = 0;
    for (const card of cards) {
      const text = normalize(card.textContent + ' ' + Object.values(card.dataset).join(' '));
      card.hidden = (kind && kind !== card.dataset.kind) || !words.every(word => text.includes(word)) ||
        selects.some(field => field.value && card.dataset[field.dataset.key] !== field.value);
      if (!card.hidden) count++;
    }
    const status = document.querySelector('[role=status]');
    status.classList.toggle('count', count > 0);
    status.textContent = count ? 'Найдено: ' + count : 'Ничего не найдено. Попробуйте сбросить фильтры.';
  }
  filters.oninput = filter;
  filters.onchange = filter;
  filters.onsubmit = event => event.preventDefault();
  filters.onreset = () => {
    kind = '';
    requestAnimationFrame(filter);
  };
  window.addEventListener('pageshow', filter);
}
const tabs = document.querySelectorAll('button[data-section]');
for (const tab of tabs) {
  tab.onclick = () => {
    tabs.forEach(item => item.setAttribute('aria-pressed', item === tab));
    document.querySelectorAll('article[data-section]').forEach(card => {
      card.hidden = Boolean(tab.dataset.section && card.dataset.section !== tab.dataset.section);
    });
  };
}
const initialSection = new URLSearchParams(location.search).get('section');
const newsSections = new Map([['news', 'Новости'], ['events', 'Мероприятия']]);
if (newsSections.has(initialSection)) {
  [...tabs].find(tab => tab.dataset.section === newsSections.get(initialSection))?.click();
}
// В общем поле адрес почты может начинаться с цифр.
let contactFieldCount = 0;
function setupContact(input) {
  const phoneOnly = input.type === 'tel';
  const digits = text => text.replace(/\D/g, '');
  const phoneCharacters = /^[+\d ()-]+$/;
  const russianError = 'Введите полный номер. После +7 должно быть 10 цифр.';
  const internationalError = 'Введите международный номер с кодом страны. Допустимо от 7 до 15 цифр.';
  const error = document.createElement('span');
  error.className = 'contact_error';
  error.id = 'contact-error-' + ++contactFieldCount;
  error.setAttribute('aria-live', 'polite');
  input.after(error);
  input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '));

  let formatted = '';
  let original = input.value;
  let previous = input.value;

  function validationMessage() {
    const value = input.value.trim();
    if (!value) return phoneOnly ? 'Укажите номер телефона.' : 'Укажите телефон или электронную почту.';
    if (!phoneOnly && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return '';
    if (phoneOnly || phoneCharacters.test(value)) {
      const phone = value.replace(/[ ()-]/g, '');
      if (/^\+7\d{10}$/.test(phone)) return '';
      const international = phone.startsWith('+') && !phone.startsWith('+7');
      if (!phoneOnly && international) return /^\+[1-9]\d{6,14}$/.test(phone) ? '' : internationalError;
      return russianError;
    }
    return 'Введите корректный адрес электронной почты.';
  }

  function showError(message) {
    error.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  input.addEventListener('beforeinput', event => {
    if (input.selectionStart !== input.selectionEnd || input.value !== formatted) return;
    let pos = input.selectionStart;
    if (event.inputType === 'deleteContentBackward') {
      while (pos && /[ ()-]/.test(formatted[pos - 1])) pos--;
    } else if (event.inputType === 'deleteContentForward') {
      while (pos < formatted.length && /[ ()-]/.test(formatted[pos])) pos++;
    } else return;
    input.setSelectionRange(pos, pos);
  });

  input.addEventListener('input', event => {
    if (event.isComposing) return;
    let value = input.value;
    const appended = formatted && event.data && value === formatted + event.data;
    const raw = appended ? original + event.data : value;
    if (appended && !phoneCharacters.test(event.data)) value = raw;

    const number = digits(value);
    const international = value.startsWith('+') && !value.startsWith('+7');
    const prefix = /^[78]/.test(number);
    const limit = international ? 15 : prefix ? 11 : 10;
    if (phoneCharacters.test(value) && number.length > limit) {
      input.value = previous;
      const message = international ? internationalError : 'В российском номере после +7 может быть только 10 цифр.';
      input.setCustomValidity(message);
      showError(message);
      return;
    }

    formatted = '';
    original = raw;
    if (phoneCharacters.test(value) && !international && number.length >= 2) {
      const local = prefix ? number.slice(1) : number;
      formatted = '+7 (' + local.slice(0, 3);
      if (local.length > 3) formatted += ') ' + local.slice(3, 6);
      if (local.length > 6) formatted += '-' + local.slice(6, 8);
      if (local.length > 8) formatted += '-' + local.slice(8);
      const before = digits(value.slice(0, input.selectionStart)).length;
      const cursor = before + (prefix ? 0 : 1);
      const positions = [...formatted.matchAll(/\d/g)];
      const end = cursor ? (positions[cursor - 1]?.index ?? formatted.length - 1) + 1 : 0;
      input.value = formatted;
      input.setSelectionRange(end, end);
    } else {
      input.value = value;
    }
    previous = input.value;
    const message = validationMessage();
    input.setCustomValidity(message);
    if (error.textContent) showError(message);
  });

  input.addEventListener('blur', () => {
    if (input.value) showError(input.validationMessage || validationMessage());
  });
  input.addEventListener('invalid', () => {
    showError(input.validity.customError ? input.validationMessage : validationMessage());
  });
  input.form.addEventListener('reset', () => {
    formatted = '';
    original = previous = input.defaultValue;
    input.setCustomValidity('');
    showError('');
  });
}

for (const form of document.querySelectorAll('.demo')) {
  const status = form.querySelector('[role=status]');
  const passwords = form.querySelectorAll('[type=password]');
  const contact = form.querySelector('[data-contact]');
  if (contact) setupContact(contact);
  form.oninput = () => {
    status.textContent = '';
    if (passwords.length === 2) {
      passwords[1].setCustomValidity(passwords[0].value === passwords[1].value ? '' : 'Пароли не совпадают');
    }

  };
  form.onsubmit = event => {
    event.preventDefault();
    if (form.querySelector('[data-trap]')?.value) return;
    form.reset();
    status.textContent = 'Проверка пройдена. В макете данные не отправляются.';
    status.focus();
  };
}
const workshop = document.querySelector('.workshop');
if (workshop) {
  const slides = workshop.querySelectorAll(':scope > :is(.community,.photo)');
  const controls = workshop.querySelector('.switch');
  const [prev,next,play] = controls.querySelectorAll('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let index = 0;
  let timer;
  function show(indexChange) {
    index = (index + indexChange + slides.length) % slides.length;
    slides.forEach((slide,i) => slide.dataset.current = i === index);
    controls.querySelector('span').textContent = (index+1) + ' / ' + slides.length;
  }
  function schedule() {
    clearInterval(timer);
    play.classList.toggle('paused',paused);
    play.setAttribute('aria-label', paused ? 'Включить автолистание' : 'Пауза');
    if (!paused && !document.hidden && !document.querySelector('dialog[open]')) {
      timer = setInterval(() => show(1), 6000);
    }
  }
  prev.onclick = () => {show(-1);schedule()};
  next.onclick = () => {show(1);schedule()};
  play.onclick = () => {paused = !paused;schedule()};
  motion.onchange = () => {paused = motion.matches;schedule()};
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('toggle',event => {
    if (event.target.matches('dialog')) schedule();
  },true);
  show(0);
  schedule();
}

for (const button of document.querySelectorAll('[data-write],[data-reply]')) {
  const target = button.hasAttribute('data-write') ? '.coordinator .write, #contacts .write' : '#need .reply';
  const dialog = button.hasAttribute('aria-controls')
    ? document.getElementById(button.getAttribute('aria-controls'))
    : document.querySelector(target);
  if (dialog instanceof HTMLDialogElement) button.onclick = () => dialog.showModal();
}

const gallery = document.querySelector('#documents');
if (gallery) {
  const track = gallery.querySelector('.papers');
  const items = [...track.children];
  const viewer = gallery.querySelector('.viewer');
  const nav = gallery.querySelector('.slide_nav');
  let current = 0;
  function showDocument(i) {
    current = (i + items.length) % items.length;
    viewer.querySelector('strong').textContent = items[current].querySelector('figcaption').textContent;
    viewer.querySelector('img').src = items[current].querySelector('img').src;
    viewer.querySelector('span').textContent = (current+1) + ' / ' + items.length;
  }
  items.forEach((item,i) => {
    item.querySelector('button').onclick = () => {
      showDocument(i);
      viewer.showModal();
    };
  });
  const step = () => items[1].offsetLeft - items[0].offsetLeft;
  function position() {
    const start = Math.round(track.scrollLeft / step());
    const end = Math.min(items.length,start + Math.round(track.clientWidth / step()));
    nav.querySelector('span').textContent = (end === start+1 ? end : (start+1)+'–'+end) + ' / ' + items.length;
  }
  function move(delta) {
    const max = track.scrollWidth - track.clientWidth;
    const dest = track.scrollLeft + step()*delta;
    track.scrollLeft = dest > max+1 ? 0 : dest < -1 ? max : dest;
  }
  track.addEventListener('scroll',position);
  new ResizeObserver(position).observe(track);
  for (const [area,go] of [[nav,move],[viewer,delta=>showDocument(current+delta)]]) {
    const [prev,next] = area.querySelectorAll('.slide_nav button');
    prev.onclick = () => go(-1);
    next.onclick = () => go(1);
    area.onkeydown = event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        go(event.key === 'ArrowLeft' ? -1 : 1);
      }
    };
  }
}

for (const slider of document.querySelectorAll('.story_gallery')) {
  const frames = slider.querySelectorAll('.frame');
  const [prev,next] = slider.querySelectorAll('button');
  const counter = slider.querySelector('.slide_nav span');
  counter.setAttribute('aria-live','polite');
  let current = 0;
  function change(delta) {
    current = (current + frames.length + delta) % frames.length;
    frames.forEach((frame,i) => frame.hidden = i !== current);
    counter.textContent = (current + 1) + ' / ' + frames.length;
  }
  prev.onclick = () => change(-1);
  next.onclick = () => change(1);
  slider.onkeydown = event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  let start;
  slider.onpointerdown = event => {start = event.clientX};
  slider.onpointercancel = () => {start = undefined};
  slider.onpointerup = event => {
    const dx = event.clientX - start;
    if (Math.abs(dx) > 50) change(dx < 0 ? 1 : -1);
    start = undefined;
  };
  change(0);
}

const login = document.querySelector('.login');
if (login) {
  const phone = login.querySelector('#phone');
  const number = phone.querySelector('input[type=tel]');
  const code = phone.querySelector('[inputmode=numeric]');
  const change = phone.querySelector('[type=button]');
  const submit = phone.querySelector('[type=submit]');
  const status = phone.querySelector('[role=status]');
  const vk = login.querySelector('.vk');
  const notice = vk.nextElementSibling;
  setupContact(number);

  function showCode(active) {
    number.readOnly = active;
    code.disabled = code.parentElement.hidden = change.hidden = phone.querySelector('#hint').hidden = !active;
    code.value = '';
    code.setCustomValidity('');
    status.textContent = '';
    submit.textContent = active ? 'Войти' : 'Получить код';
  }

  for (const button of login.querySelectorAll('[aria-controls]')) {
    button.onclick = () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      notice.textContent = '';
      for (const option of login.querySelectorAll('[aria-controls]')) {
        option.setAttribute('aria-pressed', option === button);
        document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button;
      }
      showCode(false);
    };
  }
  change.onclick = () => {
    showCode(false);
    number.focus();
  };
  login.addEventListener('input', () => {
    notice.textContent = status.textContent = '';
    code.setCustomValidity('');
  });
  phone.onsubmit = event => {
    event.preventDefault();
    notice.textContent = '';
    if (code.disabled) {
      if (!/^\+7\d{10}$/.test(number.value.replace(/[ ()-]/g, ''))) {
        number.setCustomValidity('Введите номер целиком в формате +7 (___) ___-__-__');
        number.reportValidity();
        return;
      }
      showCode(true);
      code.focus();
    } else if (code.value !== phone.querySelector('#hint b').textContent) {
      code.setCustomValidity('Введите тестовый код из подсказки');
      code.reportValidity();
    } else {
      phone.reset();
      showCode(false);
      status.textContent = 'Код принят. Вход по телефону завершён в деморежиме.';
      status.focus();
    }
  };
  vk.onclick = () => {
    login.querySelector('form:not([hidden]) [role=status]').textContent = '';
    notice.textContent = 'Здесь откроется окно входа VK ID. В демоверсии переход в VK отключён.';
    notice.focus();
  };
}

})();

(() => {
// Демонстрационные состояния макета. При интеграции получать TRUST_LEVEL от сервера.
const demoVerified = new Set(['org-1.html', 'org-4.html', 'org.html', 'org-5.html']);
const profile = location.pathname.split('/').pop();
const targets = [...document.querySelectorAll('.organizations .card, .listing .card')]
  .filter(card => demoVerified.has(card.querySelector('h3 a')?.getAttribute('href')));
if (demoVerified.has(profile)) targets.push(document.querySelector('main h1'));
if (targets.length) {
  const info = document.createElement('dialog');
  info.className = 'trust_info';
  info.setAttribute('aria-labelledby', 'trust_title');
  info.innerHTML = `
    <form method="dialog"><button aria-label="Закрыть">×</button></form>
    <h3 id="trust_title">Что означает статус «Проверена»?</h3>
    <p>В макете это пример статуса. Проверка конкретной организации не подтверждена.</p>
    <p>Предлагаем показывать знак после того, как модератор сверит сведения в реестре, документы и контакты НКО.</p>
    <p>Статус относится к данным организации. Она не гарантирует выполнение каждого проекта.</p>`;
  document.body.append(info);
  for (const target of targets) {
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'trust-badge trust_badge';
    badge.setAttribute('aria-haspopup','dialog');
    badge.setAttribute('aria-label','Проверена · пример статуса. Что означает статус «Проверена»?');
    badge.textContent = 'Проверена';
    badge.onclick = () => info.showModal();
    if (target.matches('h1')) { badge.classList.add('trust-badge_inline'); target.before(badge); }
    else (target.querySelector('.org_mark') ? target.querySelector('.body') : target).append(badge);
  }
}

})();

(() => {
  const header = document.querySelector('.page-container > header');
  if (!header) return;

  const root = document.documentElement;
  const storageKey = 'nko-visual-preferences';
  const defaults = {size: '100', contrast: false, links: false};
  let preferences = {...defaults};

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) {
      preferences = {
        size: ['100', '115', '130'].includes(saved.size) ? saved.size : defaults.size,
        contrast: saved.contrast === true,
        links: saved.links === true,
      };
    }
  } catch {
    // The controls also work when browser storage is unavailable.
  }

  const toolbar = document.createElement('aside');
  toolbar.className = 'visual_access';
  toolbar.innerHTML = `<button type="button" class="visual_open"
      aria-label="Версия для слабовидящих" aria-haspopup="dialog" aria-controls="visual-settings">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/>
        <circle cx="12" cy="12" r="2.5"/>
      </svg>
      <span>Версия для слабовидящих</span>
    </button>`;
  header.querySelector('.header__actions').prepend(toolbar);

  const dialog = document.createElement('dialog');
  dialog.className = 'visual_dialog';
  dialog.id = 'visual-settings';
  dialog.setAttribute('aria-labelledby', 'visual-settings-title');
  dialog.innerHTML = `<form method="dialog">
      <h2 id="visual-settings-title">Настройки отображения</h2>
      <fieldset>
        <legend>Размер текста</legend>
        <div class="visual_sizes">
          <label><input type="radio" name="size" value="100" autofocus> 100%</label>
          <label><input type="radio" name="size" value="115"> 115%</label>
          <label><input type="radio" name="size" value="130"> 130%</label>
        </div>
      </fieldset>
      <label class="visual_option"><input type="checkbox" name="contrast"> Высокий контраст</label>
      <label class="visual_option"><input type="checkbox" name="links"> Подчёркивать ссылки</label>
      <div class="visual_actions">
        <button type="reset" class="btn btn_transparent">Сбросить</button>
        <button type="submit" class="btn">Готово</button>
      </div>
    </form>`;
  document.body.append(dialog);

  const opener = toolbar.querySelector('button');
  const form = dialog.querySelector('form');
  const inputs = form.elements;

  function applyPreferences() {
    root.toggleAttribute('data-visual-contrast', preferences.contrast);
    root.toggleAttribute('data-visual-links', preferences.links);
    if (preferences.size === defaults.size) root.removeAttribute('data-visual-size');
    else root.dataset.visualSize = preferences.size;
  }

  function syncControls() {
    inputs.namedItem('size').value = preferences.size;
    inputs.namedItem('contrast').checked = preferences.contrast;
    inputs.namedItem('links').checked = preferences.links;
  }

  function savePreferences() {
    applyPreferences();
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      // The settings remain active on this page.
    }
  }

  form.addEventListener('change', () => {
    preferences = {
      size: inputs.namedItem('size').value,
      contrast: inputs.namedItem('contrast').checked,
      links: inputs.namedItem('links').checked,
    };
    savePreferences();
  });
  form.addEventListener('reset', event => {
    event.preventDefault();
    preferences = {...defaults};
    syncControls();
    savePreferences();
  });

  opener.addEventListener('click', () => {
    dialog.showModal();
    form.querySelector('input[name="size"]:checked').focus();
  });
  dialog.addEventListener('close', () => opener.focus());

  syncControls();
  applyPreferences();
})();

(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Reveal self-contained objects. A listing may run below the fold; its first
    // visible row must not trigger the cards that the visitor has not reached.
    const groupSelector = '.grid, .metrics_totals, .metrics_grid, .ways_home, .geo_grid, .home_projects, .selection_news_cards, .requests, .join_options, .join_steps, .audience, .tasks';
    const atomicSelector = '.card, .panel, .home_project, .task, .way_choice, .join_invite, .feature, .help_invite, .publishing, .operator_section, .feedback_section, #platform';
    const roots = [...document.querySelectorAll('.home .home-section, .home .home-join, .home .home-start, .page-inner .page__inner > .page__item:not(.detail-hero), .structure-main > section:not(.home-hero), .structure-content > section, .structure-content > .project_detail, .structure-content > .feature, .structure-content > .grid, .structure-content > .split:not(:has(section)), .home-footer')].filter((block, _, all) => !all.some(parent => parent !== block && parent.contains(block)));
    const targets = new Set();
    const collect = block => {
        if (block.matches('script,style,svg,[aria-hidden="true"]') || !block.children.length && !block.textContent.trim()) return;
        if (block.matches(atomicSelector)) { targets.add(block); return; }
        if (block.matches(groupSelector)) {
            for (const child of block.children) targets.add(child);
            return;
        }
        if (block.querySelector(groupSelector)) {
            for (const child of block.children) collect(child);
            return;
        }
        targets.add(block);
    };
    roots.forEach(collect);

    const reveal = block => {
        if (!block.classList.contains('site-reveal_pending')) return;
        block.classList.remove('site-reveal_pending');
        block.classList.add('site-reveal_running');
        block.addEventListener('animationend', () => block.classList.remove('site-reveal_running'), { once:true });
    };
    const inset = Math.min(80, Math.round(window.innerHeight * .1));
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            reveal(entry.target);
        }
    }, { threshold:0, rootMargin:`0px 0px -${inset}px 0px` });
    targets.forEach(block => {
        // Preserve already passed content during history restoration.
        if (block.getClientRects().length && block.getBoundingClientRect().bottom <= 0) return;
        block.classList.add('site-reveal_pending');
        observer.observe(block);
        block.addEventListener('focusin', () => {
            observer.unobserve(block);
            reveal(block);
        });
    });
})();

(() => {
    const widgets = [];
    let id = 0;
    document.querySelectorAll('.filters select, .demo-form select, .feedback_form select').forEach(select => {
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
(() => {
    // Keep typography in live status text and JS-created UI labels as well as static HTML.
    const re = /(?<![\p{L}\p{N}–—‑-])(?:а|и|но|да|или|либо|зато|однако|что|чтобы|как|если|когда|пока|хотя|чем|словно|будто|также|поскольку|поэтому|в|во|к|ко|с|со|у|о|об|обо|от|до|за|на|над|под|по|при|из|без|для|про|через|между|перед|после|около|вокруг|вдоль|вместо|внутри|вне|среди|ради|вслед|согласно|благодаря|вопреки|несмотря|не|ни)[ \t]+(?=[\p{L}\p{N}«„“"(])/giu;
    const target = '[role="status"],.contact_error,.geo_label,.geo_clear_city,.filter_tags,.direction_topics,.site-select__value,.site-select__list,.trust_info,.visual_dialog';
    const process = root => {
        if (!root || root.nodeType !== Node.ELEMENT_NODE) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            if (node.parentElement.closest('select,textarea,script,style,svg')) continue;
            const next = node.nodeValue.replace(re, m => m.trimEnd() + '\u00a0');
            if (next !== node.nodeValue) node.nodeValue = next;
        }
    };
    document.querySelectorAll(target).forEach(process);
    new MutationObserver(records => {
        const roots = new Set();
        for (const record of records) {
            const parent = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
            const root = parent?.closest(target);
            if (root) roots.add(root);
            for (const child of record.addedNodes) {
                if (child.nodeType !== Node.ELEMENT_NODE) continue;
                if (child.matches(target)) roots.add(child);
                child.querySelectorAll(target).forEach(el => roots.add(el));
            }
        }
        roots.forEach(process);
    }).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
