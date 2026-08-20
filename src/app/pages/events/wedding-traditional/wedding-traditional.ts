import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-wedding-traditional',standalone:true,imports:[EventTemplate],templateUrl:'./wedding-traditional.html',styleUrl:'./wedding-traditional.css'})
export class WeddingTraditional { event=EVENTS.find(x=>x.slug==='wedding-traditional')!; }
