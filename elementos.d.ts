// Elemento próprio que a maquete usa na transição de página
declare namespace JSX {
  interface IntrinsicElements {
    "e-page-transition": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { "preloader-type"?: string; "preloader-animation-type"?: string; class?: string; exclude?: string };
  }
}
