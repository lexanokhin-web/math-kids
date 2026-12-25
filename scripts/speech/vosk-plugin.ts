import type { Plugin } from 'vite';

/**
 * The file vosk.worker.js of @lichess-org/vosk-browser is a whole worker. This app has its own (src/speech/worker.ts) and only takes the recogniser out of it.
 * Two places there build functions from text while the app runs. The Content-Security-Policy forbids that, so they get the same functions written out.
 */
const CHANGES: [string, string][] = [
  [`      let [args, invokerFnBody] = createJsInvoker(argTypes, isClassMethodFunc, returns, isAsync);
      args.push(invokerFnBody);
      var invokerFn = newFunc(Function, args)(...closureArgs);
      return createNamedFunction(humanName, invokerFn);
`, `      return createNamedFunction(humanName, function (...given) {
        var destructors = needsDestructorStack ? [] : null;
        var self = isClassMethodFunc ? argTypes[1]["toWireType"](destructors, this) : undefined;
        var wired = argTypes.slice(2).map((type, i) => type["toWireType"](destructors, given[i]));
        var rv = isClassMethodFunc ? cppInvokerFunc(cppTargetFunc, self, ...wired) : cppInvokerFunc(cppTargetFunc, ...wired);
        if (needsDestructorStack) runDestructors(destructors);
        else for (var i = isClassMethodFunc ? 1 : 2; i < argTypes.length; ++i) {
          if (argTypes[i].destructorFunction !== null) argTypes[i].destructorFunction(i === 1 ? self : wired[i - 2]);
        }
        if (returns) return argTypes[0]["fromWireType"](rv);
      });
`],
  [`      var invokerFunction = newFunc(Function, params)(...args);
`, `      var invokerFunction = function (obj, func, destructorsRef, args) {
        var at = args, given = types.map((type) => { var value = type.readValueFromPointer(at); at += type.argPackAdvance; return value; });
        var rv = kind === 1 ? new func(...given) : kind === 0 ? func.call(obj, ...given) : func.call(...given);
        if (!retType.isVoid) return emval_returnValue(retType, destructorsRef, rv);
      };
`],
  [`new RecognizerWorker();
export {
  RecognizerWorker
};
`, `export default vosk_default;
`],
];

export const voskEngine = (): Plugin => ({
  name: 'vosk-engine',
  transform(code, id) {
    if (!/vosk-browser\/dist\/vosk\.worker\.js/.test(id)) return;
    for (const [from, to] of CHANGES) {
      if (code.split(from).length !== 2) this.error(`vosk.worker.js is not the version this was written for: ${from.trim().split('\n')[0]}`);
      code = code.replace(from, () => to);
    }
    return { code, map: null };
  },
});
