import { afterNextRender, DestroyRef, Directive, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IBreakpointRange } from '@shared/interfaces';
import { BREAKPOINTS_TOKEN } from '@shared/tokens';
import { TBreakpointKeys } from '@shared/types';
import { fromEvent, debounceTime } from 'rxjs';

@Directive({
	selector: '[breakpoint]',
})
export class BreakpointDirective {
	//DI
	readonly #templateRef = inject<TemplateRef<any>>(TemplateRef);
	readonly #viewContainer = inject<ViewContainerRef>(ViewContainerRef);
	readonly #destroyRef = inject<DestroyRef>(DestroyRef);
	readonly #breakpoints = inject<Record<string, IBreakpointRange>>(BREAKPOINTS_TOKEN, { optional: true }) ?? {
		mobile: { max: 768 },
		tablet: { min: 769, max: 1024 },
		desktop: { min: 1025 },
	};

	//INPUTS
	public readonly breakpoint$$ = input<TBreakpointKeys>('desktop', {
		alias: 'breakpoint',
	});

	//STATE
	#isShowing = false;

	//LIFECYCLES
	constructor() {
		afterNextRender(() => {
			this.#updateView();

			fromEvent(window, 'resize')
				.pipe(debounceTime(100), takeUntilDestroyed(this.#destroyRef))
				.subscribe(() => {
					this.#updateView();
				});
		});
	}

	//PRIVATE
	#updateView(): void {
		const width = window.innerWidth;
		const range = this.#breakpoints[this.breakpoint$$()] ?? this.#breakpoints[0];

		let shouldShow = true;
		if ((range.min !== undefined && width < range.min) || (range.max !== undefined && width > range.max)) {
			shouldShow = false;
		}

		if (shouldShow && !this.#isShowing) {
			this.#viewContainer.createEmbeddedView(this.#templateRef);
			this.#isShowing = true;
		} else if (!shouldShow && this.#isShowing) {
			this.#viewContainer.clear();
			this.#isShowing = false;
		}
	}
}
