import { MonoTypeOperatorFunction, Observable } from 'rxjs';

function debounceCondition<T>(condition: (value: T) => boolean, delay: number): MonoTypeOperatorFunction<T> {
	return (source: Observable<T>) =>
		new Observable<T>(subscriber => {
			let timeout: ReturnType<typeof setTimeout> | null = null;
			let pendingValue: T | null = null;

			const clearPending = () => {
				if (timeout !== null) {
					clearTimeout(timeout);
					timeout = null;
				}
				pendingValue = null;
			};

			const subscription = source.subscribe({
				next: value => {
					if (condition(value)) {
						clearPending();
						pendingValue = value;
						timeout = setTimeout(() => {
							if (pendingValue !== null) {
								subscriber.next(pendingValue);
							}
							clearPending();
						}, delay);
					} else {
						clearPending();
						subscriber.next(value);
					}
				},
				error: err => subscriber.error(err),
				complete: () => {
					if (timeout !== null && pendingValue !== null) {
						subscriber.next(pendingValue);
					}
					subscriber.complete();
				},
			});

			return () => {
				subscription.unsubscribe();
				clearPending();
			};
		});
}

export { debounceCondition };
