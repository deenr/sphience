import { Component } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DemoDbService } from '@core/services/api/local/demo-db.service';
import { LocalStorageService } from '@core/services/local-storage.service';
import { SVG_ICONS as svgIcons } from './svg-icons.generated';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  public constructor(
    private readonly iconRegistry: MatIconRegistry,
    private readonly domSanitizer: DomSanitizer,
    private readonly db: DemoDbService,
    private readonly localStorageService: LocalStorageService
  ) {
    svgIcons.forEach((icon: { name: string; path: string }) => {
      this.iconRegistry.addSvgIcon(icon.name, this.domSanitizer.bypassSecurityTrustResourceUrl(icon.path));
    });
  }

  public resetDemo(): void {
    if (confirm('Throw away your changes and start again with the original demo data?')) {
      this.db.reset();
      this.localStorageService.removeItem(LocalStorageService.USER_ID);
      this.localStorageService.removeItem(LocalStorageService.USER_ROLE);
      window.location.assign('/');
    }
  }
}
