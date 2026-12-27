import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { APP_INITIALIZER, NgModule, Optional, SkipSelf } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { TranslatePipe } from '@shared/pipes/translate/translate.pipe';
import { ARTICLES } from './services/api/articles/articles.interface';
import { AUTHENTICATION } from './services/api/authentication/authentication.interface';
import { IMAGES } from './services/api/images/images.interface';
import { DemoDbService } from './services/api/local/demo-db.service';
import { LocalArticlesService } from './services/api/local/local-articles.service';
import { LocalAuthenticationService } from './services/api/local/local-authentication.service';
import { LocalImagesService } from './services/api/local/local-images.service';
import { LocalUsersService } from './services/api/local/local-users.service';
import { USERS } from './services/api/users/users.interface';

@NgModule({
  imports: [CommonModule, HttpClientModule, BrowserAnimationsModule],
  providers: [
    { provide: APP_INITIALIZER, useFactory: (db: DemoDbService) => () => db.init(), deps: [DemoDbService], multi: true },
    { provide: AUTHENTICATION, useClass: LocalAuthenticationService },
    { provide: ARTICLES, useClass: LocalArticlesService },
    { provide: IMAGES, useClass: LocalImagesService },
    { provide: USERS, useClass: LocalUsersService },
    TranslatePipe
  ]
})
export class CoreModule {
  public constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule is already loaded. Import it in the AppModule only');
    }
  }
}
