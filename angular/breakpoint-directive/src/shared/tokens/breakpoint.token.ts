import { InjectionToken } from '@angular/core';
import { IBreakpointRange } from '@shared/interfaces';
import { TBreakpointKeys } from '@shared/types';

export const BREAKPOINTS_TOKEN = new InjectionToken<Record<TBreakpointKeys, IBreakpointRange>>('BREAKPOINTS_TOKEN');
