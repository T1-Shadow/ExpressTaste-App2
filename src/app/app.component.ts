import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { SplashScreen } from '@capacitor/splash-screen';
import { Keyboard } from '@capacitor/keyboard';
import { ScreenOrientation } from '@capacitor/screen-orientation';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  constructor(private platform: Platform) {
    this.initializeApp();
    ScreenOrientation.lock({ orientation: 'landscape' });
  }

  async initializeApp() {
    await this.platform.ready();

    await SplashScreen.show({
      showDuration: 2000,
      autoHide: true,
    });

    Keyboard.setScroll({ isDisabled: true });
  }
}