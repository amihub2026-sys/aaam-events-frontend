import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-celebrations',standalone:true,imports:[EventTemplate],templateUrl:'./celebrations.html',styleUrl:'./celebrations.css'})
export class Celebrations { event=EVENTS.find(x=>x.slug==='celebrations')!; }
