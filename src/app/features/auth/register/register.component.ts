import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  Auth,
  createUserWithEmailAndPassword,
  updateProfile,
} from '@angular/fire/auth';
import { UserService } from '../../../core/services/user.service';

@Component({
  standalone: true,
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <h2>Register</h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <input placeholder="Name" formControlName="displayName" />
      <input type="email" placeholder="Email" formControlName="email" />
      <input type="password" placeholder="Password" formControlName="password" />
      <button type="submit" [disabled]="form.invalid">Sign up</button>
    </form>
    <a routerLink="/auth/login">Back to login</a>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);

  readonly form = this.fb.group({
    displayName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  async onSubmit() {
    if (this.form.invalid) {
      return;
    }

    const { email, password, displayName } = this.form.value;

    const cred = await createUserWithEmailAndPassword(this.auth, email!, password!);
    if (displayName) {
      await updateProfile(cred.user, { displayName });
    }
    await this.userService.upsertUserProfile(cred.user);
    await this.router.navigate(['/']);
  }
}

