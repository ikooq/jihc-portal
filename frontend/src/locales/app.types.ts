import type appRu from './app.ru'

export type Widen<T> = T extends string
  ? string
  : T extends readonly string[]
    ? string[]
    : { [K in keyof T]: Widen<T[K]> }

export type AppDictionary = Widen<typeof appRu>
