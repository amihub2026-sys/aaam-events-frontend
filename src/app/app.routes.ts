import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Gallery } from './pages/gallery/gallery';
import { Packages } from './pages/packages/packages';
import { CustomizeEvent } from './pages/customize-event/customize-event';
import { Booking } from './pages/booking/booking';
import { Contact } from './pages/contact/contact';

import { WeddingTraditional } from './pages/events/wedding-traditional/wedding-traditional';
import { Celebrations } from './pages/events/celebrations/celebrations';
import { Corporate } from './pages/events/corporate/corporate';
import { SchoolCollege } from './pages/events/school-college/school-college';
import { ExhibitionFestival } from './pages/events/exhibition-festival/exhibition-festival';
import { Commercial } from './pages/events/commercial/commercial';
import { WelcomeStalls } from './pages/events/welcome-stalls/welcome-stalls';
import { WeddingStalls } from './pages/events/wedding-stalls/wedding-stalls';
import { FoodStalls } from './pages/events/food-stalls/food-stalls';
import { Entertainment } from './pages/events/entertainment/entertainment';
import { Decoration } from './pages/events/decoration/decoration';
import { EntryConcepts } from './pages/events/entry-concepts/entry-concepts';
import { Infrastructure } from './pages/events/infrastructure/infrastructure';
import { CompleteManagement } from './pages/events/complete-management/complete-management';
import { Photography } from './pages/events/photography/photography';

import { AdminLogin } from './admin/admin-login/admin-login';

import { AdminShell } from './admin/admin-shell/admin-shell';
import { Dashboard } from './admin/dashboard/dashboard';
import { PhotoManagement } from './admin/photo-management/photo-management';
import { Enquiries } from './admin/enquiries/enquiries';
import { GalleryAdmin } from './admin/gallery-admin/gallery-admin';
import { PackageAdmin } from './admin/package-admin/package-admin';
import { TestimonialAdmin } from './admin/testimonial-admin/testimonial-admin';

import { adminAuthGuard } from './core/guards/admin-auth.guard';

export const routes: Routes = [

  /* =========================
     PUBLIC ROUTES
  ========================= */

  {
    path: '',
    component: Home
  },

  {
    path: 'about',
    component: About
  },

  {
    path: 'events/wedding-traditional',
    component: WeddingTraditional
  },

  {
    path: 'events/celebrations',
    component: Celebrations
  },

  {
    path: 'events/corporate',
    component: Corporate
  },

  {
    path: 'events/school-college',
    component: SchoolCollege
  },

  {
    path: 'events/exhibition-festival',
    component: ExhibitionFestival
  },

  {
    path: 'events/commercial',
    component: Commercial
  },

  {
    path: 'events/welcome-stalls',
    component: WelcomeStalls
  },

  {
    path: 'events/wedding-stalls',
    component: WeddingStalls
  },

  {
    path: 'events/food-stalls',
    component: FoodStalls
  },

  {
    path: 'events/entertainment',
    component: Entertainment
  },

  {
    path: 'events/decoration',
    component: Decoration
  },

  {
    path: 'events/entry-concepts',
    component: EntryConcepts
  },

  {
    path: 'events/infrastructure',
    component: Infrastructure
  },

  {
    path: 'events/complete-management',
    component: CompleteManagement
  },

  {
    path: 'events/photography',
    component: Photography
  },

  {
    path: 'gallery',
    component: Gallery
  },

  {
    path: 'packages',
    component: Packages
  },

  {
    path: 'customize-event',
    component: CustomizeEvent
  },

  {
    path: 'booking',
    component: Booking
  },

  {
    path: 'contact',
    component: Contact
  },

  /* =========================
     ADMIN LOGIN
  ========================= */

  {
    path: 'admin/login',
    component: AdminLogin
  },

  /* =========================
     PROTECTED ADMIN ROUTES
  ========================= */

  {
    path: 'admin',
    component: AdminShell,
    canActivate: [adminAuthGuard],

    children: [

      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },

      {
        path: 'dashboard',
        component: Dashboard
      },

      {
        path: 'home',
        component: PhotoManagement,
        data: {
          section: 'HOME'
        }
      },

      {
        path: 'about',
        component: PhotoManagement,
        data: {
          section: 'ABOUT'
        }
      },

      {
        path: 'events',
        component: PhotoManagement,
        data: {
          section: 'EVENT'
        }
      },

      {
        path: 'gallery',
        component: GalleryAdmin
      },

      {
        path: 'packages',
        component: PackageAdmin
      },

      {
        path: 'testimonials',
        component: TestimonialAdmin
      },

      {
        path: 'enquiries',
        component: Enquiries
      }

    ]
  },

  /* =========================
     FALLBACK
  ========================= */

  {
    path: '**',
    redirectTo: ''
  }

];