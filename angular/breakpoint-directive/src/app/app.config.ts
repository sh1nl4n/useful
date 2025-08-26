import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { IBreakpointRange } from '@shared/interfaces';
import { BREAKPOINTS_TOKEN } from '@shared/tokens';
import { TBreakpointKeys } from '@shared/types';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
	providers: [
		provideZoneChangeDetection({ eventCoalescing: true }),
		provideRouter(routes),
		{
			provide: BREAKPOINTS_TOKEN,
			useValue: {
				mobile: { max: 768 },
				tablet: { min: 769, max: 1024 },
				desktop: { min: 1025 },
			} as Record<TBreakpointKeys, IBreakpointRange>,
		},
	],
};
