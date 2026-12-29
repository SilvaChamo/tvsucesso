/** O aspecto das listas do painel (o da lista das notícias), num só sítio */
export const botaoTopo = "flex h-9 items-center justify-center gap-1.5 whitespace-nowrap px-4 text-sm font-normal md:h-9 md:px-2.5 md:text-[12px] min-[1500px]:h-9 min-[1500px]:px-4 min-[1500px]:text-sm";
export const tabela =
  "w-full border-collapse text-[12px] max-[819px]:text-[11px] max-[819px]:[&_th]:!text-[12px] max-[819px]:[&_tr>*:nth-child(2)]:!pr-1 max-[819px]:[&_tr>*:nth-child(n+3)]:!px-1 min-[1500px]:text-[13px] [&_tr>*]:!px-[15px] [&_tr>*:first-child]:!pl-2.5 [&_tr>*:first-child]:!pr-1 [&_tr>*:nth-child(2)]:!pl-1 [&_tr>*:not(:nth-child(2)):not([colspan])]:w-px [&_tr>*:nth-child(n+3)]:whitespace-nowrap [&_tr>*:nth-child(n+3)]:!pl-[7px] [&_tr>*:nth-child(n+3):not(:last-child)]:!pr-[8px]";
export const cabeca = "border-b border-[#ccd0d4] bg-white text-left font-bold text-[#2c3338]";
export const coluna = "p-3 px-2 min-[1500px]:px-3 text-[13px] min-[1500px]:text-[15px]";
export const celula = "p-3 px-2 min-[1500px]:px-3 align-top text-[#50575e]";
export const linhaLista = (marcada: boolean, i: number) => `group border-b border-[#f0f0f1] hover:bg-[#f6f7f7] ${marcada ? "bg-[#eaf6fc]" : i % 2 ? "bg-[#f9f9f9]" : "bg-white"}`;
export const rodapeLista = "mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 whitespace-nowrap text-[13px] text-[#50575e]";
