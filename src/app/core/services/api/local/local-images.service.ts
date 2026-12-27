import { Injectable } from '@angular/core';
import { Observable, forkJoin, from, map, of, switchMap } from 'rxjs';
import { Images } from '../images/images.interface';
import { DemoDbService } from './demo-db.service';

/** Uploads are scaled down and kept in local storage, which only holds a few megabytes. */
@Injectable({
  providedIn: 'root'
})
export class LocalImagesService implements Images {
  private readonly MAX_SIZE = 1200;

  public constructor(private readonly db: DemoDbService) {}

  public uploadSingleImage(image: File): Observable<string> {
    return from(this.toDataUrl(image)).pipe(
      switchMap((dataUrl) =>
        this.db.mutate((data) => {
          data.images = { ...data.images, [image.name]: dataUrl };
          return dataUrl;
        })
      )
    );
  }

  public uploadMultipleImages(images: File[]): Observable<string[]> {
    return images.length ? forkJoin(images.map((image) => this.uploadSingleImage(image))).pipe(map((urls) => urls)) : of([]);
  }

  public getPublicImageUrl(imageName: string): string {
    return this.db.snapshot.images?.[imageName] ?? `assets/image/${imageName}`;
  }

  private async toDataUrl(file: File): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, this.MAX_SIZE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    return canvas.toDataURL('image/webp', 0.8);
  }
}
