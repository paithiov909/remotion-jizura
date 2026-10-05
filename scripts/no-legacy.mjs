// Loaded only by routine Node tests. Catch indirect imports as well as test imports.
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier, context, nextResolve) {
  const result = nextResolve(specifier, context);
  if (result.url.includes('/legacy/jizura/')) throw new Error(`Routine package tests must not load retained reference sources: ${result.url}`);
  return result;
}});
