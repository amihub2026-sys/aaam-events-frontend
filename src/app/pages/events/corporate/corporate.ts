import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-corporate',standalone:true,imports:[EventTemplate],templateUrl:'./corporate.html',styleUrl:'./corporate.css'})
export class Corporate { event=EVENTS.find(x=>x.slug==='corporate')!; }
