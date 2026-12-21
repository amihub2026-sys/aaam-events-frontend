import { Routes } from "@angular/router";
import { Home } from "./pages/home/home";
import { DynamicPage } from "./pages/dynamic-page/dynamic-page";
import { EventsList } from "./pages/events-list/events-list";
import { EventDetail } from "./pages/event-detail/event-detail";
import { CategoryDetail } from "./pages/category-detail/category-detail";
import { MediaPage } from "./pages/media-page/media-page";
import { PackagesPage } from "./pages/packages-page/packages-page";
import { PlanEvent } from "./pages/plan-event/plan-event";
import { AdminLogin } from "./admin/login/admin-login";
import { AdminLayout } from "./admin/layout/admin-layout";
import { AdminDashboard } from "./admin/dashboard/admin-dashboard";
import { PageBuilder } from "./admin/page-builder/page-builder";
import { EventsManager } from "./admin/events-manager/events-manager";
import { CategoriesManager } from "./admin/categories-manager/categories-manager";
import { ResourceManager } from "./admin/resource-manager/resource-manager";
import { SpinManager } from "./admin/spin-manager/spin-manager";
import { adminGuard } from "./admin/auth-guard";
export const routes: Routes = [
  { path: "", component: Home, title: "AAAM EVENTS | Madurai" },
  {
    path: "about",
    component: DynamicPage,
    data: { pageKey: "about" },
    title: "About AAAM EVENTS",
  },
  { path: "events", component: EventsList, title: "Events | AAAM EVENTS" },
  { path: "events/:slug/category/:nodeSlug", component: CategoryDetail },
  { path: "events/:slug", component: EventDetail },
  { path: "gallery", component: MediaPage },
  { path: "packages", component: PackagesPage },
  { path: "plan-your-event", component: PlanEvent },
  { path: "contact", component: DynamicPage, data: { pageKey: "contact" } },
  { path: "admin/login", component: AdminLogin },
  {
    path: "admin",
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: "", pathMatch: "full", redirectTo: "dashboard" },
      { path: "dashboard", component: AdminDashboard },
      { path: "pages", component: PageBuilder },
      { path: "events", component: EventsManager },
      { path: "events/:eventId/categories", component: CategoriesManager },
      { path: "spin", component: SpinManager },
      {
        path: "media",
        component: ResourceManager,
        data: { resource: "media" },
      },
      {
        path: "packages",
        component: ResourceManager,
        data: { resource: "packages" },
      },
      {
        path: "testimonials",
        component: ResourceManager,
        data: { resource: "testimonials" },
      },
      {
        path: "clients",
        component: ResourceManager,
        data: { resource: "clients" },
      },
      {
        path: "enquiries",
        component: ResourceManager,
        data: { resource: "enquiries" },
      },
      {
        path: "bookings",
        component: ResourceManager,
        data: { resource: "bookings" },
      },
      {
        path: "follow-ups",
        component: ResourceManager,
        data: { resource: "follow-ups" },
      },
      {
        path: "users",
        component: ResourceManager,
        data: { resource: "users" },
      },
      {
        path: "settings",
        component: ResourceManager,
        data: { resource: "settings" },
      },
    ],
  },
  { path: "**", redirectTo: "" },
];
