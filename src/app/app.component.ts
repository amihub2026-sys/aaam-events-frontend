import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { Navbar } from './shared/navbar/navbar';
import { Footer } from './shared/footer/footer';

@Component({selector:'app-root',standalone:true,imports:[RouterOutlet,Navbar,Footer],templateUrl:'./app.component.html',styleUrl:'./app.component.css'})
export class AppComponent {
 admin=false;
 constructor(router:Router){router.events.pipe(filter(e=>e instanceof NavigationEnd)).subscribe(()=>this.admin=router.url.startsWith('/admin'));}
}
