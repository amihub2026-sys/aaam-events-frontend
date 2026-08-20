import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-entry-concepts',standalone:true,imports:[EventTemplate],templateUrl:'./entry-concepts.html',styleUrl:'./entry-concepts.css'})
export class EntryConcepts { event=EVENTS.find(x=>x.slug==='entry-concepts')!; }
