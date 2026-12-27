import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AUTHENTICATION, Authentication } from '@core/services/api/authentication/authentication.interface';
import { DEMO_CREDENTIALS } from '@core/services/api/local/demo-credentials';
import { DialogType } from '@shared/components/stacked-left-dialog/dialog-type.enum';
import { StackedLeftDialogComponent } from '@shared/components/stacked-left-dialog/stacked-left-dialog.component';
import { finalize, take } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  public loginForm: FormGroup<{
    email: FormControl<string>;
    password: FormControl<string>;
    remember: FormControl<boolean>;
  }> = new FormGroup({
    email: new FormControl(DEMO_CREDENTIALS.email, [Validators.required, Validators.email]),
    password: new FormControl(DEMO_CREDENTIALS.password, Validators.required),
    remember: new FormControl({ value: null, disabled: true })
  });
  public loadingLogin = false;

  public constructor(
    @Inject(AUTHENTICATION) private readonly authentication: Authentication,
    private readonly dialog: MatDialog,
    private readonly router: Router
  ) {}

  public ngOnInit(): void {
    this.loginForm.valueChanges.subscribe(() => {
      if (this.loginForm.controls.email.hasError('invalid')) {
        this.loginForm.controls.email.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  public login(): void {
    if (this.loginForm.valid) {
      this.loadingLogin = true;
      this.authentication
        .signIn(this.loginForm.value.email, this.loginForm.value.password)
        .pipe(
          take(1),
          finalize(() => (this.loadingLogin = false))
        )
        .subscribe({
          next: () => this.router.navigate(['/admin']),
          error: () => {
            this.loginForm.controls.email.setErrors({ invalid: true });
            this.loginForm.controls.email.markAsTouched();
          }
        });
    }
  }

  public googleLogin(): void {
    this.openDashboard();
  }

  private openDashboard(): void {
    this.dialog.open(StackedLeftDialogComponent, {
      width: '400px',
      data: {
        type: DialogType.WARNING,
        icon: 'lock',
        title: 'Log in with Google not available',
        description: 'Logging in with Google will soon be available, making sign-in even more convenient for you.'
      }
    });
  }
}
