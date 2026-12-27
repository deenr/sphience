import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DialogType } from '@shared/components/stacked-left-dialog/dialog-type.enum';
import { StackedLeftDialogComponent } from '@shared/components/stacked-left-dialog/stacked-left-dialog.component';
import { SkeletonType } from '@shared/directives/skeleton/skeleton-type.enum';
import { PasswordMatchValidator } from '@shared/helper/validator/password-match-validator';
import { combineLatest, startWith } from 'rxjs';

@Component({
  selector: 'app-settings-password',
  templateUrl: './settings-password.component.html',
  styleUrls: ['./settings-password.component.scss']
})
export class SettingsPasswordComponent implements OnInit {
  @Input() public isMobile: boolean;
  @Input() public passwordForm: FormGroup<{
    currentPassword: FormControl<string>;
    newPassword: FormControl<string>;
    confirmNewPassword: FormControl<string>;
  }>;
  public savingPassword: boolean;

  public SkeletonType = SkeletonType;

  public constructor(private readonly dialog: MatDialog) {}

  public ngOnInit(): void {
    combineLatest([this.passwordForm.controls.currentPassword.valueChanges.pipe(startWith(null)), this.passwordForm.controls.newPassword.valueChanges.pipe(startWith(null))]).subscribe(
      ([currentPassword, newPassword]: [string, string]) => {
        if (currentPassword && newPassword && newPassword.length >= 8) {
          this.passwordForm.controls.confirmNewPassword.setValidators([Validators.required, PasswordMatchValidator.createValidator(this.passwordForm.controls.newPassword)]);
        } else if (currentPassword) {
          this.passwordForm.controls.newPassword.setValidators([Validators.required, Validators.minLength(8)]);
        } else {
          this.passwordForm.controls.newPassword.setValidators(Validators.required);
          this.passwordForm.controls.confirmNewPassword.setValidators(Validators.required);
        }

        this.passwordForm.controls.newPassword.updateValueAndValidity({ emitEvent: false });
        this.passwordForm.controls.confirmNewPassword.updateValueAndValidity({ emitEvent: false });
      }
    );
  }

  public savePassword(): void {
    this.dialog.open(StackedLeftDialogComponent, {
      width: '400px',
      data: {
        type: DialogType.WARNING,
        icon: 'lock',
        title: 'Not available in the demo',
        description: 'The demo account is shared, so its password cannot be changed.'
      }
    });
    this.passwordForm.reset();
  }
}
