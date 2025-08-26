import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, distinctUntilKeyChanged, map, Observable, share } from 'rxjs';

type TQueryParam = string | number | boolean | undefined | null;
type TQueryParamArray = Extract<TQueryParam, string | number | boolean | undefined | null>[];

/**
 * Класс для работы с query-параметрами маршрута
 * */
class QueryParam<T extends TQueryParam | TQueryParamArray> extends Observable<T> {
	readonly #paramValue$: Observable<T>;

	constructor(
		private readonly paramKey: string,
		private readonly activatedRoute: ActivatedRoute,
		private readonly router: Router
	) {
		super(subscriber => {
			const subscription = this.#paramValue$.subscribe(subscriber);

			return () => subscription.unsubscribe(); // teardown-logic
		});

		this.#paramValue$ = this.activatedRoute.queryParams.pipe(
			distinctUntilKeyChanged(this.paramKey),
			map(() => this.getValue()),
			share({
				connector: () => new BehaviorSubject(this.getValue()),
				resetOnRefCountZero: true,
			})
		);
	}

	/**
	 * @description Получение текущего состояния параметра. Всегда будет пытаться сделать type-cast к типу T
	 * @example
	 * ```ts
	 * protected readonly name$ = useQueryParam<string>('name');
	 * constructor() {
	 *   timer(2000, asyncScheduler).subscribe(() => {
	 *     console.log(this.name$.getValue()) // Output: "Denis"
	 *   })
	 * }
	 * ```
	 * */
	public getValue(): T {
		const value = this.activatedRoute.snapshot.queryParams[this.paramKey];

		if (value === undefined) {
			return undefined as T;
		}

		if (typeof value === 'string') {
			return this.#typeCast(value);
		}

		if (Array.isArray(value)) {
			return value.map(item => this.#typeCast(item as string)) as unknown as T;
		}

		return value as T;
	}

	#typeCast(value: string): T {
		const num = Number(value);
		if (!isNaN(num)) {
			return num as T;
		}
		if (value.toLowerCase() === 'true') return true as T;
		if (value.toLowerCase() === 'false') return false as T;
		return value as T;
	}

	/**
	 * @description Обновление текущего значения
	 * @example
	 * ```ts
	 *    protected readonly name$ = useQueryParam<string>('name');
	 *    constructor() {
	 *      timer(2000, asyncScheduler).subscribe(() => {
	 *        console.log(document.location.href); // "http://localhost:4200/?name=Denis"
	 *        console.log(this.name$.getValue()) // "Denis"
	 *        this.name$.update('Anton').then(() => {
	 *          console.log(document.location.href); // "http://localhost:4200/?name=Anton"
	 *          console.log(this.name$.getValue()) // "Anton"
	 *        });
	 *      })
	 *    }
	 * ```
	 * */
	public update(value: T): Promise<boolean> {
		return this.router.navigate([], {
			queryParams: { [this.paramKey]: value },
			queryParamsHandling: 'merge',
		});
	}

	/**
	 * @description Сброс текущего значения, т.е. параметр будет удален из URL.
	 * @example
	 * ```ts
	 *    protected readonly name$ = useQueryParam<string>('name');
	 *    constructor() {
	 *      timer(2000, asyncScheduler).subscribe(() => {
	 *        console.log(document.location.href); // "http://localhost:4200/?name=Denis"
	 *        console.log(this.name$.getValue()) // "Denis"
	 *        this.name$.reset().then(() => {
	 *          console.log(document.location.href); // "http://localhost:4200"
	 *          console.log(this.name$.getValue()) // undefined
	 *        });
	 *      })
	 *    }
	 * ```
	 * */
	public reset(): Promise<boolean> {
		return this.router.navigate([], {
			queryParams: { [this.paramKey]: null },
			queryParamsHandling: 'merge',
		});
	}
}

/**
 * @description Hook для работы с query-параметрами
 * @example
 * ```ts
 *  protected readonly name$ = useQueryParam<string>('name');
 *
 *  constructor() {
 *   this.name$.subscribe(value => console.log(value));
 *  }
 * ```
 * */
export function useQueryParam<T extends TQueryParam | TQueryParamArray>(paramKey: string): QueryParam<T> {
	return new QueryParam(paramKey, inject(ActivatedRoute), inject(Router));
}
