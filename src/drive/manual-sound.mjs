// The firing pulses, intake and air noise follow the player's throttle and speed.
export class MotorSound {
  constructor(){this.enabled=false;this.context=null;}
  async toggle(){
    if(!this.context){
      const ctx=this.context=new AudioContext();
      const bus=this.bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
      const filter=this.filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.65;filter.connect(bus);
      const gain=this.motorGain=ctx.createGain();gain.connect(filter);
      const osc=this.osc=ctx.createOscillator();
      osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(9),new Float32Array([0,.7,.18,.46,.14,.17,.08,.07,.04])));
      osc.connect(gain);osc.start();
      const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const wind=ctx.createBufferSource();wind.buffer=buffer;wind.loop=true;
      const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=720;band.Q.value=.52;
      this.air=ctx.createGain();this.air.gain.value=0;
      wind.connect(band);band.connect(this.air);this.air.connect(bus);wind.start();
    }
    this.enabled=!this.enabled;
    if(this.enabled)await this.context.resume();
    return this.enabled;
  }
  update(vehicle,running) {
    if(!this.context)return;
    const now=this.context.currentTime,level=this.enabled&&running?.24:0;
    this.bus.gain.setTargetAtTime(level,now,.045);
    if(level===0)return;
    const load=vehicle.throttle, kph=vehicle.speed*3.6;
    const gear=Math.min(5,Math.floor(kph/19)), rpm=1100+gear*170+(kph-gear*19)*126+load*470;
    this.osc.frequency.setTargetAtTime(rpm/55,now,.075);
    this.motorGain.gain.setTargetAtTime((.26+load*.18)*.316,now,.09);
    this.filter.frequency.setTargetAtTime(175+rpm*.12+load*230,now,.1);
    this.air.gain.setTargetAtTime(.012+.14*(vehicle.speed/29)**1.6,now,.16);
  }
}
