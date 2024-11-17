import { Directive, HostListener, output } from '@angular/core';
import { ActionSheetController } from '@ionic/angular/standalone';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { LoggerService } from '@core/logger/logger.service';
import { CapacitorException } from '@capacitor/core';

export interface Image {
  formData: FormData;
  sourceUrl: string;
}

@Directive({
  selector: '[appUploadImage]',
  standalone: true,
})
export class UploadImageDirective {
  public selectedImage = output<Image>();

  constructor(
    private actionSheetCtrl: ActionSheetController,
    private logger: LoggerService
  ) {}

  @HostListener('click')
  public async onClick(): Promise<void> {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Select Image Source',
      buttons: [
        {
          text: 'Take a Picture',
          handler: () => this.takePicture(),
        },
        {
          text: 'Select from Gallery',
          handler: () => this.selectFromGallery(),
        },
        {
          text: 'Cancel',
          role: 'cancel',
        },
      ],
    });

    await actionSheet.present();
  }

  private async getPhoto(source: CameraSource): Promise<void> {
    try {
      const image: Photo = await Camera.getPhoto({
        quality: 100,
        resultType: CameraResultType.Base64,
        source,
      });

      if (image.base64String) {
        this.selectedImage.emit({
          formData: this.createFormData(image.base64String, image.format),
          sourceUrl: URL.createObjectURL(this.base64ToBlob(image.base64String, image.format)),
        });
      }
    } catch (error) {
      if (error instanceof CapacitorException && error.message === `User cancelled ${source} app`) {
        return;
      }

      this.logger.error(`Error taking picture (${source})`, error);
    }
  }

  private async takePicture(): Promise<void> {
    void this.getPhoto(CameraSource.Camera);
  }

  private async selectFromGallery(): Promise<void> {
    void this.getPhoto(CameraSource.Photos);
  }

  private createFormData(imageBase64: string, format: string): FormData {
    const formData = new FormData();
    const contentType = `image/${format}`;
    const blob = this.base64ToBlob(imageBase64, contentType);
    formData.append('file', blob, `${new Date().getTime()}.${format}`);
    return formData;
  }

  private base64ToBlob(base64: string, contentType: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
    return new Blob([new Uint8Array(byteNumbers)], { type: contentType });
  }
}
