import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-commercial',standalone:true,imports:[EventTemplate],templateUrl:'./commercial.html',styleUrl:'./commercial.css'})
export class Commercial { event=EVENTS.find(x=>x.slug==='commercial')!; }
