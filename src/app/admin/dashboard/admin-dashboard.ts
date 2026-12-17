import {Component,inject,signal,OnInit} from '@angular/core';import {RouterLink} from '@angular/router';import {CmsApi} from '../../core/services/cms-api.service';
@Component({selector:'app-admin-dashboard',standalone:true,imports:[RouterLink],templateUrl:'./admin-dashboard.html',styleUrls:['./admin-dashboard.css','./admin-dashboard.responsive.css']})export class AdminDashboard implements OnInit{
 readonly api=inject(CmsApi);readonly metrics=signal<Record<string,number>>({});readonly warning=signal('');ngOnInit(){this.api.adminList<{key:string;value:number}>('dashboard/metrics').subscribe({next:d=>this.metrics.set(Object.fromEntries(d.map(x=>[x.key,x.value]))),error:()=>this.warning.set('Dashboard API is not available yet.')})}
 readonly cards=[['Events','events'],['New Enquiries','enquiries'],['Follow-ups Due','followups'],['Confirmed Bookings','bookings'],['Clients','clients'],['Testimonials','testimonials']];
}
