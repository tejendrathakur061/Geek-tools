declare module "js-yaml" {
  export function load(input: string, options?: any): any;
  export function dump(input: any, options?: any): string;
  export function safeLoad(input: string, options?: any): any;
  export function safeDump(input: any, options?: any): string;
  const yaml: any;
  export default yaml;
}
