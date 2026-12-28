(function(){'use strict';
 const G=self.__mugi,$=id=>document.getElementById(id);let ready=false,lastExec=null;
 function busy(){return !!G.MA.action||!!G.S?.attack||G.S?.projectiles.length>0||G.S?.writing}
 function score(value){$('attack-score').value=value;$('attack-value').value=value+'%';$('attack-play').textContent='Probar '+value+'%'}
 function reset(){G.jumpTo('combat');G.MA.dev.override=null;G.MA.dev.paused=false;lastExec=null;$('attack-pause').textContent='Pausar'}
 function play(kind,percent){
  if(!ready||busy()||G.S.monster.hp<=0)return false;
  if(!G.startAttack(kind,null,percent,true,null,true))return false;
  G.S.simulatedHits++;lastExec=G.S.attack;return true;
 }
 $('attack-score').addEventListener('input',e=>score(e.target.value));
 $('attack-play').addEventListener('click',()=>play('auto',+$('attack-score').value));
 $('attack-a').addEventListener('click',()=>{score(70);play('attack_standard_a',70)});
 $('attack-b').addEventListener('click',()=>{score(70);play('attack_standard_b',70)});
 $('attack-special').addEventListener('click',()=>{score(95);play('attack_perfect',95)});
 $('attack-reset').addEventListener('click',reset);
 $('attack-write').addEventListener('click',()=>{if(ready&&!busy()){lastExec=null;G.action()}});
 $('attack-pause').addEventListener('click',()=>{G.MA.dev.paused=!G.MA.dev.paused;$('attack-pause').textContent=G.MA.dev.paused?'Continuar':'Pausar'});
 $('attack-detail').addEventListener('change',e=>G.SPR.state.scale=e.target.checked?.66:.44);
 $('attack-speed').addEventListener('change',e=>G.MA.dev.speed=+e.target.value);
 function tick(){
  if(!ready&&G.SPR.state.ready&&G.S?.t>.1){ready=true;reset();G.SPR.state.scale=.66}
  if(ready){
   if(G.S.monster)G.S.monster.cd=99;
   if(G.S.attack)lastExec=G.S.attack;
   for(const id of ['attack-a','attack-b','attack-special','attack-play','attack-write'])$(id).disabled=busy()||G.S.monster?.hp<=0;
   const phase=lastExec?.stage,def=lastExec&&MugiPrecision.DEFINITIONS[lastExec.kind];
   $('attack-state').textContent=G.S.writing?'Escribí あ de memoria; el mundo se ralentiza.':lastExec?
    (def?.label||lastExec.kind)+' · '+lastExec.score+'% · '+({cinematic:'acercamiento frontal y escritura',windup:'prepara el esfuerzo',flight:'disparo y retroceso',impact:'impacto',done:'listo para otro intento'}[phase]||phase)+' · '+(lastExec.simulated?'SIMULACIÓN':'DIBUJO EVALUADO'):
    'Compará las dos variantes estándar y después el especial de 95%.';
  }
  requestAnimationFrame(tick);
 }
 self.__mugiAttackPreview={play,reset,get lastExec(){return lastExec}};tick();
})();
