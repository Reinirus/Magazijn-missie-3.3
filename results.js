(function(){
  const KEY='magazijn-missie-anoniem-resultaat-v1';
  const now=()=>new Date().toLocaleString('nl-NL',{dateStyle:'short',timeStyle:'short'});
  function makeCode(){
    const bytes=new Uint8Array(3);
    crypto.getRandomValues(bytes);
    return `MM-${[...bytes].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()}`;
  }
  function empty(){return {code:makeCode(),started:now(),warehouse:null,retail:null}}
  function read(){
    try{return JSON.parse(sessionStorage.getItem(KEY))||empty()}catch{return empty()}
  }
  function write(data){sessionStorage.setItem(KEY,JSON.stringify(data));return data}
  function merge(part,value){const data=read();data[part]=value;data.updated=now();return write(data)}
  function esc(value){return String(value??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function row(label,value){return `<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`}
  function printReport(){
    const data=read(),w=data.warehouse,r=data.retail;
    if(!w&&!r){alert('Er zijn nog geen afgeronde resultaten om te printen.');return false}
    const win=window.open('','_blank','width=900,height=900');
    if(!win){alert('De browser blokkeert het printvenster. Sta pop-ups voor deze pagina toe en probeer opnieuw.');return false}
    win.opener=null;
    const warehouse=w?`<section><h2>Magazijn</h2><table>${row('Missies afgerond',`${w.completed}/5`)}${row('Behaalde missies',(w.missions||[]).join(', '))}${row('Punten',w.points)}${row('Opnieuw geprobeerd',w.errors)}${row('Veiligheidsstops',w.safetyStops)}${row('Hulp gebruikt',`${w.helpMoments} keer`)}</table></section>`:'';
    const retail=r?`<section><h2>Winkel & balie</h2><table>${row('Klanten geholpen',`${r.served}/10`)}${row('Artikelen verwerkt',r.items)}${row('Voorraad gecontroleerd',r.inventory?'Ja':'Nee')}${row('Kassa gecontroleerd',r.cash?'Ja':'Nee')}${row('Hulp- en correctiemomenten',r.helpMoments)}${row('Eindscore',r.points)}</table></section>`:'';
    win.document.write(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Resultaat ${esc(data.code)}</title><style>body{font:16px Arial,sans-serif;color:#172027;max-width:820px;margin:32px auto;padding:0 24px}header{display:flex;justify-content:space-between;gap:30px;border-bottom:4px solid #ef9b35;padding-bottom:18px}h1{margin:0;font-size:30px}h2{margin:28px 0 10px;color:#315d7d}p{line-height:1.5}table{width:100%;border-collapse:collapse}th,td{border:1px solid #aeb8bd;padding:10px;text-align:left;vertical-align:top}th{width:40%;background:#eef2f3}.code{font-size:22px;font-weight:bold;color:#315d7d}.note{margin-top:28px;padding:14px;border-left:4px solid #ef9b35;background:#fff5e7}.name{margin-top:34px;border-bottom:1px solid #333;height:26px;width:60%}.privacy{margin-top:28px;font-size:13px;color:#52636d}@media print{body{margin:0}.actions{display:none}}</style></head><body><header><div><h1>Magazijn Missie</h1><p>Anoniem resultaatblad</p></div><div><div>Pogingcode</div><div class="code">${esc(data.code)}</div><div>${esc(data.updated||data.started)}</div></div></header><p class="name">Naam op papier: </p>${warehouse}${retail}<div class="note"><b>Bespreek met de leerling:</b> wat ging goed, welke stap vroeg hulp en wat wordt de volgende oefening?</div><p class="privacy">Dit resultaatblad bevat vanuit de app geen naam, e-mailadres of leerlingnummer. De app bewaart het resultaat alleen tijdelijk in dit browsertabblad.</p><p class="actions"><button onclick="window.print()">Print of opslaan als PDF</button></p><script>setTimeout(()=>window.print(),250)<\/script></body></html>`);
    win.document.close();
    return true;
  }
  function clear(){sessionStorage.removeItem(KEY)}
  if(!sessionStorage.getItem(KEY))write(empty());
  window.MagazijnResults={get code(){return read().code},saveWarehouse:value=>merge('warehouse',value),saveRetail:value=>merge('retail',value),read,print:printReport,clear};
})();
