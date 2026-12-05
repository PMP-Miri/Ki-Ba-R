/* Paparan dan interaksi. Berjalan tanpa rangkaian, akaun atau pelayan. */
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const screen = $('screen');
  const shell = screen.parentElement;
  const homeView = screen.firstElementChild;
  const header = $('game-header'), footer = $('game-footer'), viewport = $('fit-viewport');
  const help = $('help');
  const menuDialog = $('menu-dialog');
  const estimateDialog = $('estimate-dialog');
  const paths = {
    calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m3 0h1m3 0h.01M8 15h1m3 0h1m3 0h.01M8 18h1m3 0h1m3 0h.01"/>',
    flame:'<path d="M12 22c4 0 7-3 7-7 0-3.5-2-6-4-7 0 3-1.5 4-2 4 1-5-2-8-4-10 1 5-4 8-4 13 0 4 3 7 7 7Z"/><path d="M12 22c-1.8 0-3-1.3-3-3 0-1.4 1-3 3-4 0 2 3 2.2 3 4 0 1.7-1.2 3-3 3Z"/>',
    note:'<path d="M7 5h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 11h6m-6 4h6"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', back:'<path d="M20 12H5m6 6-6-6 6-6"/>',
    check:'<path d="m5 12 4 4L19 6"/>', clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    sound:'<path d="M4 9h4l4-4v14l-4-4H4zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
    mute:'<path d="M4 9h4l4-4v14l-4-4H4zm12 1 4 4m0-4-4 4"/>',
    screen:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    full:'<path d="M9 4H4v5m11-5h5v5m-5 11h5v-5m-11 5H4v-5"/>',
    shrink:'<path d="M4 9h5V4m11 5h-5V4m5 11h-5v5M4 15h5v5"/>',
    star:'<path d="M12 2c.8 6 3.8 9 10 10-6.2 1-9 4-10 10-.8-6-3.8-9-10-10 6.2-1 9.2-4 10-10Z"/>',
    box:'<path d="M4 7h16v13H4zM3 4h18v4H3zM10 12h4"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'
  };
  const icon = (name, cls='') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  const action = (id, label, symbol='arrow') => `<button id="${id}" type="button" class="btn btn-primary"><span>${label}</span>${icon(symbol)}</button>`;
  const get = key => { try { return localStorage.getItem('misi-kalori-'+key)==='1'; } catch { return false; } };
  const save = (key,value) => { try { localStorage.setItem('misi-kalori-'+key, value?'1':'0'); } catch {} };
  let sound = get('bunyi'), kiosk = get('kiosk'), state = null, previous = -1;
  let idleTimer = 0, endTimer = 0, remaining = 30, audio;
  const IDLE_MS = 90000;
  const line = () => '<span class="meter-dot" aria-hidden="true"></span>';
  let dishQueue = [], lastDish = -1;
  const photo = ({art,tile,variant}) => `<span class="dish-photo dish-photo--${variant||art}" aria-hidden="true" style="--px:${tile%3*50}%;--py:${Math.floor(tile/3)*50}%"></span>`;
  const duration = (min, short=false) => {
    const h=Math.floor(min/60), m=min%60;
    return h ? `${h} ${short?'j':'jam'}${m?` ${m} ${short?'min':'minit'}`:''}` : `${m} ${short?'min':'minit'}`;
  };
  const sourceLink = source => `<a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.name}</a>`;
  const catalogButton = () => `<button class="btn btn-quiet" type="button" data-catalog>${icon('box')} Galeri sajian</button>`;
  function openDialog(dialog) {
    if (typeof dialog.showModal==='function') dialog.showModal();
    else dialog.setAttribute('open','');
  }

  function controls() {
    $('sound').innerHTML = `${icon(sound?'sound':'mute')}<span>Bunyi</span>`;
    $('sound').setAttribute('aria-pressed',sound);
    $('sound').title = sound?'Matikan bunyi':'Hidupkan bunyi';
    $('kiosk').innerHTML = `${icon('screen')}<span>Kiosk</span>`;
    $('kiosk').setAttribute('aria-pressed',kiosk);
    $('kiosk').title = kiosk?'Matikan mod kiosk':'Hidupkan mod kiosk';
    const full = !!document.fullscreenElement;
    $('fullscreen').hidden = !document.fullscreenEnabled;
    $('fullscreen').innerHTML = icon(full?'shrink':'full');
    $('fullscreen').setAttribute('aria-pressed',full);
    $('fullscreen').setAttribute('aria-label',full?'Keluar skrin penuh':'Skrin penuh');
    $('fullscreen').title = full?'Keluar skrin penuh':'Skrin penuh';
  }

  function playTone(type='tap') {
    if (!sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio ||= new Audio();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
      const notes = { tap:[523], good:[523,659,784], end:[523,659,784,1046], retry:[294,247] }[type];
      for (const [i,pitch] of notes.entries()) {
        const t=audio.currentTime+i*.085, osc=audio.createOscillator(), vol=audio.createGain();
        osc.type='sine'; osc.frequency.value=pitch;
        vol.gain.setValueAtTime(.001,t); vol.gain.linearRampToValueAtTime(.055,t+.018);
        vol.gain.exponentialRampToValueAtTime(.001,t+.21);
        osc.connect(vol).connect(audio.destination); osc.start(t); osc.stop(t+.22);
      }
    } catch {}
  }

  function say(text) { $('announcer').textContent = text; }
  function jump(id, keepPosition=false) { $(id)?.focus({preventScroll:keepPosition}); }
  function top() { window.scrollTo(0,0); jump('scene-title',true); }

  function tracker() {
    return `<ol class="tracker" aria-label="Kemajuan pasport">${Game.missions.map((m,i)=>{ const done=i<state.stamps, current=i===state.stage; return `<li class="${m.color}${done?' is-done':''}${current?' is-current':''}"${current?' aria-current="step"':''}><span class="tracker-dot">${icon(done?'check':m.icon)}</span><span>${m.name}${done?'<span class="sr-only"> selesai</span>':''}</span><span class="tracker-index" aria-hidden="true">0${i+1}</span></li>`; }).join('')}</ol>`;
  }

  const productImage = id => `kira-${id}.jpg`;
  function labelCard(food) {
    return `<div class="label-plate">
      <div class="spec-head"><span>${icon('box')} PRODUK CONTOH</span><span>01 / KIRA</span></div>
      <div class="spec-body">
        <figure class="product-figure">
          <img src="${productImage(food.art)}" alt="${food.alt}" width="576" height="576" fetchpriority="high">
          <figcaption><span aria-hidden="true">✦</span> Gambar ilustrasi</figcaption>
        </figure>
        <div class="food-label"><div class="food-title"><span>${food.kind}</span><h2>${food.name}</h2><p>Label pemakanan rekaan</p></div>
        <dl><div><dt>Saiz setiap hidangan</dt><dd>${food.serving} ${food.unit}</dd></div><div><dt>Hidangan dalam satu pek</dt><dd>${food.count}</dd></div><div class="label-energy"><dt>Tenaga setiap hidangan</dt><dd>${food.each} <small>kcal</small></dd></div></dl></div>
      </div>
    </div>`;
  }

  function avatar(type) {
    const poses = {
      bike:'<g class="bike"><circle cx="26" cy="59" r="12"/><circle cx="70" cy="59" r="12"/><path d="m26 59 12-17 14 17H26m12-17h23l-9 17m17 0-9-25h8m-32 7h9"/><path d="m52 34-9 9 9 7-4 7m4-23 4 8h8"/><circle cx="53" cy="25" r="4" fill="currentColor"/></g>',
      walk:'<g class="walker"><circle cx="49" cy="19" r="6" fill="currentColor" stroke="none"/><path d="M46 30 42 46" stroke-width="6"/><path class="limb leg-one" d="m42 46 11 11-1 13"/><path class="limb leg-two" d="m42 46-8 11-8 8"/><path class="limb arm-one" d="m46 30 9 8 9-3"/><path class="limb arm-two" d="m46 30-11 8-5 10"/></g>',
      dance:'<g class="dancer"><circle cx="48" cy="21" r="6" fill="currentColor" stroke="none"/><path d="M48 32 45 48" stroke-width="6"/><path d="m46 34-12-2-8-11m21 13 13-6 9-12M45 48 32 62l-9 5m22-19 13 9-4 13"/></g><path d="m75 29 5-3m-58 12-6-3m54 2h6" opacity=".5" stroke-width="2"/>'
    };
    return `<svg class="avatar" viewBox="0 0 96 82" fill="none" aria-hidden="true"><circle cx="48" cy="41" r="32" fill="currentColor" opacity=".09"/><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">${poses[type]}</g></svg>`;
  }

  function dishCard(dish, heading='h2') {
    return `<div class="dish-card">${photo(dish)}<div class="dish-copy"><span class="dish-category">${dish.kind}</span><${heading} class="dish-name">${dish.name}</${heading}><p>${dish.serving}</p></div><div class="dish-target"><span>ANGGARAN SAJIAN</span><strong>≈ ${dish.kcal} <small>kcal</small></strong></div></div>`;
  }

  function menuMarkup() {
    const featured = Game.menu.filter(dish=>dish.art==='tempatan');
    const originals = Game.menu.filter(dish=>dish.art==='asal');
    const shelf = (id, title, items) => `<section class="menu-shelf" aria-labelledby="menu-${id}"><h3 class="menu-shelf-title" id="menu-${id}">${title} <span>${items.length}</span></h3><div class="menu-list">${items.map(dish=>dishCard(dish,'h4')).join('')}</div></section>`;
    return shelf('new','Sajian baharu',featured)+shelf('original','Sajian asal',originals);
  }

  function dishReference(dish) {
    if (dish.ref) {
      const source = Game.sources[dish.ref];
      const url = source.url + (dish.pdfPage ? `#page=${dish.pdfPage}` : '');
      return `Nilai ini merujuk kepada sajian contoh dalam ${sourceLink({...source,url})}. Resipi dan saiz hidangan boleh berbeza.`;
    }
    return `Nilai sajian ini ialah anggaran permainan, bukan ukuran rasmi bagi setiap resipi. Rujukan umum komposisi makanan: ${sourceLink(Game.sources.foods)}.`;
  }

  function activity() {
    const { dish, cards, best, solved, wrong } = state;
    const scale = Math.max(dish.kcal,...cards.map(a=>a.kcal))*1.055;
    return `<div class="tracks" role="group" aria-label="Pilih aktiviti dengan anggaran kalori yang paling hampir">${cards.map((a,i)=>`<button type="button" class="track choice${solved&&a.id===best.id?' choice-good':''}${wrong===a.id?' choice-wrong':''}" data-answer="${a.id}" ${solved?'disabled':''} aria-label="${a.name}, ${duration(a.minutes)}, anggaran ${a.kcal} kilokalori${solved&&a.id===best.id?', jawapan paling hampir':''}"><span class="track-tag">0${i+1}${solved&&a.id===best.id?icon('check'):''}</span><span class="track-motion">${avatar(a.art)}</span><strong class="track-name">${a.name}</strong><span class="track-time">${duration(a.minutes,true)}</span><span class="track-energy">≈ ${a.kcal} <small>kcal</small></span>${solved?`<span class="track-rail" aria-hidden="true"><i style="--w:${a.kcal/scale*100}%"></i><b style="--target:${dish.kcal/scale*100}%"></b></span>`:''}</button>`).join('')}</div>`;
  }

  function openEstimate() {
    $('estimate-copy').innerHTML = `<p>${dishReference(state.dish)} Gambar ialah ilustrasi, bukan ukuran sajian.</p><p>Anggaran jumlah tenaga ketika aktiviti (termasuk tenaga rehat) ≈ MET × ${Game.weight} kg × tempoh dalam jam, dibundarkan kepada kcal terdekat. Rujukan MET: ${sourceLink(Game.sources.activity)}. ${Game.activities.map(a=>`${a.name.toLowerCase()} (${a.pace}, ${a.met} MET)`).join('; ')}. Penggunaan tenaga sebenar berbeza mengikut individu dan intensiti.</p>`;
    openDialog(estimateDialog);
  }

  function record() {
    const { food, solved, parts } = state;
    return `<div class="log-card"><div class="log-label">${icon('note')} <div><span>LOG MAKANAN WATAK</span><strong>${food.name} <small>· Satu pek</small></strong></div></div>
      ${['Kuantiti','Jumlah kalori'].map((title,i)=>`<fieldset><legend><span>0${i+1}</span> ${title}</legend><div class="chips">${state.record[i].map(value=>`<button type="button" class="chip" data-slot="${i}" data-value="${value}" aria-pressed="${parts[i]===value}" ${solved?'disabled':''}>${value} <small>${i===0?'hidangan':'kcal'}</small></button>`).join('')}</div></fieldset>`).join('')}</div>`;
  }

  function answers() {
    return `<div class="answers" role="group" aria-label="Pilih jawapan">${state.options[0].map((value,i)=>`<button type="button" class="answer choice ${state.solved&&value===Game.total(state.food)?'choice-good':''}${state.wrong===value?' choice-wrong':''}" data-answer="${value}" ${state.solved?'disabled':''}><span class="key" aria-hidden="true">${i+1}</span><span>${value} <small>kcal</small></span>${icon(state.solved&&value===Game.total(state.food)?'check':'arrow','answer-end')}</button>`).join('')}</div>`;
  }

  function feedback() {
    if (!state.solved) return `<p class="feedback${state.feedback?' has-error':''}" id="feedback" ${state.feedback?'':'hidden'}>${state.feedback}</p>`;
    const f = state.food;
    const { best, dish } = state;
    const gap = Math.abs(best.kcal-dish.kcal);
    const details = [`${f.each} kcal × ${f.count} hidangan = ${Game.total(f)} kcal untuk satu pek.`, `${best.name}, ${duration(best.minutes)} ≈ ${best.kcal} kcal (${gap?`beza ${gap} kcal`:'padanan tepat'}). Garis putih menanda kalori sajian.`, `${f.name} · ${f.count} hidangan · ${Game.total(f)} kcal. Catat makanan, kuantiti dan tenaga.`];
    return `<div class="feedback success" id="feedback"><div class="mini-stamp" aria-hidden="true">${icon('check')}</div><div><h2 id="result-title" tabindex="-1">Cop ${Game.missions[state.stage].name} diterima!</h2><p>${details[state.stage]}</p></div></div>`;
  }

  function missionMarkup(enter) {
    const { stage, food, solved, parts } = state;
    const m = Game.missions[stage];
    const titles = ['Berapa kalori dalam satu pek?', 'Aktiviti mana paling hampir?', 'Apa yang patut masuk dalam log?'];
    const instructions = [`Guna label untuk kira jumlah tenaga bagi <strong>satu pek penuh</strong>.`, `Pilih aktiviti dengan <strong>anggaran kalori paling hampir</strong> dengan sajian ini.`, `Guna maklumat Misi Kira untuk rekod <strong>satu pek penuh</strong>.`];
    const intro = `<span class="eyebrow">${line()} MISI 0${stage+1} / 03 <span class="intro-sep">·</span> ${m.name.toUpperCase()}</span><h1 id="scene-title" tabindex="-1">${titles[stage]}</h1><p class="question-copy">${instructions[stage]}</p>`;
    const nextLabel = stage===0?'Ke misi Bakar':stage===1?'Ke misi Rekod':'Lihat pasport';
    const estimateAction = stage===1?`<button id="estimate-open" type="button" class="btn btn-quiet estimate-btn" aria-haspopup="dialog" aria-controls="estimate-dialog">${icon('info')}<span>Anggaran &amp; sumber</span></button>`:'';
    const advance = solved?`<div class="after-action">${action('next',nextLabel)}${estimateAction}</div>`:stage===2?`<div class="after-action"><button id="check" type="button" class="btn btn-primary" ${parts.some(v=>v===null)?'disabled':''}>Semak rekod ${icon('check')}</button></div>`:'';
    const response = feedback()+advance;
    const bakarContext = stage===1?`<div class="bakar-context">${dishCard(state.dish)}<p class="pace-note">${icon('info')}<span>Avatar dewasa ${Game.weight} kg. Ini anggaran, bukan sasaran senaman.</span></p></div>`:'';
    return `<section class="game ${m.color}${enter?' entrance':''}" aria-labelledby="scene-title">
      <div class="game-nav"><button type="button" class="btn btn-quiet home-back" id="home">${icon('back')} Utama</button>${tracker()}<div class="counter" aria-label="${state.stamps} daripada 3 cop"><b>${state.stamps}</b><span>/ 3 COP</span></div></div>
      <div class="game-panel ${stage===0?'split':'compact'}">
        ${stage===0?`<div class="question count-question"><div class="kira-intro">${intro}</div><div class="spec-column">${labelCard(food)}</div><div class="kira-response">${answers()}${response}</div></div>`:`<div class="question mission-grid ${stage===1?'bakar-grid':'rekod-grid'}"><div class="mission-intro">${intro}</div>${bakarContext}<div class="mission-play">${stage===1?activity():record()}${response}</div></div>`}
      </div>
    </section>`;
  }

  function finishMarkup() {
    const bits = Array.from({length:28},(_,i)=>`<i style="--x:${i*73%100}%;--dx:${(i*37%230)-115}px;--r:${i*91%360}deg;--delay:${(i%8)*.055}s;--h:${i%3}"></i>`).join('');
    return `<section class="finish entrance" aria-labelledby="scene-title"><div class="confetti" aria-hidden="true">${bits}</div><div class="finish-content">
      <div class="finish-star" aria-hidden="true">${icon('star')}</div>
      <span class="eyebrow">${line()} TIGA MISI SELESAI</span>
      <h1 id="scene-title" tabindex="-1">Pasport <em>lengkap!</em></h1>
      <p>Anda sudah mengumpul 3 daripada 3 cop.</p>
      <div class="passport" aria-label="Tiga cop digital"><div class="passport-header"><span>PASPORT KALORI</span><span>03 / 03</span></div>
        <div class="stamps">${Game.missions.map((m,i)=>`<div class="seal ${m.color}" style="--i:${i}"><span class="seal-icon">${icon(m.icon)}</span><strong>${m.name}</strong><span class="seal-tick">${icon('check')}</span></div>`).join('')}</div>
        <div class="passport-tip">${icon('info')} <span><b>Bawa balik satu tip:</b> Semak saiz hidangan pada label sebelum kira jumlah kalori.</span></div>
      </div>
      <div class="finish-actions">${action('start','Main semula')}${catalogButton()}<button class="btn btn-quiet" id="home" type="button">Ke skrin utama</button></div>
      <p class="kiosk-time" id="kiosk-time" ${kiosk?'':'hidden'}>Kembali ke skrin utama dalam <b id="countdown">${remaining}</b> saat.</p>
    </div></section>`;
  }

  // Choose the roomiest layout that fits. Measure layout boxes, not the
  // animated transforms. Do not clip content when space is genuinely limited.
  function fitScene() {
    const scene = screen.firstElementChild;
    if (!scene) return;
    const height = viewport.clientHeight || document.documentElement.clientHeight;
    if (!height) return;
    for (const density of ['regular', 'compact', 'tight']) {
      shell.dataset.density = density;
      const style = getComputedStyle(scene);
      const gap = (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
      if (header.offsetHeight + footer.offsetHeight + scene.offsetHeight + gap <= height - 2) break;
    }
  }

  function render(enter = false) {
    shell.classList.toggle('is-home', !state);
    shell.classList.toggle('is-mission', !!state && state.stage<3);
    shell.classList.toggle('is-finish', state?.stage===3);
    if (!state) {
      if (screen.firstElementChild !== homeView) screen.replaceChildren(homeView);
    } else {
      screen.innerHTML = state.stage===3 ? finishMarkup() : missionMarkup(enter);
    }
    fitScene();
  }

  function clearTimers() { clearTimeout(idleTimer); clearInterval(endTimer); idleTimer=0; endTimer=0; }
  function resetIdle() {
    clearTimeout(idleTimer);
    if (kiosk && (state?.stage<3 || (!state && menuDialog.open))) idleTimer=setTimeout(resetHome,IDLE_MS);
  }
  function finishTimer() {
    clearInterval(endTimer);
    remaining=30;
    if (state?.stage!==3) return;
    $('kiosk-time').hidden=!kiosk;
    fitScene();
    if (!kiosk) return;
    $('countdown').textContent=remaining;
    endTimer=setInterval(()=>{ remaining--; if (remaining<=0) resetHome(); else $('countdown').textContent=remaining; },1000);
  }
  function resetHome() {
    clearTimers();
    for (const dialog of [help,menuDialog,estimateDialog]) if (dialog.open) dialog.close();
    state=null; say(''); render(true); top();
  }
  function start() {
    clearTimers();
    if (!dishQueue.length) dishQueue=Game.menuOrder(lastDish);
    lastDish=dishQueue.shift();
    state=Game.start(previous,Math.random,lastDish);
    previous=state.index;
    playTone(); say(''); render(true); top(); resetIdle();
  }

  function respond(value, successFocus) {
    if (value===null) return;
    playTone(value?'good':'retry'); render();
    if (value) { say(''); jump('result-title',true); }
    else { say(state.feedback); successFocus?.(); $('feedback')?.scrollIntoView({block:'nearest'}); }
  }
  function pick(value) { respond(Game.answer(state,value),()=>screen.querySelector(`[data-answer="${value}"]`)?.focus({preventScroll:true})); }

  screen.addEventListener('click', e => {
    const btn=e.target.closest('button'); if (!btn || btn.disabled) return;
    if (btn.id==='start') { start(); return; }
    if (btn.id==='home') { resetHome(); return; }
    if (btn.id==='guide') { openDialog(help); return; }
    if (btn.hasAttribute('data-catalog')) { openDialog(menuDialog); resetIdle(); return; }
    if (!state) return;
    if (btn.hasAttribute('data-answer')) { pick(Number(btn.dataset.answer)); return; }
    if (btn.hasAttribute('data-slot')) {
      const slot=Number(btn.dataset.slot), value=Number(btn.dataset.value);
      if (Game.choose(state,slot,value)) {
        playTone();
        for (const chip of screen.querySelectorAll(`[data-slot="${slot}"]`)) chip.setAttribute('aria-pressed',chip===btn);
        $('check').disabled=state.parts.some(v=>v===null);
        $('feedback').hidden=true; $('feedback').textContent=''; say(''); fitScene();
      }
      return;
    }
    if (btn.id==='check') { respond(Game.check(state),()=>jump('check',true)); return; }
    if (btn.id==='estimate-open' && state.stage===1 && state.solved) { openEstimate(); return; }
    if (btn.id==='next' && Game.next(state)) {
      const end=state.stage===3; remaining=30; say(''); render(true); top();
      if (end) { playTone('end'); clearTimers(); finishTimer(); } else { playTone(); resetIdle(); }
    }
  });
  $('brand').addEventListener('click',resetHome);
  $('sound').addEventListener('click',()=>{ sound=!sound; save('bunyi',sound); controls(); playTone(); say(sound?'Bunyi dihidupkan.':'Bunyi dimatikan.'); });
  $('kiosk').addEventListener('click',()=>{ kiosk=!kiosk; save('kiosk',kiosk); controls(); resetIdle(); finishTimer(); say(kiosk?'Mod kiosk dihidupkan.':'Mod kiosk dimatikan.'); });
  $('fullscreen').addEventListener('click',async()=>{
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
    catch { say('Skrin penuh tidak tersedia dalam pelayar ini.'); }
  });
  $('menu-list').innerHTML=menuMarkup();
  menuDialog.addEventListener('close',resetIdle);
  document.addEventListener('fullscreenchange',controls);
  document.addEventListener('pointerdown',resetIdle,{passive:true});
  document.addEventListener('keydown',e=>{
    resetIdle();
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || help.open || menuDialog.open || estimateDialog.open || !state || state.stage>1 || state.solved || !/^[123]$/.test(e.key)) return;
    const value=state.options[state.stage][Number(e.key)-1];
    if (value!==undefined) { e.preventDefault(); pick(value); }
  });
  window.addEventListener('resize', fitScene, {passive:true});
  controls(); render(true);
  document.documentElement.dataset.gameReady='true';
})();
