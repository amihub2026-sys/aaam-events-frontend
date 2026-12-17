import {Injectable,inject,signal} from '@angular/core';import {HttpClient} from '@angular/common/http';import {Router} from '@angular/router';import {environment} from '../../environments/environment';
@Injectable({providedIn:'root'})export class AdminAuthService{
 private http=inject(HttpClient);private router=inject(Router);readonly loggedIn=signal(typeof sessionStorage!=='undefined'&&!!sessionStorage.getItem('aaam_admin_token'));
 login(username:string,password:string){return this.http.post<{success:boolean;token?:string;data?:{token:string}}> (`${environment.apiUrl}/admin/auth/login`,{username,password})}
 saveToken(token:string){if(typeof sessionStorage!=='undefined')sessionStorage.setItem('aaam_admin_token',token);this.loggedIn.set(true)}
 logout(){if(typeof sessionStorage!=='undefined')sessionStorage.removeItem('aaam_admin_token');this.loggedIn.set(false);this.router.navigateByUrl('/admin/login')}
}
