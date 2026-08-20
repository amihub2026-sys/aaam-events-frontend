import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCategory } from '../../core/models/site.models';
import { PhotoGallery } from '../photo-gallery/photo-gallery';

@Component({selector:'app-event-template',standalone:true,imports:[RouterLink,PhotoGallery],templateUrl:'./event-template.html',styleUrl:'./event-template.css'})
export class EventTemplate { @Input({required:true}) event!:EventCategory; }
