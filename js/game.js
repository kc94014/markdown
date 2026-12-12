(function(MT){
const { songs, createBuiltInChart, createCustomChart, saveBest, getBest, getOffset } = MT;
const WINDOWS={perfect:.085,great:.165,good:.25};
class RhythmGame {
  constructor({audio,renderer,ui,onState,onFinish}) {
    this.audio=audio;this.renderer=renderer;this.ui=ui;this.onState=onState;this.onFinish=onFinish;
    this.state="idle";this.difficulty="easy";this.songIndex=0;this.customBuffer=null;this.customInfo=null;
    this.chart=null;this.startAt=0;this.duration=0;this.frame=0;this.lastFrame=0;this.backingCursor=0;
    this.score=0;this.combo=0;this.maxCombo=0;this.perfectStreak=0;this.life=3;this.counts={PERFECT:0,GREAT:0,GOOD:0,MISS:0};
    this.judgement="";this.judgementUntil=0;this.vibration=true;this.musicEnabled=true;
    this.audioOffsetMs=getOffset ? getOffset() : 0;
    this.activeHolds=[null,null,null,null];
    this.holdTickAccum=0;
  }
  setOffset(ms){this.audioOffsetMs=Math.round(Number(ms)||0);}
  setDifficulty(value){if(this.state==="playing"||this.state==="paused")return;this.difficulty=value;this.updateBest();}
  setSong(index){if(this.state==="playing"||this.state==="paused")return;this.songIndex=index;this.updateBest();}
  setCustom(buffer,info){this.customBuffer=buffer;this.customInfo=info;this.songIndex="custom";this.updateBest();}
  get song(){return this.songIndex==="custom"?null:songs[this.songIndex]||songs[0];}
  get bestKey(){return `${this.songIndex}-${this.difficulty}`;}
  updateBest(){this.ui.bestScore.textContent=getBest(this.bestKey).toLocaleString();}
  async start(){
    if(this.state==="playing"||this.state==="paused")return;
    await this.audio.init();
    this.stopFrame();
    this.renderer.clearEffects();
    this.activeHolds=[null,null,null,null];
    this.holdTickAccum=0;
    this.audio.setMusicVolume(Number(this.ui.backVolume.value));
    this.chart=this.songIndex==="custom"
      ?createCustomChart(this.customInfo.onsets||this.customInfo.times,this.customInfo.bpm,this.customBuffer.duration,this.difficulty)
      :createBuiltInChart(Number(this.songIndex),this.difficulty);
    this.score=0;this.combo=0;this.maxCombo=0;this.perfectStreak=0;this.life=3;
    this.counts={PERFECT:0,GREAT:0,GOOD:0,MISS:0};this.judgement="";
    this.backingCursor=0;this.lastFrame=0;this.duration=this.chart.duration;
    this.startAt=this.audio.currentTime+.18;
    if(this.chart.custom)this.audio.playImported(this.customBuffer,this.startAt+2);
    this.state="playing";this.onState(this.state);
    this.ui.stageMessage.classList.add("hidden");
    this.ui.countdown.classList.add("hidden");
    this.ui.pauseButton.disabled=false;this.ui.restartButton.disabled=false;
    this.ui.pauseButton.innerHTML="Ⅱ <span>暫停</span>";
    this.updateHud();this.loop();
  }
  pause(){
    if(this.state!=="playing")return;
    this.state="paused";this.stopFrame();this.audio.suspend();
    this.ui.countdown.classList.add("hidden");
    this.ui.pauseButton.innerHTML="▶ <span>繼續</span>";this.onState(this.state);
  }
  async resume(){
    if(this.state!=="paused")return;
    await this.audio.resume();this.state="playing";this.lastFrame=0;
    this.ui.pauseButton.innerHTML="Ⅱ <span>暫停</span>";this.onState(this.state);this.loop();
  }
  async togglePause(){if(this.state==="playing")this.pause();else if(this.state==="paused")await this.resume();}
  async restart(){this.audio.stopImported();this.state="idle";this.stopFrame();this.ui.countdown.classList.add("hidden");await this.start();}
  reset(){
    this.audio.stopImported();this.stopFrame();this.state="idle";
    this.renderer.clearEffects();
    this.activeHolds=[null,null,null,null];
    this.score=0;this.combo=0;this.maxCombo=0;this.perfectStreak=0;this.life=3;
    this.counts={PERFECT:0,GREAT:0,GOOD:0,MISS:0};this.judgement="";
    this.ui.countdown.classList.add("hidden");
    this.ui.songProgress.style.width="0%";
    this.ui.elapsedTime.textContent="00:00";
    this.ui.durationTime.textContent="--:--";
    this.ui.pauseButton.disabled=true;this.ui.restartButton.disabled=true;
    this.ui.pauseButton.innerHTML="Ⅱ <span>暫停</span>";
    this.updateHud();this.renderer.draw();this.onState(this.state);
  }
  stopFrame(){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;}
  input(lane){
    if(this.state!=="playing")return;
    this.renderer.flashLane(lane);
    this.renderer.setLaneHeld(lane,true);
    const time=this.audio.currentTime-this.startAt-(this.audioOffsetMs/1000);
    let chosen=null,best=Infinity;
    for(const ev of this.chart.events){
      if(ev.judged||ev.lane!==lane)continue;
      const delta=Math.abs(ev.time-time);
      if(delta<=WINDOWS.good&&delta<best){best=delta;chosen=ev;}
    }
    if(!chosen)return;
    chosen.judged=true;
    let result,points;
    if(best<=WINDOWS.perfect){result="PERFECT";points=100;this.perfectStreak++;}
    else if(best<=WINDOWS.great){result="GREAT";points=70;this.perfectStreak=0;}
    else{result="GOOD";points=40;this.perfectStreak=0;}

    if(chosen.holdDur>0){
      chosen.holdActive=true;
      this.activeHolds[lane]=chosen;
    }

    this.counts[result]++;this.combo++;this.maxCombo=Math.max(this.maxCombo,this.combo);
    this.score+=points+Math.min(50,Math.floor(this.combo/10)*5);
    this.judgement=result;this.judgementUntil=performance.now()+470;
    const laneColor=["#67e8f9","#a78bfa","#f0abfc","#ffd58a"][lane];
    this.renderer.burst((lane+.5)*this.renderer.width/4,this.renderer.height*.82,laneColor,result,this.perfectStreak,lane);
    if(this.vibration&&navigator.vibrate)try{navigator.vibrate(result==="PERFECT"?12:8);}catch{}
    const fxVol=result==="PERFECT"?.22:result==="GREAT"?.17:.12;
    if(this.chart.custom)this.audio.playCustomHit(this.audio.currentTime+.004,lane,result);
    else this.audio.playTone(chosen.note,this.audio.currentTime+.004,chosen.dur||.45,fxVol,result,this.chart.timbre);
    this.updateHud();
  }
  release(lane){
    this.renderer.setLaneHeld(lane,false);
    const held=this.activeHolds[lane];
    if(!held)return;
    const time=this.audio.currentTime-this.startAt-(this.audioOffsetMs/1000);
    const end=held.time+held.holdDur;
    held.holdActive=false;
    held.holdDone=true;
    this.activeHolds[lane]=null;
    if(time>=end-0.14){
      // Clean hold release bonus!
      this.score+=60;
      this.combo++;
      this.maxCombo=Math.max(this.maxCombo,this.combo);
      this.judgement="PERFECT";
      this.judgementUntil=performance.now()+350;
      const laneColor=["#67e8f9","#a78bfa","#f0abfc","#ffd58a"][lane];
      this.renderer.burst((lane+.5)*this.renderer.width/4,this.renderer.height*.82,laneColor,"PERFECT",this.perfectStreak,lane);
      this.updateHud();
    }
  }
  miss(ev){
    if(ev.judged)return;ev.judged=true;this.counts.MISS++;this.combo=0;this.perfectStreak=0;this.life--;
    this.judgement="MISS";this.judgementUntil=performance.now()+470;this.updateHud();
    if(this.life<=0)this.finish();
  }
  updateHud(){
    this.ui.scoreValue.textContent=String(this.score).padStart(6,"0");
    this.ui.comboValue.textContent=this.combo;
    this.ui.lifeValue.textContent="♥".repeat(this.life)+"♡".repeat(3-this.life);
    if(this.ui.accValue){
      const total=Object.values(this.counts).reduce((a,b)=>a+b,0);
      const acc=total?((this.counts.PERFECT+this.counts.GREAT*.7+this.counts.GOOD*.4)/total*100):100;
      this.ui.accValue.textContent=`${acc.toFixed(0)}%`;
    }
  }
  loop=()=>{
    if(this.state!=="playing")return;
    const now=this.audio.currentTime-this.startAt;
    const dt=this.lastFrame?Math.min((performance.now()-this.lastFrame)/1000,.05):.016;
    this.lastFrame=performance.now();
    if(now>=0&&now<2){
      const count=Math.min(3,Math.max(1,Math.ceil((2-now)*1.5)));
      this.ui.countdown.textContent=String(count);
      this.ui.countdown.classList.remove("hidden");
    }else{
      this.ui.countdown.classList.add("hidden");
    }
    const songTime=Math.max(0,now-2);
    this.ui.elapsedTime.textContent=this.format(songTime);
    this.ui.durationTime.textContent=this.format(Math.max(0,this.duration-2));
    this.ui.songProgress.style.width=`${Math.min(100,Math.max(0,songTime/Math.max(.1,this.duration-2)*100))}%`;

    if(now>=0&&!this.chart.custom&&this.chart.backing){
      const backing=this.chart.backing;
      while(this.backingCursor<backing.length&&backing[this.backingCursor].time<now-.05){
        this.backingCursor++;
      }
      while(this.backingCursor<backing.length&&backing[this.backingCursor].time<=now+.16){
        const ev=backing[this.backingCursor];
        const when=Math.max(this.audio.currentTime+.004,this.startAt+ev.time);
        this.audio.playBackingEvent(ev,when);
        this.backingCursor++;
      }
    }

    const hitTime=now-(this.audioOffsetMs/1000);

    // Update active hold notes
    const laneColors=["#67e8f9","#a78bfa","#f0abfc","#ffd58a"];
    this.holdTickAccum+=dt;
    const doTick=this.holdTickAccum>=0.09;
    if(doTick)this.holdTickAccum=0;

    for(let lane=0;lane<4;lane++){
      const held=this.activeHolds[lane];
      if(!held)continue;
      if(doTick){
        this.score+=10;
        this.renderer.holdSpark(lane, laneColors[lane]);
        this.updateHud();
      }
      if(hitTime>=held.time+held.holdDur-0.06){
        held.holdActive=false;
        held.holdDone=true;
        this.activeHolds[lane]=null;
        this.score+=60;
        this.combo++;
        this.maxCombo=Math.max(this.maxCombo,this.combo);
        this.renderer.burst((lane+.5)*this.renderer.width/4,this.renderer.height*.82,laneColors[lane],"PERFECT",this.perfectStreak,lane);
        this.updateHud();
      }
    }

    for(const ev of this.chart.events){
      if(!ev.judged&&hitTime>ev.time+WINDOWS.good)this.miss(ev);
      if(this.state!=="playing")return;
    }
    this.renderer.draw({time:hitTime,events:this.chart.events,judgement:this.judgement,judgementUntil:this.judgementUntil,combo:this.combo,perfectStreak:this.perfectStreak,delta:dt});
    if(hitTime>this.duration+.55){this.finish();return;}
    this.frame=requestAnimationFrame(this.loop);
  };
  format(t){const s=Math.max(0,Math.floor(t));return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;}
  finish(){
    if(this.state==="finished")return;
    this.state="finished";this.stopFrame();this.audio.stopImported();
    this.activeHolds=[null,null,null,null];
    this.ui.countdown.classList.add("hidden");
    this.audio.setMusicVolume(0);
    const total=Object.values(this.counts).reduce((a,b)=>a+b,0);
    const accuracy=total?((this.counts.PERFECT+this.counts.GREAT*.7+this.counts.GOOD*.4)/total*100):0;
    const best=saveBest(this.bestKey,this.score);
    this.ui.bestScore.textContent=best.toLocaleString();
    const failed=this.life<=0;
    const grade=failed?"F":accuracy>=95?"S":accuracy>=88?"A":accuracy>=75?"B":accuracy>=60?"C":"D";
    this.onFinish({score:this.score,counts:this.counts,maxCombo:this.maxCombo,accuracy,grade,best,failed});
    this.onState(this.state);
  }
}
MT.RhythmGame = RhythmGame;
})(window.MelodyTiles = window.MelodyTiles || {});
