export function createClassFromType<T>(defaultValues?: T): new () => T {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return class {
    constructor() {
      Object.assign(this, defaultValues);
    }
  } as any;
}
