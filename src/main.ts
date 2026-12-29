import { registerLocaleData } from '@angular/common';
import localeEnIn from '@angular/common/locales/en-IN';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';
registerLocaleData(localeEnIn);
bootstrapApplication(AppComponent, { providers: [provideHttpClient()] }).catch(console.error);

