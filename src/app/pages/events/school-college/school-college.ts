import { Component } from '@angular/core';
import { EventTemplate } from '../../../shared/event-template/event-template';
import { EVENTS } from '../../../core/data/events.data';
@Component({selector:'app-school-college',standalone:true,imports:[EventTemplate],templateUrl:'./school-college.html',styleUrl:'./school-college.css'})
export class SchoolCollege { event=EVENTS.find(x=>x.slug==='school-college')!; }
