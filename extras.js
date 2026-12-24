const LESSONS = [
  ['l1','1. Polegares alternados','1 2 1 2 1 2 1 2'],
  ['l2','2. Três notas','1 2 3 2 1 2 3 3 2 1'],
  ['l3','3. Subir e descer','1 2 3 4 5 5 4 3 2 1'],
  ['l4','4. Saltos','1 3 5 3 1 3 5 5 3 1'],
  ['l5','5. Primeira melodia','3 3 4 5 5 4 3 2 1 1 2 3 3 2 2']
].map(([id,title,n]) => ({ id, title, artist: 'Lição', difficulty: 'Fácil', bpm: 80, notes: n }));
const done = () => { try { return JSON.parse(localStorage.getItem('tinyflow_lessons') || '[]'); } catch { return []; } };

function sheet(html) {
  closeSheet();
  document.body.insertAdjacentHTML('beforeend', `<div id="sheet" class="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4"><div class="app-card rounded-2xl p-4 w-full max-w-sm flex flex-col gap-2 text-sm text-slate-200 max-h-full overflow-y-auto">${html}<button onclick="closeSheet()" class="py-2 rounded-xl bg-slate-800 font-bold">Fechar</button></div></div>`);
}
function closeSheet() { document.getElementById('sheet')?.remove(); }
function showIntro() {
  sheet(`<h2 class="text-lg font-black">Primeiros passos</h2>
  <p>Segure a kalimba com as duas mãos, teclas voltadas para você, apoiando os dedos atrás.</p>
  <p>Toque a ponta das teclas com a unha ou a polpa dos polegares, deslizando para baixo.</p>
  <p>Cada polegar cuida do seu lado. Na sua kalimba de 21 teclas, a tecla do meio mais longa é o <b>Fá grave (F•4)</b>, seguida por G•5, A•6 e B•7 antes do Dó central (C1).</p>
  <p>As etiquetas no app seguem exatamente a gravação das suas lâminas (letra + número e pontinhos de oitava).</p>`);
}
function showLessons() {
  const d = done();
  sheet('<h2 class="text-lg font-black">Lições</h2>' + LESSONS.map(l => `<button onclick="startLesson('${l.id}')" class="py-3 px-3 rounded-xl bg-slate-800 text-left font-bold">${d.includes(l.id) ? '✓ ' : ''}${l.title}</button>`).join(''));
}
function startLesson(id) { closeSheet(); document.getElementById('homeScreen').classList.add('hidden'); openSong(id); setGuideMode('step'); }
function lessonDone() {
  if (!LESSONS.some(l => l.id === currentSong.id)) return;
  localStorage.setItem('tinyflow_lessons', JSON.stringify([...new Set([...done(), currentSong.id])]));
}

// Trechos de 8 notas
let section = -1;
const fullChart = buildChart;
buildChart = function (bpm, input) {
  const c = fullChart(bpm, input);
  if (section < 0 || !c.steps.length) return c;
  const part = c.steps.slice(section * 8, section * 8 + 8);
  const shift = part[0].time - 0.6, end = part[part.length - 1].time;
  const move = a => a.map(x => ({ ...x, time: x.time - shift }));
  return { ...c, steps: move(part), notes: move(c.notes.filter(n => n.time >= part[0].time && n.time <= end)), totalDuration: end - shift + 1.4 };
};
function fillSections() {
  section = -1;
  const total = Math.ceil(fullChart(currentSong.bpm, currentSong.seq || currentSong.notes).steps.length / 8);
  document.getElementById('sectionSelect').innerHTML = '<option value="-1">Música toda</option>' + Array.from({ length: total }, (_, i) => `<option value="${i}">Trecho ${i + 1}</option>`).join('');
}
function setSection(v) { section = +v; clearLoop(); restartSong(); }

