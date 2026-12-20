/** Same keys as `T`, every leaf a string; keeps the languages in step */
export type Messages<T> = {
  [K in keyof T]: T[K] extends string ? string : Messages<T[K]>;
};
