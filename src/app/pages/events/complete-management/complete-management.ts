import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-complete-management',standalone:true,imports:[EventTemplate],templateUrl:'./complete-management.html',styleUrl:'./complete-management.css'})
export class CompleteManagement { event=EVENTS.find(x=>x.slug==='complete-management')!; }
