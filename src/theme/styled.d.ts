import 'styled-components';
import type { AppTheme } from './themes';

declare module 'styled-components' {
  // Empty on purpose: declaration merging needs an interface.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends AppTheme {}
}
