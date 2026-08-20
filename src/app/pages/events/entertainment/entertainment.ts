import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-entertainment',standalone:true,imports:[EventTemplate],templateUrl:'./entertainment.html',styleUrl:'./entertainment.css'})
export class Entertainment { event=EVENTS.find(x=>x.slug==='entertainment')!; }
