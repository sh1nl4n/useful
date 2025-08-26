import { fakeAsync, tick } from '@angular/core/testing';
import { debounceCondition } from '@shared/operators';
import { of, Subject, throwError } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

describe('debounceCondition', () => {
	const condition = (value: number) => value > 10;
	const delay = 200;

	it('should emit values immediately when condition is not met', fakeAsync(() => {
		const source$ = of(5, 8, 3);
		const results: number[] = [];

		source$.pipe(debounceCondition(condition, delay)).subscribe(value => results.push(value));

		tick();
		expect(results).toEqual([5, 8, 3]);
	}));

	it('should debounce values meeting condition and emit after delay', fakeAsync(() => {
		const source$ = new Subject<number>();
		const results: number[] = [];

		source$.pipe(debounceCondition(condition, delay)).subscribe(value => results.push(value));

		source$.next(15);
		expect(results).toEqual([]);

		tick(delay - 1);
		expect(results).toEqual([]);

		tick(1);
		expect(results).toEqual([15]);
	}));

	it('should reset timeout on new condition-meeting values', fakeAsync(() => {
		const source$ = new Subject<number>();
		const results: number[] = [];

		source$.pipe(debounceCondition(condition, delay)).subscribe(value => results.push(value));

		source$.next(15);
		tick(100);

		source$.next(20);
		tick(100);
		expect(results).toEqual([]);

		tick(100);
		expect(results).toEqual([20]);
	}));

	it('should emit pending value on complete', fakeAsync(() => {
		const source$ = new Subject<number>();
		const results: number[] = [];

		source$.pipe(debounceCondition(condition, delay)).subscribe({
			next: value => results.push(value),
			complete: () => results.push(-1),
		});

		source$.next(15);
		source$.complete();

		expect(results).toEqual([15, -1]);
	}));

	it('should propagate errors immediately', fakeAsync(() => {
		const error$ = throwError(() => new Error('test error'));
		let errorReceived: any;

		error$.pipe(debounceCondition(condition, delay)).subscribe({
			error: err => (errorReceived = err),
		});

		tick();
		expect(errorReceived).toBeDefined();
		expect(errorReceived.message).toBe('test error');
	}));

	it('should cancel pending value on unsubscribe', fakeAsync(() => {
		const source$ = new Subject<number>();
		const results: number[] = [];
		const destroy$ = new Subject<void>();

		source$.pipe(debounceCondition(condition, delay), takeUntil(destroy$)).subscribe(value => results.push(value));

		source$.next(15);
		tick(100);
		destroy$.next();

		tick(delay);
		expect(results).toEqual([]);
	}));

	it('should handle mixed values (condition met and not met)', fakeAsync(() => {
		const source$ = new Subject<number>();
		const results: number[] = [];

		source$.pipe(debounceCondition(condition, delay)).subscribe(value => results.push(value));

		source$.next(15);
		tick(100);

		source$.next(5);
		tick(100);

		expect(results).toEqual([5]);

		source$.next(20);
		tick(delay);

		expect(results).toEqual([5, 20]);
	}));

	it('should handle multiple consecutive condition-meeting values', fakeAsync(() => {
		const source$ = new Subject<number>();
		const results: number[] = [];

		source$.pipe(debounceCondition(condition, delay)).subscribe(value => results.push(value));

		source$.next(11);
		tick(100);
		source$.next(12);
		tick(100);
		source$.next(13);
		tick(100);

		tick(100);
		expect(results).toEqual([13]);
	}));
});
