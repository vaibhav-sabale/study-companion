import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, fromEvent, merge } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class OfflineService {
  private readonly isOnline$ = new BehaviorSubject<boolean>(navigator.onLine);

  constructor() {
    merge(
      fromEvent(window, 'online'),
      fromEvent(window, 'offline'),
    )
      .pipe(
        debounceTime(100),
        map(() => navigator.onLine),
      )
      .subscribe(isOnline => this.isOnline$.next(isOnline));
  }

  getOnlineStatus(): Observable<boolean> {
    return this.isOnline$.asObservable();
  }

  isOnline(): boolean {
    return this.isOnline$.value;
  }
}
