import {Injectable,signal} from '@angular/core';
import {Locale,Translated} from '../models/cms.models';
const UI:Record<string,Translated>={home:{en:'Home',ta:'முகப்பு'},about:{en:'About',ta:'எங்களைப் பற்றி'},events:{en:'Events',ta:'நிகழ்வுகள்'},gallery:{en:'Gallery',ta:'புகைப்படங்கள்'},packages:{en:'Packages',ta:'தொகுப்புகள்'},plan:{en:'Plan Your Event',ta:'உங்கள் நிகழ்வைத் திட்டமிடுங்கள்'},contact:{en:'Contact',ta:'தொடர்பு'},featured:{en:'Featured Celebrations',ta:'சிறப்பு நிகழ்வுகள்'},all:{en:'Explore All Events',ta:'அனைத்து நிகழ்வுகளையும் காண்க'},works:{en:'Our Works',ta:'எங்கள் படைப்புகள்'},clients:{en:'Client Experiences',ta:'வாடிக்கையாளர் அனுபவங்கள்'},services:{en:'What We Do',ta:'எங்கள் சேவைகள்'}};
@Injectable({providedIn:'root'}) export class LanguageService {
 readonly lang=signal<Locale>('en');
 constructor(){if(typeof localStorage!=='undefined'){this.lang.set(localStorage.getItem('aaam-language')==='ta'?'ta':'en');}}
 set(lang:Locale){this.lang.set(lang);if(typeof localStorage!=='undefined')localStorage.setItem('aaam-language',lang);if(typeof document!=='undefined')document.documentElement.lang=lang;}
 t(value:Translated|string|null|undefined):string {if(!value)return '';if(typeof value==='string')return value;return value[this.lang()]||value.en||value.ta||'';}
 ui(key:string){return this.t(UI[key])||key;}
}
