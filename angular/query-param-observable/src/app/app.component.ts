import { AsyncPipe, JsonPipe } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { asyncScheduler, switchMap, timer } from 'rxjs';

import { useQueryParam } from '@shared/utils';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    AsyncPipe,
    JsonPipe,
  ],
  template: `
    @if (name$ | async; as name) {
      <h1>Hello, {{ name }}!</h1>
      <hr>
      <code>
        route.snapshot.queryParams
      </code>
      <pre>{{ route.snapshot.queryParams | json }}</pre>
    } @else {
      <h1>Name is not defined</h1>
    }
  `,
})
export class AppComponent {
  title = 'query-param-observable';

  protected readonly name$ = useQueryParam<string>('name');
  protected readonly id$ = useQueryParam<number>('id');
  protected readonly isCool$ = useQueryParam<boolean>('isCool');
  protected readonly arrayNumber$ = useQueryParam<number[]>('arrayNumber');
  protected readonly arrayString$ = useQueryParam<string[]>('arrayString');

  constructor(protected route: ActivatedRoute) {
    // update
    timer(1000, asyncScheduler).pipe(
      switchMap(() => this.id$.update(10)),
      switchMap(() => this.name$.update('Denis')),
      switchMap(() => this.isCool$.update(true)),
      switchMap(() => this.arrayNumber$.update([1, 2, 3])),
      switchMap(() => this.arrayString$.update(['a', 'b', 'c'])),
    ).subscribe(() => console.log('================================'));

    // getValue
    timer(2000, asyncScheduler).subscribe(() => {
      console.log(this.id$.getValue(), typeof this.id$.getValue());
      console.log(this.name$.getValue(), typeof this.name$.getValue());
      console.log(this.isCool$.getValue(), typeof this.isCool$.getValue());
      console.log(this.arrayNumber$.getValue(), typeof this.arrayNumber$.getValue());
      console.log(this.arrayString$.getValue(), typeof this.arrayString$.getValue());
      console.log('================================');
    });

    // reset
    timer(7500, asyncScheduler)
      .pipe(
        switchMap(() => this.id$.reset()),
        switchMap(() => this.name$.reset()),
        switchMap(() => this.isCool$.reset()),
        switchMap(() => this.arrayNumber$.reset()),
        switchMap(() => this.arrayString$.reset()),
      ).subscribe();
  }
}
