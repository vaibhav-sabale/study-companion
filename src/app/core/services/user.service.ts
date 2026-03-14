import { inject, Injectable, computed, signal } from '@angular/core';
import { Auth, authState, User } from '@angular/fire/auth';
import {
  doc,
  docData,
  Firestore,
  setDoc,
} from '@angular/fire/firestore';
import { from, Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  createdAt: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);

  readonly firebaseUser$ = authState(this.auth);

  readonly profile$: Observable<UserProfile | null> = this.firebaseUser$.pipe(
    switchMap((user: User | null) => {
      if (!user) {
        return from([null]);
      }

      const ref = doc(this.firestore, 'users', user.uid);
      return docData(ref, { idField: 'uid' }) as Observable<UserProfile>;
    })
  );

  readonly isLoggedIn = computed(() => !!this._currentUser());

  private readonly _currentUser = signal<User | null>(null);

  constructor() {
    this.firebaseUser$.subscribe(user => this._currentUser.set(user));
  }

  upsertUserProfile(user: User): Promise<void> {
    const ref = doc(this.firestore, 'users', user.uid);
    const profile: UserProfile = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      createdAt: Date.now(),
    };
    return setDoc(ref, profile, { merge: true });
  }
}

