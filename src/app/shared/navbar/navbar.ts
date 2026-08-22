import {
  Component,
  HostListener
} from "@angular/core";

import {
  RouterLink,
  RouterLinkActive
} from "@angular/router";

import { EVENTS } from "../../core/data/events.data";


@Component({

  selector: "app-navbar",

  standalone: true,

  imports: [
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: "./navbar.html",

  styleUrl: "./navbar.css",

})


export class Navbar {

  events = EVENTS;

  open = false;

  eventsOpen = false;


  @HostListener('document:click')
  closeEventsOnOutsideClick(): void {

    this.eventsOpen = false;

  }

}