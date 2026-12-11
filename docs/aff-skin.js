/* AFF · aff-skin.js (v95, ajuste 1.11 fases 2 a 4)
   Unifica Nutrición (shadow DOM) y Avituallamiento (#p1) con el estilo común sin tocar sus módulos:
   inyecta aff-ui.css en el shadow de Nutrición y sustituye emojis por iconos / «Intraentreno» por «Intra» solo a la vista. */
(function(){try{
 var U=window.AFFUI;if(!U)return;
 var n=document.getElementById('nutri');
 if(n&&n.shadowRoot){U.inject(n.shadowRoot);U.watch(n.shadowRoot)}
 var fo=document.getElementById('fods');if(fo)U.watch(fo);
 var p=document.getElementById('p1');if(p)U.watch(p);
 ['p2','p3','p4','p5','p6','p7','p8','p13'].forEach(function(i){var e=document.getElementById(i);if(e)U.watch(e,{text:false})});
}catch(e){console.error('AFF skin',e)}})();
