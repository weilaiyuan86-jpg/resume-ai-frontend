/**
 * i18n 类型声明
 * i18n Type Declarations
 */

import 'react-i18next';
import type en from './locales/en';

type Resources = typeof en;

declare module 'react-i18next' {
  interface CustomTypeOptions {
    resources: Resources;
  }
}
