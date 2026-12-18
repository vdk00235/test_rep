// Fail if a production build ever reintroduces a browser automation dependency.
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/^(?:playwright(?:-core)?(?:\/|$)|@playwright\/)/.test(specifier)) {
      throw new Error(`Production build attempted to load browser tooling: ${specifier}`);
    }
    return nextResolve(specifier, context);
  },
});
