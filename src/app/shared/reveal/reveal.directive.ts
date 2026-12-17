import {Directive,ElementRef,AfterViewInit,OnDestroy,inject} from '@angular/core';
@Directive({selector:'[appReveal]',standalone:true})export class RevealDirective implements AfterViewInit,OnDestroy{
 private host=inject(ElementRef<HTMLElement>);private observer?:IntersectionObserver;
 ngAfterViewInit(){if(typeof IntersectionObserver==='undefined'){this.host.nativeElement.classList.add('is-visible');return;}this.host.nativeElement.classList.add('fade-reveal');this.observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');this.observer?.unobserve(entry.target)}},{threshold:.12});this.observer.observe(this.host.nativeElement)}
 ngOnDestroy(){this.observer?.disconnect()}
}
