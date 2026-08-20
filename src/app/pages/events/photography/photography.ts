import {
  Component,
  ElementRef,
  ViewChild
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { PhotoGallery } from
  '../../../shared/photo-gallery/photo-gallery';


interface CapturedMemory {

  id: number;

  image: string;

  title: string;

  capturedAt: string;

}


@Component({

  selector: 'app-photography',

  standalone: true,

  imports: [
    RouterLink,
    PhotoGallery
  ],

  templateUrl:
    './photography.html',

  styleUrl:
    './photography.css'

})
export class Photography {


  /* =========================================
     VIDEO / CANVAS
  ========================================= */

  @ViewChild('captureVideo')
  captureVideo!: ElementRef<HTMLVideoElement>;

  @ViewChild('captureCanvas')
  captureCanvas!: ElementRef<HTMLCanvasElement>;


  /* =========================================
     CURRENT CAPTURE
  ========================================= */

  capturedImage:
    string | null = null;


  /* =========================================
     CAPTURED MEMORY LIST
  ========================================= */

  capturedMemories:
    CapturedMemory[] = [];


  /* =========================================
     UI STATES
  ========================================= */

  isFlashing = false;

  isCaptured = false;


  /* =========================================
     CAPTURE MOMENT
  ========================================= */

  captureMoment(): void {

    const video =
      this.captureVideo.nativeElement;

    const canvas =
      this.captureCanvas.nativeElement;


    if (
      !video.videoWidth ||
      !video.videoHeight
    ) {

      return;

    }


    /* Pause on selected moment */

    video.pause();


    /* Prepare canvas */

    canvas.width =
      video.videoWidth;

    canvas.height =
      video.videoHeight;


    const context =
      canvas.getContext('2d');


    if (!context) {

      video.play();

      return;

    }


    /* =========================================
       CAPTURE CURRENT VIDEO FRAME
    ========================================= */

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );


    const image =
      canvas.toDataURL(
        'image/jpeg',
        0.94
      );


    /* Latest captured photo */

    this.capturedImage =
      image;


    /* =========================================
       ADD TO EVENT FILM LIST
    ========================================= */

    const memoryNumber =
      this.capturedMemories.length + 1;


    const memory:
      CapturedMemory = {

      id:
        Date.now(),

      image:
        image,

      title:
        `Captured Moment ${memoryNumber}`,

      capturedAt:
        new Date()
          .toLocaleTimeString(
            [],
            {
              hour: '2-digit',
              minute: '2-digit'
            }
          )

    };


    /*
     * Add latest capture first.
     */

    this.capturedMemories =
      [
        memory,
        ...this.capturedMemories
      ];


    /* =========================================
       CAMERA FLASH
    ========================================= */

    this.isFlashing =
      true;


    setTimeout(
      () => {

        this.isFlashing =
          false;

      },
      420
    );


    /* =========================================
       SHOW CAPTURED FRAME
    ========================================= */

    this.isCaptured =
      true;


    setTimeout(
      () => {

        document
          .getElementById(
            'captured-result'
          )
          ?.scrollIntoView(
            {
              behavior:
                'smooth',

              block:
                'center'
            }
          );

      },
      450
    );

  }


  /* =========================================
     CAPTURE ANOTHER MOMENT
  ========================================= */

  captureAgain(): void {

    this.isCaptured =
      false;

    this.capturedImage =
      null;


    const video =
      this.captureVideo
        .nativeElement;


    video.play();


    setTimeout(
      () => {

        document
          .getElementById(
            'capture-experience'
          )
          ?.scrollIntoView(
            {
              behavior:
                'smooth',

              block:
                'center'
            }
          );

      },
      120
    );

  }


  /* =========================================
     DELETE CAPTURE
  ========================================= */

  deleteMemory(
    id: number
  ): void {

    this.capturedMemories =
      this.capturedMemories
        .filter(
          memory =>
            memory.id !== id
        );

  }

}