(() => {
  const seed = window.NOVA_SEED || [];
  const safeRead = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const savedContent = safeRead('nova_custom_content', []);
  const hiddenSeedIds = new Set(safeRead('nova_hidden_seed_ids', []));
  const seedOverrides = safeRead('nova_seed_overrides', {});
  const byId = new Map(seed.map(item => [item.id, item]));
  let content = [...seed.filter(item=>!hiddenSeedIds.has(item.id)).map(item=>({...item,...(seedOverrides[item.id]||{})})), ...(Array.isArray(savedContent) ? savedContent : [])];
  let currentAccount = safeRead('nova_current_account', null);
  // El panel del propietario solo se monta en una ventana abierta con el atajo privado.
  let ownerSession = window.location.hash === '#propietario';
  let activePage = 'inicio';
  let activeFilter = 'Todos';
  let activeGenre = 'Todos';
  let activeSort = 'popular';
  let selectedItem = null;
  let toastTimer;
  const watchlist = new Set(safeRead('nova_watchlist', []));
  const ratings = safeRead('nova_ratings', {});
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const posterStyle = item => `--poster:url('${String(item.poster || '').replaceAll("'", '%27')}')`;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const average = item => {
    const userVote = ratings[item.id];
    if (!userVote) return item.rating;
    return Math.round(((item.rating * item.votes) + userVote) / (item.votes + 1) * 10) / 10;
  };
  let heroItems = [];
  let heroIndex = 0;
  const renderHero = () => {
    // El banner prioriza las series y las ordena por la misma puntuación usada en el ranking.
    heroItems = [...content].filter(item => item.type === 'Serie')
      .sort((a,b) => average(b) - average(a) || b.votes - a.votes)
      .slice(0,3);
    if (!heroItems.length) heroItems = [...content].sort((a,b) => average(b) - average(a)).slice(0,3);
    if (!heroItems.length) return;
    heroIndex = Math.min(heroIndex, heroItems.length - 1);
    const item = heroItems[heroIndex];
    const words = String(item.title || 'Contenido destacado').split(' ');
    const title = words.length > 1
      ? `${safe(words.slice(0,-1).join(' '))}<br><em>${safe(words[words.length-1])}</em>`
      : `<em>${safe(words[0])}</em>`;
    $('#hero-title').innerHTML = title;
    $('#hero-copy').textContent = item.description || 'Descubre esta historia destacada del catálogo NOVA.';
    $('#hero-image').style.backgroundImage = `url('${String(item.poster || '').replaceAll("'", '%27')}')`;
    const seasons = (item.seasons || []).length;
    $('#hero-meta').innerHTML = `<span class="rating-pill">★ ${average(item).toFixed(1)}</span><span>${safe(item.year)}</span><span class="meta-divider"></span><span>${safe(item.genre || item.type)}</span>${seasons ? `<span class="meta-divider"></span><span>${seasons} ${seasons===1?'temporada':'temporadas'}</span>` : ''}<span class="age-pill">16+</span>`;
    $('#hero-current').textContent = String(heroIndex+1).padStart(2,'0');
    $('#hero-total').textContent = String(heroItems.length).padStart(2,'0');
    $('#hero-rank-label').textContent = `N.º ${heroIndex+1} DEL RANKING`;
    $('#hero').dataset.itemId = item.id;
  };
  const moveHero = direction => {
    if (!heroItems.length) return;
    heroIndex = (heroIndex + direction + heroItems.length) % heroItems.length;
    renderHero();
  };
  const persistCustomContent = () => {
    // Persistimos metadatos locales y modificaciones del catálogo inicial; los blobs de video viven solo en la sesión.
    const serializable = content.filter(item => item.local).map(item => {
      const copy = JSON.parse(JSON.stringify(item)); delete copy.videoUrl;
      (copy.seasons || []).forEach(season => (season.episodes || []).forEach(episode => delete episode.videoUrl)); return copy;
    });
    const overrides={};
    content.filter(item=>!item.local && seed.some(base=>base.id===item.id)).forEach(item=>{
      const copy=JSON.parse(JSON.stringify(item));delete copy.videoUrl;(copy.seasons||[]).forEach(season=>(season.episodes||[]).forEach(ep=>delete ep.videoUrl));overrides[item.id]=copy;
    });
    if (!safeWrite('nova_custom_content', JSON.stringify(serializable)) || !safeWrite('nova_seed_overrides',JSON.stringify(overrides))) showToast('No se pudo guardar en este navegador. Ejecuta NOVA mediante su iniciador local.');
  };
  const showToast = message => {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };
  const updateCounters = () => {
    $('#watchlist-count').textContent = watchlist.size;
    $('#admin-total').textContent = content.length;
    $('#admin-movies').textContent = content.filter(x=>x.type==='Película').length;
    $('#admin-series').textContent = content.filter(x=>x.type==='Serie').length;
    $('#admin-videos').textContent = content.filter(x=>x.type==='Video').length;
    $('#catalog-count').textContent = content.length;
    renderSeriesChoices();
    renderAdminContent();
    $('#public-count').textContent=content.length;
  };
  const card = (item, index=0) => `
    <article class="poster-card" data-open="${safe(item.id)}" tabindex="0" role="button" aria-label="Ver detalles de ${safe(item.title)}">
      <div class="poster-art" style="${posterStyle(item)}">
        <span class="poster-type">${safe(item.type)}</span>
        <button class="poster-save ${watchlist.has(item.id)?'saved':''}" data-save="${safe(item.id)}" aria-label="${watchlist.has(item.id)?'Quitar de':'Agregar a'} mi lista" title="Mi lista">${watchlist.has(item.id)?'♥':'＋'}</button>
        <span class="poster-rating">★ ${average(item).toFixed(1)}</span>
      </div>
      <div class="poster-info"><strong>${safe(item.title)}</strong><span>${safe(item.genre)} · ${item.year}</span></div>
    </article>`;
  const renderRow = (selector, list) => { $(selector).innerHTML = list.map(card).join(''); };
  const sorted = list => [...list].sort((a,b) => activeSort==='rating' ? average(b)-average(a) : activeSort==='recent' ? b.year-a.year : activeSort==='az' ? a.title.localeCompare(b.title) : b.views-a.views);
  const renderCatalog = () => {
    let items = content.filter(item => (activeFilter==='Todos'||item.type===activeFilter) && (activeGenre==='Todos'||item.genre===activeGenre));
    const query = $('#global-search').value.trim().toLowerCase();
    if (query) items = items.filter(item => `${item.title} ${item.genre} ${item.description}`.toLowerCase().includes(query));
    items = sorted(items);
    $('#catalog-grid').innerHTML = items.map(card).join('');
    $('#catalog-empty').classList.toggle('hidden',items.length>0);
    $('#catalog-count').textContent = items.length;
  };
  const renderSeriesChoices = () => {
    const select=$('#episode-series-select'); if(!select)return;
    const series=content.filter(x=>x.type==='Serie');
    select.innerHTML=series.length?series.map(x=>`<option value=\"${safe(x.id)}\">${safe(x.title)}</option>`).join(''):'<option value=\"\">Primero crea una serie</option>';
  };
  const renderAll = () => {
    renderHero();
    const trends = [...content].sort((a,b)=>b.views-a.views).slice(0,4);
    $('#trending-grid').innerHTML = trends.map((item,i)=>`<article class="trend-card" style="${posterStyle(item)}" data-open="${safe(item.id)}" tabindex="0"><span class="trend-rank">0${i+1}</span><span class="trend-arrow">↗</span><div class="trend-info"><div><strong>${safe(item.title)}</strong><span>${safe(item.genre)} · ${item.year}</span></div><span class="trend-score">★ ${average(item).toFixed(1)}</span></div></article>`).join('');
    renderRow('#series-row', content.filter(x=>x.type==='Serie').slice(0,5));
    renderRow('#new-row', [...content].sort((a,b)=>b.year-a.year).slice(0,5));
    $('#rated-row').innerHTML = [...content].sort((a,b)=>average(b)-average(a)).slice(0,4).map(item=>`<article class="rated-card" data-open="${safe(item.id)}" style="cursor:pointer"><div class="rated-card-art" style="${posterStyle(item)}"></div><div class="rated-card-info"><strong>${safe(item.title)}</strong><span>${safe(item.genre)} · ${item.votes} votos</span><b>★ ${average(item).toFixed(1)} / 5</b></div></article>`).join('');
    $('#series-grid').innerHTML = content.filter(x=>x.type==='Serie').map(card).join('');
    $('#movies-grid').innerHTML = content.filter(x=>x.type==='Película').map(card).join('');
    $('#collection-grid').innerHTML = (window.NOVA_COLLECTIONS||[]).map(col=>`<article class="collection-card" style="${posterStyle(col)}" data-collection="${safe(col.id)}"><span class="collection-count">${col.items.length} títulos</span><span class="section-kicker">${safe(col.kicker)}</span><h3>${safe(col.title)}</h3><p>${safe(col.description)}</p></article>`).join('');
    renderCatalog(); renderWatchlist(); renderRanking(); renderPublicCatalog(); updateCounters();
  };
  const renderWatchlist = () => {
    const items = content.filter(item=>watchlist.has(item.id));
    $('#watchlist-grid').innerHTML = items.map(card).join('');
    $('#watchlist-empty').classList.toggle('hidden',items.length>0);
  };
  const renderRanking = () => {
    $('#ranking-list').innerHTML = [...content].sort((a,b)=>average(b)-average(a)).map((item,i)=>`<article class="ranking-item" data-open="${safe(item.id)}"><span class="ranking-position">${String(i+1).padStart(2,'0')}</span><div class="ranking-thumb" style="${posterStyle(item)}"></div><div class="ranking-title"><strong>${safe(item.title)}</strong><span>${safe(item.type)} · ${safe(item.genre)} · ${item.year}</span></div><span class="ranking-votes">${item.votes+(ratings[item.id]?1:0)} votos</span><span class="ranking-score">★ ${average(item).toFixed(1)}</span></article>`).join('');
  };
  const setPage = page => {
    if (page === 'admin' && !ownerSession) return;
    if (!$('#page-'+page)) page='inicio';
    activePage=page;
    $$('.page').forEach(el=>el.classList.toggle('active',el.id==='page-'+page));
    $$('.nav-link[data-page]').forEach(el=>el.classList.toggle('active',el.dataset.page===page));
    const labels={inicio:'Inicio',catalogo:'Explorar',series:'Series',peliculas:'Películas',colecciones:'Colecciones',internautas:'Internautas','mi-lista':'Mi lista',calificados:'Mejor calificados',admin:'Administración'};
    $('#current-section').textContent=labels[page]||'Inicio';
    $('#sidebar').classList.remove('open'); window.scrollTo({top:0,behavior:'smooth'});
    if(page==='catalogo') renderCatalog(); if(page==='mi-lista')renderWatchlist();
  };
  const openDetail = id => {
    const item=content.find(x=>x.id===id); if(!item)return;
    selectedItem=item;
    $('#detail-title').textContent=item.title;
    $('#detail-kicker').textContent=`${item.type.toUpperCase()} · NOVA SELECTION`;
    $('#detail-visual').style.setProperty('--poster',`url("${item.poster}")`);
    $('#detail-description').textContent=item.description;
    $('#detail-meta').innerHTML=`<span class="score">★ ${average(item).toFixed(1)}</span><span>${item.year}</span><span>${safe(item.genre)}</span><span>${safe(item.type)}</span>`;
    $('#detail-rating').textContent=average(item).toFixed(1);
    $('#detail-stars').textContent='★★★★★';
    $('#detail-votes').textContent=`Basado en ${item.votes+(ratings[item.id]?1:0)} opiniones`;
    $('#your-rating-label').textContent=ratings[item.id]?`Tu voto: ${ratings[item.id]} de 5 estrellas`:'Tu voto: aún no has calificado';
    $$('#interactive-stars button').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.star)<=Number(ratings[item.id]||0)));
    $('#detail-watchlist').innerHTML=watchlist.has(id)?'♥ En mi lista':'＋ Mi lista';
    const seasons=item.seasons||[];
    $('#season-area').classList.toggle('hidden',!seasons.length);
    if(seasons.length){$('#season-select').innerHTML=seasons.map(s=>`<option value="${s.number}">Temporada ${s.number}</option>`).join('');renderEpisodes(item,seasons[0].number);}
    $('#modal-backdrop').classList.remove('hidden'); $('#detail-modal').classList.remove('hidden'); document.body.style.overflow='hidden';
  };
  const renderEpisodes=(item,number)=>{
    const season=(item.seasons||[]).find(s=>s.number===Number(number)); if(!season)return;
    $('#episode-list').innerHTML=season.episodes.map((episode,i)=>`<article class="episode-item" data-episode="${i}"><div class="episode-thumb" style="${posterStyle(item)}">▶</div><div class="episode-copy"><strong>${i+1}. ${safe(episode.title)}</strong><span>${safe(season.title)} · Episodio ${i+1}</span></div><span class="episode-duration">${safe(episode.duration)}</span></article>`).join('');
  };
  const closeDetail=()=>{ $('#detail-modal').classList.add('hidden'); $('#modal-backdrop').classList.add('hidden'); document.body.style.overflow=''; };
  const playItem=(item,episodeLabel='',videoUrlOverride='')=>{
    closeDetail(); const video=$('#video-player'); const placeholder=$('#player-placeholder');
    $('#player-title').textContent=item.title+(episodeLabel?' — '+episodeLabel:'');
    $('#player-caption-title').textContent=(item.title+(episodeLabel?' · '+episodeLabel:'')).toUpperCase();
    const source=videoUrlOverride||item.videoUrl||'';
    if(source){video.src=source;video.classList.remove('hidden');placeholder.classList.add('hidden');$('#player-controls').classList.remove('hidden');video.load();video.play().then(()=>syncPlayerControls()).catch(()=>syncPlayerControls());}
    else{video.pause();video.removeAttribute('src');video.load();video.classList.add('hidden');placeholder.classList.remove('hidden');$('#player-controls').classList.add('hidden');}
    $('#player-modal').classList.remove('hidden');$('#modal-backdrop').classList.remove('hidden');document.body.style.overflow='hidden';
  };
  const closePlayer=()=>{const video=$('#video-player');video.pause();video.removeAttribute('src');video.load();$('#player-modal').classList.add('hidden');$('#modal-backdrop').classList.add('hidden');document.body.style.overflow='';};
  const formatPlayerTime=value=>{if(!Number.isFinite(value)||value<0)return '0:00';const seconds=Math.floor(value);return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;};
  const syncPlayerControls=()=>{const video=$('#video-player');const duration=video.duration||0;$('#player-current-time').textContent=formatPlayerTime(video.currentTime);$('#player-duration').textContent=formatPlayerTime(duration);$('#player-progress').value=duration?Math.round(video.currentTime/duration*1000):0;$('#player-play-toggle').textContent=video.paused?'▶':'Ⅱ';$('#player-play-toggle').setAttribute('aria-label',video.paused?'Reproducir':'Pausar');$('#player-mute-toggle').textContent=video.muted||video.volume===0?'🔇':'🔊';$('#player-mute-toggle').setAttribute('aria-label',video.muted||video.volume===0?'Activar sonido':'Silenciar');$('#player-volume').value=video.muted?0:video.volume;};
  const playerVideo=$('#video-player');
  ['loadedmetadata','timeupdate','play','pause','volumechange','durationchange','ended'].forEach(name=>playerVideo.addEventListener(name,syncPlayerControls));
  $('#player-play-toggle').addEventListener('click',()=>{if(playerVideo.paused)playerVideo.play().catch(()=>{});else playerVideo.pause();});
  $('#player-progress').addEventListener('input',event=>{if(Number.isFinite(playerVideo.duration)&&playerVideo.duration>0)playerVideo.currentTime=playerVideo.duration*(Number(event.target.value)/1000);});
  $('#player-volume').addEventListener('input',event=>{playerVideo.volume=Number(event.target.value);playerVideo.muted=playerVideo.volume===0;});
  $('#player-mute-toggle').addEventListener('click',()=>{playerVideo.muted=!playerVideo.muted;});
  $('#player-fullscreen').addEventListener('click',()=>{const screen=$('#player-screen');if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});}else{screen.requestFullscreen?.().catch(()=>{});}});
  playerVideo.addEventListener('dblclick',()=>{const screen=$('#player-screen');if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else screen.requestFullscreen?.().catch(()=>{});});
  $('#player-screen').addEventListener('keydown',event=>{if(event.target.matches('input,button'))return;if(event.key===' '){event.preventDefault();if(playerVideo.paused)playerVideo.play().catch(()=>{});else playerVideo.pause();}if(event.key.toLowerCase()==='f')$('#player-fullscreen').click();if(event.key.toLowerCase()==='m')$('#player-mute-toggle').click();});
  const toggleSave=id=>{
    if(!currentAccount){openAccount();showToast('Inicia sesión para guardar favoritos.');return;}
    if(watchlist.has(id)){watchlist.delete(id);showToast('Se quitó de tu lista.');}else{watchlist.add(id);showToast('Se agregó a tu lista.');}
    if(!safeWrite('nova_watchlist',JSON.stringify([...watchlist]))) showToast('No se pudo guardar tu lista en este navegador.');renderAll();
    if(selectedItem?.id===id)$('#detail-watchlist').innerHTML=watchlist.has(id)?'♥ En mi lista':'＋ Mi lista';
  };
  const rateItem=(id,value)=>{
    if(!currentAccount){openAccount();showToast('Crea una cuenta para calificar contenidos.');return;}
    ratings[id]=value;if(!safeWrite('nova_ratings',JSON.stringify(ratings))) showToast('No se pudo guardar la calificación en este navegador.');
    openDetail(id);renderAll();showToast(`Tu calificación de ${value} estrellas se guardó.`);
  };
  const handleSearch=()=>{setPage('catalogo');renderCatalog();};
  // Event delegation keeps dynamically rendered cards interactive.
  document.addEventListener('click',event=>{
    const pageBtn=event.target.closest('[data-page]'); if(pageBtn){if(pageBtn.dataset.page==='admin'&&!ownerSession)return;setPage(pageBtn.dataset.page);return;}
    if(event.target.closest('#account-open')||event.target.closest('#public-account-open')){openAccount();return;}
    if(event.target.closest('[data-close-account]')){$('#account-modal').classList.add('hidden');return;}
    const editBtn=event.target.closest('[data-edit-content]');if(editBtn){editContent(editBtn.dataset.editContent);return;}
    const deleteBtn=event.target.closest('[data-delete-content]');if(deleteBtn){deleteContent(deleteBtn.dataset.deleteContent);return;}
    const editEp=event.target.closest('[data-edit-episode]');if(editEp){editEpisode(editEp.dataset.editEpisode);return;}
    const deleteEp=event.target.closest('[data-delete-episode]');if(deleteEp){deleteEpisode(deleteEp.dataset.deleteEpisode);return;}
    const saveBtn=event.target.closest('[data-save]'); if(saveBtn){event.stopPropagation();toggleSave(saveBtn.dataset.save);return;}
    const openBtn=event.target.closest('[data-open]'); if(openBtn){openDetail(openBtn.dataset.open);return;}
    if(event.target.closest('[data-close-modal]')){closeDetail();return;}
    if(event.target.closest('[data-close-player]')){closePlayer();return;}
    const collectionBtn=event.target.closest('[data-collection]');if(collectionBtn){const col=window.NOVA_COLLECTIONS.find(c=>c.id===collectionBtn.dataset.collection);if(col){setPage('catalogo');activeFilter='Todos';$$('#type-filters .filter-pill').forEach(x=>x.classList.toggle('active',x.dataset.filter==='Todos'));$('#catalog-grid').innerHTML=content.filter(x=>col.items.includes(x.id)).map(card).join('');$('#catalog-empty').classList.add('hidden');showToast(`Colección: ${col.title}`);}return;}
    const star=event.target.closest('[data-star]');if(star&&selectedItem){rateItem(selectedItem.id,Number(star.dataset.star));return;}
    const episode=event.target.closest('[data-episode]');if(episode&&selectedItem){const season=(selectedItem.seasons||[]).find(s=>s.number===Number($('#season-select').value));const selectedEpisode=season?.episodes[Number(episode.dataset.episode)];playItem(selectedItem,selectedEpisode?.title||'Episodio',selectedEpisode?.videoUrl||'');return;}
    if(event.target.closest('#hero-prev')){moveHero(-1);return;}
    if(event.target.closest('#hero-next')){moveHero(1);return;}
    if(event.target.closest('#hero-play')){const item=content.find(x=>x.id===$('#hero').dataset.itemId);if(item)playItem(item);return;}
    if(event.target.closest('#hero-details')){const item=content.find(x=>x.id===$('#hero').dataset.itemId);if(item)openDetail(item.id);return;}
    if(event.target=== $('#modal-backdrop')){if(!$('#player-modal').classList.contains('hidden'))closePlayer();else closeDetail();}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){if(!$('#player-modal').classList.contains('hidden'))closePlayer();else closeDetail();}
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#global-search').focus();}
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('.poster-card,.trend-card')){event.preventDefault();openDetail(event.target.dataset.open);}
  });
  $('#detail-play').addEventListener('click',()=>selectedItem&&playItem(selectedItem));
  $('#detail-watchlist').addEventListener('click',()=>selectedItem&&toggleSave(selectedItem.id));
  $('#season-select').addEventListener('change',e=>selectedItem&&renderEpisodes(selectedItem,e.target.value));
  $('#mobile-menu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
  $('#global-search').addEventListener('input',()=>{if(activePage!=='catalogo')setPage('catalogo');renderCatalog();});
  $('#public-search').addEventListener('input',renderPublicCatalog);
  $('#public-type-filters').addEventListener('click',e=>{const b=e.target.closest('[data-public-filter]');if(!b)return;$$('#public-type-filters button').forEach(x=>x.classList.toggle('active',x===b));renderPublicCatalog();});
  $('#type-filters').addEventListener('click',e=>{const btn=e.target.closest('[data-filter]');if(!btn)return;activeFilter=btn.dataset.filter;$$('.filter-pill').forEach(x=>x.classList.toggle('active',x===btn));renderCatalog();});
  $('#genre-filter').addEventListener('change',e=>{activeGenre=e.target.value;renderCatalog();});
  $('#sort-filter').addEventListener('change',e=>{activeSort=e.target.value;renderCatalog();});
  $('#upload-form').addEventListener('submit',async event=>{
    event.preventDefault();if(!ownerSession){showToast('Necesitas un acceso administrativo.');return;}const form=event.currentTarget;const fd=new FormData(form);const title=String(fd.get('title')||'').trim();const video=fd.get('video');const image=fd.get('poster');
    if(!title){$('#form-message').textContent='Escribe un título.';return;}
    let poster='assets/posters/ciudad-fantastica.webp';
    if(image&&image.size){if(image.size>1*1024*1024){$('#form-message').textContent='La portada supera 1 MB. Optimízala y vuelve a intentarlo.';return;}poster=await fileToDataURL(image);}
    if(video&&video.size>500*1024*1024){$('#form-message').textContent='El video supera el límite de 500 MB.';return;}
    const id='local-'+Date.now();const item={id,title,type:fd.get('type'),genre:fd.get('genre'),year:new Date().getFullYear(),rating:0,votes:0,views:0,description:String(fd.get('description')||''),poster,local:true};
    if(video&&video.size){item.videoUrl=URL.createObjectURL(video);item.videoName=video.name;}
    content.unshift(item);byId.set(id,item);persistCustomContent();renderAll();form.reset();$('#form-message').textContent='Contenido agregado a este catálogo de demostración.';showToast('Contenido agregado correctamente.');
  });
  $('#episode-form').addEventListener('submit',event=>{
    event.preventDefault();if(!ownerSession){showToast('Necesitas un acceso administrativo.');return;}const fd=new FormData(event.currentTarget);const series=content.find(x=>x.id===fd.get('seriesId')&&x.type==='Serie');
    const number=Number(fd.get('seasonNumber'));const title=String(fd.get('episodeTitle')||'').trim();const video=fd.get('episodeVideo');
    if(!series){$('#episode-message').textContent='Crea primero una serie para agregarle episodios.';return;}
    if(!Number.isInteger(number)||number<1){$('#episode-message').textContent='Indica un número de temporada válido.';return;}
    if(video&&video.size>500*1024*1024){$('#episode-message').textContent='El video supera el límite de 500 MB.';return;}
    if(!series.seasons)series.seasons=[];let season=series.seasons.find(s=>s.number===number);
    if(!season){season={number,title:String(fd.get('seasonTitle')||`Temporada ${number}`),episodes:[]};series.seasons.push(season);series.seasons.sort((a,b)=>a.number-b.number);}
    const episode={title,duration:'Duración no indicada'};if(video&&video.size)episode.videoUrl=URL.createObjectURL(video);season.episodes.push(episode);
    persistCustomContent();renderAll();event.currentTarget.reset();$('#episode-message').textContent='Episodio agregado a '+series.title+'.';showToast('Episodio agregado correctamente.');
  });
  function renderPublicCatalog(){
    const filter=$('#public-type-filters [data-public-filter].active')?.dataset.publicFilter||'Todos';
    const q=($('#public-search')?.value||'').trim().toLowerCase();
    const list=content.filter(x=>(filter==='Todos'||x.type===filter)&&(!q||`${x.title} ${x.genre} ${x.description}`.toLowerCase().includes(q)));
    $('#public-catalog-grid').innerHTML=list.map(card).join('');
  }
  function renderAdminContent(){
    const host=$('#admin-content-list');if(!host)return;
    if(!ownerSession){host.innerHTML='<div class="owner-lock-note">Panel disponible únicamente en la ventana privada del propietario.</div>';return;}
    host.innerHTML=content.map(item=>`<article class="admin-content-row"><div class="admin-content-thumb" style="${posterStyle(item)}"></div><div class="admin-content-meta"><strong>${safe(item.title)}</strong><span>${safe(item.type)} · ${safe(item.genre)} · ${item.year}</span></div><div class="admin-row-actions"><button data-edit-content="${safe(item.id)}">Editar</button><button class="delete-content" data-delete-content="${safe(item.id)}">Eliminar</button></div></article>${(item.seasons||[]).flatMap(season=>season.episodes.map((ep,index)=>`<div class="admin-episode-row"><span>↳ ${safe(item.title)} / T${season.number} · E${index+1}: ${safe(ep.title)}</span><div class="admin-row-actions"><button data-edit-episode="${safe(item.id)}|${season.number}|${index}">Editar episodio</button><button class="delete-content" data-delete-episode="${safe(item.id)}|${season.number}|${index}">Eliminar</button></div></div>`)).join('')}`).join('')||'<p class="account-note">Todavía no hay publicaciones.</p>';
  }
  function editContent(id){
    if(!ownerSession)return;const item=content.find(x=>x.id===id);if(!item)return;
    const title=prompt('Modificar título:',item.title);if(title===null)return;
    const description=prompt('Modificar descripción:',item.description||'');if(description===null)return;
    const genre=prompt('Modificar género:',item.genre||'');if(genre===null)return;
    const year=prompt('Modificar año:',String(item.year||new Date().getFullYear()));if(year===null)return;
    item.title=title.trim()||item.title;item.description=description.trim();item.genre=genre.trim()||item.genre;item.year=Number(year)||item.year;
    persistCustomContent();renderAll();showToast('Contenido actualizado.');
  }
  function editEpisode(key){if(!ownerSession)return;const [id,n,i]=key.split('|');const item=content.find(x=>x.id===id);const season=item?.seasons?.find(x=>x.number===Number(n));const ep=season?.episodes?.[Number(i)];if(!ep)return;const title=prompt('Modificar título del episodio:',ep.title);if(title===null)return;ep.title=title.trim()||ep.title;persistCustomContent();renderAll();showToast('Episodio actualizado.');}
  function deleteEpisode(key){if(!ownerSession)return;const [id,n,i]=key.split('|');const item=content.find(x=>x.id===id);const season=item?.seasons?.find(x=>x.number===Number(n));if(!season||!season.episodes[Number(i)])return;if(!confirm('¿Eliminar este episodio?'))return;season.episodes.splice(Number(i),1);persistCustomContent();renderAll();showToast('Episodio eliminado.');}
  function deleteContent(id){
    if(!ownerSession)return;const item=content.find(x=>x.id===id);if(!item)return;
    if(!confirm(`¿Eliminar definitivamente "${item.title}" y sus temporadas/episodios de este catálogo local?`))return;
    content=content.filter(x=>x.id!==id);if(seed.some(x=>x.id===id)){hiddenSeedIds.add(id);safeWrite('nova_hidden_seed_ids',JSON.stringify([...hiddenSeedIds]));}
    watchlist.delete(id);delete ratings[id];safeWrite('nova_watchlist',JSON.stringify([...watchlist]));safeWrite('nova_ratings',JSON.stringify(ratings));persistCustomContent();renderAll();showToast('Contenido eliminado del catálogo.');
  }
  function openAccount(){ $('#account-modal').classList.remove('hidden');renderAccountState(); }
  function renderAccountState(){
    const current=$('#account-current');const forms=$('#account-forms');
    if(currentAccount){forms.classList.add('hidden');current.classList.remove('hidden');current.innerHTML=`<div class="account-current-card"><strong>${safe(currentAccount.name)}</strong><span>${safe(currentAccount.email)} · Usuario registrado</span></div><button class="btn-glass" id="account-logout">Cerrar sesión</button>`;$('#account-logout').onclick=()=>{currentAccount=null;safeWrite('nova_current_account','null');renderAccountState();showToast('Sesión cerrada.');};$('#account-open').textContent=(currentAccount.name||'U').slice(0,2).toUpperCase();}
    else{current.classList.add('hidden');forms.classList.remove('hidden');$('#account-open').textContent='NV';}
  }
  async function hashPassword(value){const data=new TextEncoder().encode(value);const digest=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');}
  $('#account-forms').addEventListener('click',e=>{const tab=e.target.closest('[data-account-tab]');if(!tab)return;$$('[data-account-tab]').forEach(x=>x.classList.toggle('active',x===tab));$('#account-login-form').classList.toggle('hidden',tab.dataset.accountTab!=='login');$('#account-register-form').classList.toggle('hidden',tab.dataset.accountTab!=='register');$('#account-message').textContent='';});
  $('#account-register-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const email=String(fd.get('email')).trim().toLowerCase();const users=safeRead('nova_users',[]);if(users.some(u=>u.email===email)){$('#account-message').textContent='Ya existe una cuenta con ese correo.';return;}users.push({name:String(fd.get('name')).trim(),email,passwordHash:await hashPassword(String(fd.get('password')))});safeWrite('nova_users',JSON.stringify(users));currentAccount={name:String(fd.get('name')).trim(),email};safeWrite('nova_current_account',JSON.stringify(currentAccount));renderAccountState();$('#account-message').textContent='Cuenta creada. Ya puedes guardar y calificar contenidos.';showToast('Bienvenido a NOVA.');});
  $('#account-login-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const email=String(fd.get('email')).trim().toLowerCase();const hash=await hashPassword(String(fd.get('password')));const user=safeRead('nova_users',[]).find(u=>u.email===email&&u.passwordHash===hash);if(!user){$('#account-message').textContent='Correo o contraseña incorrectos.';return;}currentAccount={name:user.name,email:user.email};safeWrite('nova_current_account',JSON.stringify(currentAccount));renderAccountState();$('#account-message').textContent='Sesión iniciada.';showToast('Sesión iniciada.');});
  function fileToDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
  // Atajo privado: abre el panel del propietario en una ventana independiente, sin login.
  document.addEventListener('keydown', event => {
    if (event.ctrlKey && event.altKey && event.key.toLowerCase() === 'p') {
      event.preventDefault();
      const ownerUrl = new URL(window.location.href);
      ownerUrl.hash = 'propietario';
      window.open(ownerUrl.toString(), '_blank', 'noopener');
    }
  });
  if (ownerSession) {
    document.title = 'NOVA · Panel privado del propietario';
    $('#admin-page-title').innerHTML = 'Panel del <em>propietario</em>';
    $('#admin-page-description').textContent = 'Ventana privada de gestión: publicar, modificar y eliminar todo el catálogo.';
    $('#admin-role-badge').textContent = '● PROPIETARIO';
    setPage('admin');
  } else {
    // Los visitantes no tienen entrada visible al panel administrativo; la vista queda bloqueada.
  }
  renderAccountState();
  renderAll();
  if (heroItems.length > 1) window.setInterval(() => moveHero(1), 7000);
})();
