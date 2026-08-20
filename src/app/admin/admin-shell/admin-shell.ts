import { Component } from '@angular/core';

import {
  Router,
  RouterLink,
  RouterOutlet
} from '@angular/router';

import {
  AuthService
} from '../../core/services/auth.service';


@Component({
  selector: 'app-admin-shell',

  standalone: true,

  imports: [
    RouterLink,
    RouterOutlet
  ],

  templateUrl: './admin-shell.html',

  styleUrl: './admin-shell.css'
})
export class AdminShell {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}


  logout(): void {

    this.auth.logout();

    this.router.navigate(
      ['/admin/login']
    );

  }

}