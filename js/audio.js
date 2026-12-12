(function(MT){
class AudioEngine {
  constructor() {
    this.ctx=null; this.master=null; this.musicGain=null; this.fxGain=null;
    this.noise=null; this.source=null; this.muted=false; this.musicVolume=.9; this.fxVolume=.36;
  }
  async init() {
    if(!this.ctx) {
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) throw new Error("此瀏覽器不支援 Web Audio API");
      this.ctx=new AC();
      this.master=this.ctx.createGain();
      const limiter=this.ctx.createDynamicsCompressor();
      limiter.threshold.value=-16; limiter.knee.value=12; limiter.ratio.value=3;
      limiter.attack.value=.008; limiter.release.value=.19;
      this.master.connect(limiter); limiter.connect(this.ctx.destination);
      this.musicGain=this.ctx.createGain(); this.fxGain=this.ctx.createGain();
      this.musicGain.connect(this.master); this.fxGain.connect(this.master);
      this.noise=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*.2),this.ctx.sampleRate);
      const data=this.noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      this.setMusicVolume(this.musicVolume); this.setFxVolume(this.fxVolume);
    }
    if(this.ctx.state!=="running") await this.ctx.resume();
    return this.ctx;
  }
  get currentTime(){ return this.ctx?.currentTime||0; }
  async decode(file) {
    await this.init();
    return await this.ctx.decodeAudioData(await file.arrayBuffer());
  }
  setMusicVolume(value){this.musicVolume=Number(value);if(this.musicGain)this.musicGain.gain.setTargetAtTime(this.muted?0:this.musicVolume,this.currentTime,.025);}
  setFxVolume(value){this.fxVolume=Number(value);if(this.fxGain)this.fxGain.gain.setTargetAtTime(this.fxVolume,this.currentTime,.025);}
  setMuted(value){this.muted=!!value;if(this.musicGain)this.musicGain.gain.setTargetAtTime(this.muted?0:this.musicVolume,this.currentTime,.02);}
  async suspend(){if(this.ctx?.state==="running")await this.ctx.suspend();}
  async resume(){if(this.ctx?.state!=="running")await this.ctx?.resume();}
  stopImported(){if(this.source){try{this.source.stop()}catch{}this.source.disconnect();this.source=null;}}
  playImported(buffer,when) {
    this.stopImported();
    const source=this.ctx.createBufferSource();source.buffer=buffer;source.connect(this.musicGain);
    source.start(when);this.source=source;return source;
  }
  playTone(midi,when,duration=.42,volume=.16,quality="PERFECT") {
    if(!this.ctx||!this.fxGain)return;
    const hz=440*Math.pow(2,(midi-69)/12);
    const out=this.ctx.createGain();
    const filter=this.ctx.createBiquadFilter();
    filter.type="lowpass";
    const peakCutoff=quality==="PERFECT"?2600:quality==="GREAT"?2100:1600;
    filter.frequency.setValueAtTime(peakCutoff,when);
    filter.frequency.exponentialRampToValueAtTime(680,when+Math.min(duration,.32));
    filter.Q.value=.9;

    out.gain.setValueAtTime(.0001,when);
    out.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+.01);
    out.gain.exponentialRampToValueAtTime(Math.max(.0001,volume*.32),when+.14);
    out.gain.exponentialRampToValueAtTime(.0001,when+duration);
    filter.connect(out);
    out.connect(this.fxGain);

    const layers=[["triangle",1,.82],["sine",2,.18]];
    if(quality==="PERFECT") layers.push(["sine",3,.05]);
    for(const [type,mult,amp] of layers) {
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
      osc.type=type;osc.frequency.setValueAtTime(hz*mult,when);gain.gain.value=amp;
      osc.connect(gain);gain.connect(filter);osc.start(when);osc.stop(when+duration+.02);
    }
  }
  playCustomHit(when,quality="PERFECT") {
    if(!this.ctx||!this.fxGain)return;
    const vol=quality==="PERFECT"?.15:quality==="GREAT"?.11:.08;
    const osc=this.ctx.createOscillator(),g=this.ctx.createGain();
    osc.type="triangle";
    osc.frequency.setValueAtTime(quality==="PERFECT"?880:720,when);
    osc.frequency.exponentialRampToValueAtTime(320,when+.045);
    g.gain.setValueAtTime(.0001,when);
    g.gain.exponentialRampToValueAtTime(vol,when+.004);
    g.gain.exponentialRampToValueAtTime(.0001,when+.065);
    osc.connect(g);g.connect(this.fxGain);osc.start(when);osc.stop(when+.07);

    if(this.noise){
      const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),ng=this.ctx.createGain();
      s.buffer=this.noise;f.type="bandpass";f.frequency.value=3200;f.Q.value=1.4;
      ng.gain.setValueAtTime(vol*.35,when);ng.gain.exponentialRampToValueAtTime(.0001,when+.035);
      s.connect(f);f.connect(ng);ng.connect(this.fxGain);s.start(when);s.stop(when+.04);
    }
  }
  _kick(t) {
    const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(43,t+.17);
    g.gain.setValueAtTime(.36,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);
    o.connect(g);g.connect(this.musicGain);o.start(t);o.stop(t+.23);
  }
  _noiseHit(t,frequency,duration,volume) {
    const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
    s.buffer=this.noise;f.type="highpass";f.frequency.value=frequency;
    g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(f);f.connect(g);g.connect(this.musicGain);s.start(t);s.stop(t+duration+.01);
  }
  scheduleBeat(index,when,chords) {
    if(!this.ctx||this.muted)return;
    const beat=index%8,bar=Math.floor(index/8),chord=chords[bar%4];
    if(beat%2===0)this._kick(when);
    if(beat===2||beat===6)this._noiseHit(when,1300,.13,.10);
    this._noiseHit(when,7000,.06,beat%2?.035:.055);
    if(beat===0||beat===4) chord.forEach(n=>this.playBackingTone(n,when,.8,.042));
    if(beat%2===0)this.playBackingTone(chord[0]-12,when,.38,.12);
    if(beat===3||beat===7)this.playBackingTone(chord[2]+12,when,.24,.035);
  }
  playBackingTone(midi,when,duration,volume) {
    const hz=440*Math.pow(2,(midi-69)/12),o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type="sine";o.frequency.value=hz;g.gain.setValueAtTime(.0001,when);
    g.gain.exponentialRampToValueAtTime(volume,when+.02);g.gain.exponentialRampToValueAtTime(.0001,when+duration);
    o.connect(g);g.connect(this.musicGain);o.start(when);o.stop(when+duration+.02);
  }
  dispose(){this.stopImported();}
}
MT.AudioEngine = AudioEngine;
})(window.MelodyTiles = window.MelodyTiles || {});
