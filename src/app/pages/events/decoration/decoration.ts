import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-decoration',standalone:true,imports:[EventTemplate],templateUrl:'./decoration.html',styleUrl:'./decoration.css'})
export class Decoration { event=EVENTS.find(x=>x.slug==='decoration')!; }
