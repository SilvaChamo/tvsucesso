/** Popup escuro do projecto, em vez do prompt() e do confirm() do navegador. Devolve null se for cancelado */
export function popup(titulo: string, valor?: string, ok = "Guardar", cancelar = true): Promise<string | null> {
  return new Promise((resolver) => {
    const d = document.createElement("dialog");
    d.className = "popup-escuro";
    const f = document.createElement("form");
    f.method = "dialog";
    const h = document.createElement("h3");
    h.textContent = titulo;
    const campo = document.createElement("input");
    campo.value = valor ?? "";
    campo.hidden = valor === undefined;
    campo.setAttribute("aria-label", titulo);
    const botoes = document.createElement("div");
    const nao = document.createElement("button");
    nao.value = "";
    nao.textContent = "Cancelar";
    const sim = document.createElement("button");
    sim.value = "ok";
    sim.textContent = ok;
    // O Enter no campo carrega no primeiro botão do documento: o de confirmar (a ordem visual inverte-se no CSS)
    botoes.append(sim);
    if (cancelar) botoes.append(nao);
    f.append(h, campo, botoes);
    d.append(f);
    d.onclose = () => {
      d.remove();
      resolver(d.returnValue === "ok" ? campo.value : null);
    };
    document.body.append(d);
    d.showModal();
  });
}

/** Popup escuro só com uma mensagem, em vez do alert() do navegador */
export const aviso = (mensagem: string) => popup(mensagem.replace(/\.$/, ""), undefined, "Fechar", false);
