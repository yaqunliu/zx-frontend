// src/utils/polyfills.ts
// Object.hasOwn polyfill for WeChat mini-program WebView
if (typeof Object.hasOwn !== 'function') {
  Object.hasOwn = function (obj: object, prop: string | symbol): boolean {
    return Object.prototype.hasOwnProperty.call(obj, prop);
  };
}