// Treino pelo microfone
let mic = null;
function stopMic() {
  if (mic) { cancelAnimationFrame(mic.raf); mic.stream?.getTracks().forEach(t => t.stop()); mic.src?.disconnect(); mic = null; }
  document.getElementById('btnMic').textContent = 'Microfone';
}
async function toggleMic() {
  if (mic) return stopMic();
  const me = mic = {};
  try {
    initAudio();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (mic !== me) return stream.getTracks().forEach(t => t.stop());
    setGuideMode('step');
    me.stream = stream; me.src = audioCtx.createMediaStreamSource(stream);
    const an = audioCtx.createAnalyser(); an.fftSize = 2048; me.src.connect(an);
    const buf = new Float32Array(2048);
    let prev = 0, armed = false, hits = 0;
    document.getElementById('btnMic').textContent = 'Parar microfone';
    const listen = () => {
      if (mic !== me) return;
      an.getFloatTimeDomainData(buf);
      const rms = Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length);
      if (rms > 0.02 && rms > prev * 1.5) { armed = true; hits = 0; } // novo ataque
      prev = rms;
      if (armed) {
        const f = autoCorrelate(buf, audioCtx.sampleRate);
        const need = chartSteps[currentStepIdx]?.indices || [];
        hits = f > 0 && need.some(i => Math.abs(1200 * Math.log2(f / TINES[i].freq)) < 40) ? hits + 1 : 0;
        if (hits >= 3) { armed = false; [...need].forEach(practiceTap); }
      }
      me.raf = requestAnimationFrame(listen);
    };
    listen();
  } catch (e) { stopMic(); document.getElementById('stepHintBanner').textContent = 'Não consegui usar o microfone'; }
}

// Músicas importadas
let editingId = null;
function editSong(e, id) {
  e.stopPropagation();
  const s = customSongs.find(x => x.id === id);
  openTabModal(); editingId = id;
  for (const [el, k] of [['impTitle','title'],['impArtist','artist'],['impOrigin','origin'],['impDiff','difficulty'],['impBpm','bpm'],['impTab','notes']]) document.getElementById(el).value = s[k];
}
function deleteSong(e, id) {
  e.stopPropagation();
  if (!confirm('Apagar esta música?')) return;
  customSongs = customSongs.filter(x => x.id !== id);
  localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(customSongs));
  allSongs = [...DEFAULT_SONGS, ...customSongs];
  renderSongLibrary(); updateHomeBadge();
}

window.addEventListener('load', () => {
  document.getElementById('homeScreen').insertAdjacentHTML('afterbegin', '<div class="flex gap-4 shrink-0" style="margin-bottom:20px"><button onclick="showLessons()" class="app-card rounded-xl px-4 py-2 text-xs font-bold text-white">Lições</button><button onclick="showIntro()" class="app-card rounded-xl px-4 py-2 text-xs font-bold text-white">Como tocar</button></div>');
  document.getElementById('nextNoteBar').insertAdjacentHTML('beforeend', '<select id="sectionSelect" aria-label="Trecho" onchange="setSection(this.value)" class="bg-slate-800 text-white text-xs rounded-lg p-1"></select><button id="btnMic" onclick="toggleMic()" class="bg-slate-800 text-white text-xs rounded-lg px-2 py-1">Microfone</button>');
  if (!localStorage.getItem('tinyflow_intro')) { showIntro(); localStorage.setItem('tinyflow_intro', '1'); }
});

// Modo deitado
async function rotateScreen() {
  const to = innerWidth > innerHeight ? 'portrait' : 'landscape';
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    await screen.orientation.lock(to);
  } catch (e) { alert('Este aparelho não deixa o app girar sozinho. Ative a rotação automática e vire o celular.'); }
}
window.addEventListener('load', () => {
  const btn = '<button onclick="rotateScreen()" class="app-card rounded-xl px-3 py-2 text-xs font-bold text-white shrink-0">Girar</button>';
  document.querySelector('#homeScreen > div').insertAdjacentHTML('beforeend', btn);
  document.querySelector('[onclick^="toggleDrawer"]').insertAdjacentHTML('beforebegin', btn);
  let wide = innerWidth > innerHeight;
  window.addEventListener('resize', () => {
    if ((innerWidth > innerHeight) !== wide) { wide = !wide; loadKalimbaScale(); }
  });
});
