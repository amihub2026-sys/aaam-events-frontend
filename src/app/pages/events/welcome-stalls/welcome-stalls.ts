import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-welcome-stalls',standalone:true,imports:[EventTemplate],templateUrl:'./welcome-stalls.html',styleUrl:'./welcome-stalls.css'})
export class WelcomeStalls { event=EVENTS.find(x=>x.slug==='welcome-stalls')!; }
