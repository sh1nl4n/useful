import { Component } from '@angular/core';

import { BreakpointDirective } from '@shared/directives';

@Component({
	selector: 'app-root',
	imports: [BreakpointDirective],
	templateUrl: './app.component.html',
	styleUrl: './app.component.css',
})
export class AppComponent {
	title = 'breakpoint-directive';
}
