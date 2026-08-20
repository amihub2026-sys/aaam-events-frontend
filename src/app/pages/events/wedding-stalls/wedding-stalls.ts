import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-wedding-stalls',standalone:true,imports:[EventTemplate],templateUrl:'./wedding-stalls.html',styleUrl:'./wedding-stalls.css'})
export class WeddingStalls { event=EVENTS.find(x=>x.slug==='wedding-stalls')!; }
