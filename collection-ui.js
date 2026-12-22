'use strict';
// Collection is a menu screen, not a match. Its buttons cannot affect the battle.
const CollectionUI=(()=>{
  let tab='packs',filter='all',busy=false,renderedPack=0,renderedReveals=[],error=false;
  const C=RatCollection,byId=id=>RATS.find(c=>c.id===id),visible=()=>!$('collectionScreen').hidden;
  const tr=(k,n)=>t(k).replace('{n}',n);
  const visibleTotals=s=>({owned:s.owned.length-(s.pending?.cards.filter((c,i)=>!s.pending.revealed[i]&&!c.duplicate).length||0),tokens:s.tokens-(s.pending?.cards.reduce((n,c,i)=>n+(s.pending.revealed[i]?0:c.tokens),0)||0)});
  const rarityLabel=r=>L.card(RATS.find(c=>c.rarity===r),'rarity');
  function labels(){
    const s=C.state();$('collectionMenuCount').textContent=visibleTotals(s).owned+' / '+RATS.length+' · '+tr('packCount',s.packs);
    if(visible())render();
  }
  function show(){
    if(!onMenu||onlineMode||panel.open)return;
    $('landing').hidden=true;$('collectionScreen').hidden=false;
    tab='packs';filter='all';render();$('collectionBack').focus();
  }
  function hide(){
    $('collectionScreen').hidden=true;$('landing').hidden=false;labels();$('landingCollection').focus();
  }
  function art(c,extra=''){return '<img '+extra+' src="'+c.file+'" alt="'+L.card(c,'name')+'">'}
  function render(){
    const s=C.state(),pending=s.pending,all=pending?.revealed.every(Boolean),totals=visibleTotals(s);
    if(pending)tab='packs';
    if(renderedPack!==s.opened){renderedPack=s.opened;renderedReveals=[]}
    $('albumTab').disabled=!!pending;
    $('collectionCount').textContent=totals.owned+' / '+RATS.length;
    $('collectionPacks').textContent=s.packs;
    $('collectionTokens').textContent=totals.tokens;
    $('collectionError').hidden=!error;
    $('collectionSaveWarning').hidden=C.persistent;
    $('packTab').setAttribute('aria-selected',String(tab==='packs'));$('albumTab').setAttribute('aria-selected',String(tab==='album'));
    $('packView').hidden=tab!=='packs';$('albumView').hidden=tab!=='album';
    $('packSealed').hidden=!!pending;$('packOpening').hidden=!pending;
    $('openPack').disabled=busy||!s.packs;
    $('openPack').textContent=s.packs?t('openPack'):t('noPacks');
    $('revealAll').disabled=busy||!!all;$('finishPack').hidden=!all;$('finishPack').disabled=busy||!all;
    if(pending){
      // Do not expose a hidden card in the visible DOM or accessibility labels.
      $('packCards').innerHTML=pending.cards.map((entry,i)=>{
        const c=byId(entry.id);
        if(!pending.revealed[i])return '<button class="pack-flip" data-reveal="'+i+'" aria-label="'+tr('revealCard',i+1)+'"><img src="art/backs/Rat.webp" alt=""><span>'+t('tapReveal')+'</span></button>';
        return '<button class="pack-revealed '+(!renderedReveals[i]?'fresh-flip ':'')+rarityClass(c)+'" data-rat="'+c.id+'" style="--trim:'+trim[c.rarity]+'">'+art(c)+'<span class="collection-rarity">'+L.card(c,'rarity')+'</span><strong>'+L.card(c,'name')+'</strong><span class="pack-loot '+(entry.duplicate?'duplicate':'new-card')+'">'+(entry.duplicate?tr('duplicateReward',entry.tokens):t('newCard'))+'</span></button>';
      }).join('');
      renderedReveals=pending.revealed.slice();
      $('packResult').textContent=all?tr('newFound',pending.cards.filter(c=>!c.duplicate).length)+' · '+tr('tokensFound',pending.cards.reduce((n,c)=>n+c.tokens,0)):tr('cardsRevealed',pending.revealed.filter(Boolean).length);
    }
    $('rarityFilter').innerHTML='<option value="all">'+t('allRarities')+'</option>'+C.tiers.map(r=>'<option value="'+r+'">'+rarityLabel(r)+'</option>').join('')+'<option value="missing">'+t('missingCards')+'</option><option value="owned">'+t('ownedCards')+'</option>';
    $('rarityFilter').value=filter;
    if(tab==='album'){
      const list=RATS.filter(c=>filter==='all'||filter===c.rarity||(filter==='owned'&&s.owned.includes(c.id))||(filter==='missing'&&!s.owned.includes(c.id)));
      $('albumGrid').innerHTML=list.map(c=>{
        const owned=s.owned.includes(c.id);
        // Keep the original card intact; unowned portraits are dimmed, not altered.
        return '<button class="album-rat '+rarityClass(c)+(owned?'':' unowned')+'" data-rat="'+c.id+'" style="--trim:'+trim[c.rarity]+'">'+art(c,'loading="lazy"')+'<span class="collection-rarity">'+L.card(c,'rarity')+' · № '+c.id+'</span><strong>'+L.card(c,'name')+'</strong><span class="album-state">'+t(owned?'owned':'notOwned')+'</span></button>';
      }).join('')||'<p class="collection-empty">'+t('noAlbumCards')+'</p>';
    }
    $('packOdds').innerHTML='<table><thead><tr><th>'+t('rarityLabel')+'</th><th>'+t('standardSlot')+'</th><th>'+t('guaranteedSlot')+'</th></tr></thead><tbody>'+C.tiers.map((r,i)=>'<tr><td style="color:'+trim[r]+'">'+rarityLabel(r)+'</td><td>'+[45,28,17,8,2][i]+'%</td><td>'+[0,0,90,8,2][i]+'%</td></tr>').join('')+'</tbody></table>';
  }
  async function perform(fn,sound=false){
    if(busy)return;busy=true;error=false;
    try{const ok=await fn();if(ok&&sound)tone(420,740,.28)}
    catch{error=true}
    finally{busy=false;labels()}
  }
  function detail(id){
    const c=byId(id);if(!c)return;
    const state=C.state(),owned=state.owned.includes(id),cost=C.cost(id),can=!owned&&state.tokens>=cost&&!state.pending;
    showModal('<div class="collection-detail"><div class="rat '+rarityClass(c)+'" style="--trim:'+trim[c.rarity]+'">'+ratFace(c)+'</div><div class="detail-copy"><h2>'+L.card(c,'name')+'</h2><p>'+t(owned?'owned':'notOwned')+'</p>'+
    (!owned?'<p>'+tr('craftCost',cost)+'</p><p>'+tr('duplicateValue',C.salvage[C.tiers.indexOf(c.rarity)])+'</p>'+(state.pending?'<p>'+t('finishBeforeCraft')+'</p>':!can?'<p>'+t('notEnoughTokens')+'</p>':''):'')+'</div></div>',
    can?async()=>{await perform(()=>C.craft(id),true)}:null,'craftCard');
  }
  function init(){
    $('landingCollection').onclick=show;$('collectionBack').onclick=hide;
    $('packTab').onclick=()=>{tab='packs';render()};$('albumTab').onclick=()=>{if(C.state().pending)return;tab='album';render()};
    $('rarityFilter').onchange=e=>{filter=e.target.value;render()};
    $('openPack').onclick=()=>perform(()=>C.open(),true);
    $('revealAll').onclick=()=>perform(()=>C.reveal('all'),true);
    $('finishPack').onclick=()=>perform(()=>C.finish());
    $('packCards').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;if(b.dataset.reveal!==undefined)perform(()=>C.reveal(Number(b.dataset.reveal)),true);else if(b.dataset.rat)detail(b.dataset.rat)};
    $('albumGrid').onclick=e=>{const id=e.target.closest('button')?.dataset.rat;if(id&&!busy)detail(id)};
    if(typeof window!=='undefined')window.addEventListener('storage',e=>{if(e.key===C.key)labels()});
    labels();
  }
  return {init,labels,show,hide};
})();
CollectionUI.init();
