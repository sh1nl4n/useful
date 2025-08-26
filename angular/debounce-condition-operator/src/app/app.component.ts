import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceCondition } from '@shared/operators';

@Component({
	selector: 'app-root',
	templateUrl: './app.component.html',
	styleUrl: './app.component.css',
	imports: [ReactiveFormsModule],
})
export class AppComponent {
	title = 'debounce-condition-operator';

	protected formControl = new FormControl<string>('hello', { nonNullable: true });

	constructor() {
		this.formControl.valueChanges
			.pipe(
				debounceCondition(value => {
					if (value.length > 10) return true;

					return false;
				}, 500)
			)
			.subscribe(value => console.warn(value));
	}
}
