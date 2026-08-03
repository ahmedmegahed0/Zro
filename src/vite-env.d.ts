/// <reference types="vite/client" />

// Allow CSS side-effect imports
declare module '*.css' {
  const styles: { [className: string]: string };
  export default styles;
}
