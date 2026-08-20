import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-food-stalls',standalone:true,imports:[EventTemplate],templateUrl:'./food-stalls.html',styleUrl:'./food-stalls.css'})
export class FoodStalls { event=EVENTS.find(x=>x.slug==='food-stalls')!; }
