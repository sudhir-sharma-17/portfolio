/**
 * withTimeout
 * Wraps any promise with a maximum timeout. If the promise does not resolve
 * within timeoutMs, it gracefully resolves with the provided fallback value.
 */
export const withTimeout = <T>(
  promise: Promise<T>,
  timeoutMs: number = 3000,
  fallback: T
): Promise<T> => {
  let timer: any;
  const timeoutPromise = new Promise<T>((resolve) => {
    timer = setTimeout(() => {
      resolve(fallback);
    }, timeoutMs);
  });

  return Promise.race([
    promise
      .then((res) => {
        clearTimeout(timer);
        return res;
      })
      .catch((err) => {
        clearTimeout(timer);
        console.warn('Network query failed, returning fallback:', err);
        return fallback;
      }),
    timeoutPromise,
  ]);
};
