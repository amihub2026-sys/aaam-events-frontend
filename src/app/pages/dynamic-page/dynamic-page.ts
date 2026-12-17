import {Component,OnInit,inject,signal} from '@angular/core';import {ActivatedRoute} from '@angular/router';import {CmsApi} from '../../core/services/cms-api.service';import {LanguageService} from '../../core/services/language.service';import {CmsPage} from '../../core/models/cms.models';import {SectionRenderer} from '../../shared/section-renderer/section-renderer';
@Component({selector:'app-dynamic-page',standalone:true,imports:[SectionRenderer],templateUrl:'./dynamic-page.html',styleUrls:['./dynamic-page.css','./dynamic-page.responsive.css']})export class DynamicPage implements OnInit{
 readonly route=inject(ActivatedRoute);pageKey='about';readonly api=inject(CmsApi);readonly lang=inject(LanguageService);readonly page=signal<CmsPage|null>(null);readonly status=signal('');
 ngOnInit(){this.pageKey=this.route.snapshot.data['pageKey']||'about';this.api.page(this.pageKey).subscribe({next:p=>this.page.set(p),error:()=>this.status.set('This page is not published yet.')})}
}
