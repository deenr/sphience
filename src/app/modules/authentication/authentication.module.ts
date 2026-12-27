import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressButtonComponent } from '@shared/components/progress-button/progress-button.component';
import { HasErrorDirective } from '@shared/directives/has-error/has-error.directive';
import { AuthenticationRoutingModule } from './authentication.routes';
import { AuthenticationComponent } from './layouts/authentication/authentication.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';

@NgModule({
  declarations: [AuthenticationComponent, LoginComponent, RegisterComponent],
  imports: [
    CommonModule,
    MatButtonModule,
    AuthenticationRoutingModule,
    ProgressButtonComponent,
    MatIconModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    HasErrorDirective
  ]
})
export class AuthenticationModule {}
