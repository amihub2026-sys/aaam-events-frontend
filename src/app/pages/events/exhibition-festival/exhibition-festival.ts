import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-exhibition-festival',standalone:true,imports:[EventTemplate],templateUrl:'./exhibition-festival.html',styleUrl:'./exhibition-festival.css'})
export class ExhibitionFestival { event=EVENTS.find(x=>x.slug==='exhibition-festival')!; }
