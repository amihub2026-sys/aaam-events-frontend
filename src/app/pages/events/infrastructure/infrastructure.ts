import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-infrastructure',standalone:true,imports:[EventTemplate],templateUrl:'./infrastructure.html',styleUrl:'./infrastructure.css'})
export class Infrastructure { event=EVENTS.find(x=>x.slug==='infrastructure')!; }
