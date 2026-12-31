// Gerado a partir do original: chat de denúncias e janela da newsletter
/* eslint-disable @next/next/no-img-element */
import "./Flutuantes.css";

export default function Flutuantes() {
  return (
    <>
<div className={"tvsg-chat-root"} data-tvsg-chat={""}>
{" "}
{" "}
<div className={"tvsg-chat-backdrop"} data-chat-backdrop={""} hidden aria-hidden={"true"}>
</div>
{" "}
{" "}
<div className={"tvsg-chat-teaser"} data-chat-teaser={""} hidden>
{" "}
<button type={"button"} className={"tvsg-chat-teaser-body"} data-chat-open-trigger={""}>
{" "}
<span className={"tvsg-chat-teaser-dot"} aria-hidden={"true"}>
</span>
{" "}
<span>
{"Tem uma denúncia ou mensagem? Fale connosco"}
</span>
{" "}
</button>
{" "}
<button type={"button"} className={"tvsg-chat-teaser-close"} data-chat-teaser-dismiss={""} aria-label={"Dispensar aviso"}>
{"×"}
</button>
{" "}
</div>
{" "}
{" "}
<button type={"button"} className={"tvsg-chat-launcher"} data-chat-toggle={""} aria-expanded={"false"} aria-controls={"tvsg-chat-panel"} aria-label={"Abrir chat e denúncias TV Sucesso"}>
{" "}
<span className={"tvsg-chat-launcher-badge"} aria-hidden={"true"}>
{" "}
<span className={"tvsg-chat-launcher-ico is-open"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"21"} height={"21"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.1"} strokeLinecap={"round"} strokeLinejoin={"round"}>
<path d={"M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"} />
</svg>
{" "}
</span>
{" "}
<span className={"tvsg-chat-launcher-ico is-close"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"21"} height={"21"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
<line x1={"18"} y1={"6"} x2={"6"} y2={"18"} />
<line x1={"6"} y1={"6"} x2={"18"} y2={"18"} />
</svg>
{" "}
</span>
{" "}
<span className={"tvsg-chat-online-dot"}>
</span>
{" "}
</span>
{" "}
<span className={"tvsg-chat-launcher-copy"}>
{" "}
<span className={"tvsg-chat-launcher-title"}>
{"Denúncias & Chat"}
</span>
{" "}
<span className={"tvsg-chat-launcher-sub"}>
{"Redação TV Sucesso"}
</span>
{" "}
</span>
{" "}
</button>
{" "}
{" "}
<section id={"tvsg-chat-panel"} className={"tvsg-chat-panel"} role={"dialog"} aria-modal={"false"} aria-labelledby={"tvsg-chat-heading"} hidden>
{" "}
{" "}
<header className={"tvsg-chat-header"}>
{" "}
<div className={"tvsg-chat-brand"}>
{" "}
<div className={"tvsg-chat-avatar-wrap"}>
{" "}
<img className={"tvsg-chat-logo"} src={"/original/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n-150x150.webp"} alt={"TV Sucesso"} width={"42"} height={"42"} loading={"lazy"} decoding={"async"} />
{" "}
<span className={"tvsg-chat-online-dot is-header"} aria-hidden={"true"}>
</span>
{" "}
</div>
{" "}
<div>
{" "}
<h2 id={"tvsg-chat-heading"} className={"tvsg-chat-title"}>
{"TV Sucesso — Redação"}
</h2>
{" "}
<p className={"tvsg-chat-sub"}>
{"Canal direto · Denúncias e mensagens"}
</p>
{" "}
</div>
{" "}
</div>
{" "}
<button type={"button"} className={"tvsg-chat-close"} data-chat-close={""} aria-label={"Fechar"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"18"} height={"18"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.3"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<line x1={"18"} y1={"6"} x2={"6"} y2={"18"} />
<line x1={"6"} y1={"6"} x2={"18"} y2={"18"} />
</svg>
{" "}
</button>
{" "}
</header>
{" "}
{" "}
<div className={"tvsg-chat-tabs-wrap"}>
{" "}
<div className={"tvsg-chat-tabs"} role={"tablist"}>
{" "}
<button type={"button"} role={"tab"} className={"tvsg-chat-tab is-active"} data-chat-tab={"form"} aria-selected={"true"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"14"} height={"14"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<line x1={"22"} y1={"2"} x2={"11"} y2={"13"} />
<polygon points={"22 2 15 22 11 13 2 9 22 2"} />
</svg>
{" "}
<span>
{"Enviar Mensagem"}
</span>
{" "}
</button>
{" "}
<button type={"button"} role={"tab"} className={"tvsg-chat-tab"} data-chat-tab={"contacts"} aria-selected={"false"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"14"} height={"14"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"} />
</svg>
{" "}
<span>
{"Contactos e Redes"}
</span>
{" "}
</button>
{" "}
</div>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-body"} data-chat-view={"form"}>
{" "}
{" "}
<div className={"tvsg-chat-bubble-row"} data-chat-welcome={""}>
{" "}
<img className={"tvsg-chat-bubble-ava"} src={"/original/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n-150x150.webp"} alt={""} width={"28"} height={"28"} loading={"lazy"} decoding={"async"} aria-hidden={"true"} />
{" "}
<div className={"tvsg-chat-welcome"}>
{" "}
<p>
{"Olá! Deixe a sua denúncia, relato ou mensagem. O conteúdo é enviado diretamente para a redação da TV Sucesso"}
</p>
{" "}
<span className={"tvsg-chat-bubble-meta"}>
{" Tv Sucesso · info@tvsucesso.co.mz "}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<form className={"tvsg-chat-form"} data-chat-form={""} method={"POST"} noValidate aria-labelledby={"tvsg-chat-heading"}>
{" "}
{" "}
<div className={"tvsg-chat-hp"} aria-hidden={"true"}>
{" "}
<label htmlFor={"tvsg_chat_website"}>
{"Website"}
</label>
{" "}
<input type={"text"} id={"tvsg_chat_website"} name={"website_url"} tabIndex={-1} autoComplete={"off"} defaultValue={""} />
{" "}
</div>
{" "}
<input type={"hidden"} name={"challenge_token"} data-chat-token={""} defaultValue={"MTc5ODY3NDgxMnw0OWM5NGQ0MThlMGE3M2M5MTg3Y2Q2Njg0MTMxNTI0NWYxZTMyMWY0OGEwMWVmY2NlNjBiZjdiM2VjNWRiOTgx"} />
{" "}
{" "}
<fieldset className={"tvsg-chat-fieldset"}>
{" "}
<legend className={"tvsg-chat-label"}>
{"Tipo de contacto "}
<span aria-hidden={"true"}>
{"*"}
</span>
</legend>
{" "}
<div className={"tvsg-chat-topics"}>
{" "}
<label className={"tvsg-chat-topic-pill"}>
{" "}
<input type={"radio"} name={"topic"} defaultValue={"Denúncia"} defaultChecked />
{" "}
<span>
{"Denúncia"}
</span>
{" "}
</label>
{" "}
<label className={"tvsg-chat-topic-pill"}>
{" "}
<input type={"radio"} name={"topic"} defaultValue={"Mensagem"} />
{" "}
<span>
{"Mensagem"}
</span>
{" "}
</label>
{" "}
<label className={"tvsg-chat-topic-pill"}>
{" "}
<input type={"radio"} name={"topic"} defaultValue={"Sugestão"} />
{" "}
<span>
{"Sugestão"}
</span>
{" "}
</label>
{" "}
<label className={"tvsg-chat-topic-pill"}>
{" "}
<input type={"radio"} name={"topic"} defaultValue={"Publicidade"} />
{" "}
<span>
{"Publicidade"}
</span>
{" "}
</label>
{" "}
</div>
{" "}
</fieldset>
{" "}
{" "}
<div className={"tvsg-chat-privacy-note"} data-chat-privacy={""}>
{" "}
<svg viewBox={"0 0 24 24"} width={"14"} height={"14"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.1"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"} />
</svg>
{" "}
<span>
{"A sua denúncia é tratada com confidencialidade pela redação"}
</span>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-anon-row"}>
{" "}
<input type={"checkbox"} id={"tvsg-chat-anon"} name={"is_anonymous"} defaultValue={"1"} data-chat-anon={""} />
{" "}
<label htmlFor={"tvsg-chat-anon"}>
{"Enviar de forma anónima"}
</label>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-row-2"}>
{" "}
<div className={"tvsg-chat-field"} data-chat-name-field={""}>
{" "}
<label htmlFor={"tvsg-chat-name"} className={"tvsg-chat-label"}>
{" Nome "}
<span aria-hidden={"true"}>
{"*"}
</span>
{" "}
</label>
{" "}
<input type={"text"} id={"tvsg-chat-name"} name={"sender_name"} className={"tvsg-chat-input"} autoComplete={"name"} minLength={2} maxLength={120} enterKeyHint={"next"} required aria-invalid={"false"} data-error={"tvsg-chat-name-err"} placeholder={"O seu nome"} />
{" "}
<div id={"tvsg-chat-name-err"} className={"tvsg-chat-err"}>
{"Indique o seu nome"}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-chat-field"}>
{" "}
<label htmlFor={"tvsg-chat-contact"} className={"tvsg-chat-label"}>
{" Tel. / Email "}
</label>
{" "}
<input type={"text"} id={"tvsg-chat-contact"} name={"sender_contact"} className={"tvsg-chat-input"} autoComplete={"email"} autoCorrect={"off"} autoCapitalize={"none"} spellCheck={"false"} maxLength={160} enterKeyHint={"next"} placeholder={"Opcional"} />
{" "}
</div>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-row-2"}>
{" "}
<div className={"tvsg-chat-field"}>
{" "}
<label htmlFor={"tvsg-chat-province"} className={"tvsg-chat-label"}>
{" Província "}
<span aria-hidden={"true"}>
{"*"}
</span>
{" "}
</label>
{" "}
<div className={"tvsg-chat-select-wrap"}>
{" "}
<select id={"tvsg-chat-province"} name={"province"} className={"tvsg-chat-select"} data-chat-province={""} required aria-invalid={"false"} data-error={"tvsg-chat-prov-err"}>
<option defaultValue={""}>
{"Selecionar…"}
</option>
<option defaultValue={"Maputo Cidade"}>
{"Maputo Cidade"}
</option>
<option defaultValue={"Maputo Província"}>
{"Maputo Província"}
</option>
<option defaultValue={"Gaza"}>
{"Gaza"}
</option>
<option defaultValue={"Inhambane"}>
{"Inhambane"}
</option>
<option defaultValue={"Sofala"}>
{"Sofala"}
</option>
<option defaultValue={"Manica"}>
{"Manica"}
</option>
<option defaultValue={"Tete"}>
{"Tete"}
</option>
<option defaultValue={"Zambézia"}>
{"Zambézia"}
</option>
<option defaultValue={"Nampula"}>
{"Nampula"}
</option>
<option defaultValue={"Cabo Delgado"}>
{"Cabo Delgado"}
</option>
<option defaultValue={"Niassa"}>
{"Niassa"}
</option>
<option defaultValue={"Diáspora / Estrangeiro"}>
{"Diáspora / Estrangeiro"}
</option>
</select>
{" "}
<svg className={"tvsg-chat-select-ico"} viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<polyline points={"6 9 12 15 18 9"} />
</svg>
{" "}
</div>
{" "}
<div id={"tvsg-chat-prov-err"} className={"tvsg-chat-err"}>
{"Selecione a província"}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-chat-field"}>
{" "}
<label htmlFor={"tvsg-chat-district"} className={"tvsg-chat-label"}>
{" Distrito "}
<span aria-hidden={"true"}>
{"*"}
</span>
{" "}
</label>
{" "}
<div className={"tvsg-chat-select-wrap"}>
{" "}
<select id={"tvsg-chat-district"} name={"district"} className={"tvsg-chat-select"} data-chat-district={""} disabled required aria-invalid={"false"} data-error={"tvsg-chat-dist-err"}>
<option defaultValue={""}>
{"Escolha a província"}
</option>
</select>
{" "}
<svg className={"tvsg-chat-select-ico"} viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<polyline points={"6 9 12 15 18 9"} />
</svg>
{" "}
</div>
{" "}
<div id={"tvsg-chat-dist-err"} className={"tvsg-chat-err"}>
{"Selecione o distrito"}
</div>
{" "}
</div>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-field"}>
{" "}
<div className={"tvsg-chat-label-row"}>
{" "}
<label htmlFor={"tvsg-chat-message"} className={"tvsg-chat-label"}>
{" Mensagem / Denúncia "}
<span aria-hidden={"true"}>
{"*"}
</span>
{" "}
</label>
{" "}
<span className={"tvsg-chat-charcount"} data-chat-count={""}>
{"0 / 2000"}
</span>
{" "}
</div>
{" "}
<textarea id={"tvsg-chat-message"} name={"message"} className={"tvsg-chat-textarea"} rows={4} minLength={10} maxLength={2000} required aria-invalid={"false"} data-error={"tvsg-chat-msg-err"} placeholder={"Descreva aqui a sua denúncia, local, factos ou mensagem..."}>
</textarea>
{" "}
<div id={"tvsg-chat-msg-err"} className={"tvsg-chat-err"}>
{"Escreva pelo menos 10 caracteres"}
</div>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-field tvsg-chat-antispam"}>
{" "}
<div className={"tvsg-chat-antispam-bar"}>
{" "}
<label htmlFor={"tvsg-chat-math"} className={"tvsg-chat-math-q"} data-chat-question={""}>
{" Verificação anti-spam: quanto é 4 + 4? "}
</label>
{" "}
<div className={"tvsg-chat-math-controls"}>
{" "}
<input type={"text"} id={"tvsg-chat-math"} name={"challenge_answer"} className={"tvsg-chat-input tvsg-chat-math-input"} inputMode={"numeric"} pattern={"\\d{1,3}"} maxLength={3} autoComplete={"off"} enterKeyHint={"send"} required aria-invalid={"false"} data-error={"tvsg-chat-math-err"} placeholder={"?"} />
{" "}
<button type={"button"} className={"tvsg-chat-refresh"} data-chat-refresh={""} title={"Gerar nova conta"} aria-label={"Gerar nova conta"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<polyline points={"23 4 23 10 17 10"} />
<path d={"M20.49 15a9 9 0 1 1-2.12-9.36L23 10"} />
</svg>
{" "}
</button>
{" "}
</div>
{" "}
</div>
{" "}
<div id={"tvsg-chat-math-err"} className={"tvsg-chat-err"}>
{"Introduza o resultado numérico"}
</div>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-alert"} data-chat-alert={""} role={"alert"} hidden>
</div>
{" "}
<button type={"submit"} className={"tvsg-chat-submit"} data-chat-submit={""}>
{" "}
<svg className={"tvsg-chat-send-ico"} viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.3"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<line x1={"22"} y1={"2"} x2={"11"} y2={"13"} />
<polygon points={"22 2 15 22 11 13 2 9 22 2"} />
</svg>
{" "}
<span className={"tvsg-chat-submit-text"}>
{"Enviar Mensagem"}
</span>
{" "}
<span className={"tvsg-chat-spinner"} aria-hidden={"true"}>
</span>
{" "}
</button>
{" "}
</form>
{" "}
{" "}
<div className={"tvsg-chat-success"} data-chat-success={""} role={"status"} aria-live={"polite"} hidden>
{" "}
<div className={"tvsg-chat-check-wrap"} aria-hidden={"true"}>
{" "}
<span className={"tvsg-chat-check-ring"}>
</span>
{" "}
<svg className={"tvsg-chat-check-svg"} viewBox={"0 0 64 64"} width={"72"} height={"72"}>
{" "}
<circle className={"tvsg-chat-check-circle"} cx={"32"} cy={"32"} r={"28"} fill={"none"} stroke={"currentColor"} strokeWidth={"3.5"} />
{" "}
<path className={"tvsg-chat-check-mark"} fill={"none"} stroke={"currentColor"} strokeWidth={"4"} strokeLinecap={"round"} strokeLinejoin={"round"} d={"M20 33.5 L28.5 42 L45 23.5"} />
{" "}
</svg>
{" "}
</div>
{" "}
<h3 className={"tvsg-chat-success-title"}>
{"Mensagem enviada com sucesso!"}
</h3>
{" "}
<p className={"tvsg-chat-success-text"}>
{" A sua mensagem foi encaminhada para "}
<strong>
{"info@tvsucesso.co.mz"}
</strong>
{". Obrigado por contactar a Tv Sucesso "}
</p>
{" "}
<div className={"tvsg-chat-ref"} data-chat-ref={""}>
</div>
{" "}
<div className={"tvsg-chat-success-actions"}>
{" "}
<button type={"button"} className={"tvsg-chat-reset-btn"} data-chat-reset={""}>
{" Enviar outra mensagem "}
</button>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
{" "}
<div className={"tvsg-chat-body"} data-chat-view={"contacts"} hidden>
{" "}
<div className={"tvsg-chat-contact-list"}>
{" "}
<a className={"tvsg-chat-contact-item"} href={"tel:+258833478462"}>
{" "}
<span className={"tvsg-chat-c-ico"} aria-hidden={"true"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
<path d={"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"} />
</svg>
{" "}
</span>
{" "}
<div>
{" "}
<span className={"tvsg-chat-c-label"}>
{"Telefone"}
</span>
{" "}
<strong className={"tvsg-chat-c-val"}>
{"+258 83 347 8462"}
</strong>
{" "}
</div>
{" "}
</a>
{" "}
<a className={"tvsg-chat-contact-item"} href={"mailto:info@tvsucesso.co.mz"}>
{" "}
<span className={"tvsg-chat-c-ico"} aria-hidden={"true"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
<path d={"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"} />
<polyline points={"22,6 12,13 2,6"} />
</svg>
{" "}
</span>
{" "}
<div>
{" "}
<span className={"tvsg-chat-c-label"}>
{"E-mail Oficial"}
</span>
{" "}
<strong className={"tvsg-chat-c-val"}>
{"info@tvsucesso.co.mz"}
</strong>
{" "}
</div>
{" "}
</a>
{" "}
<div className={"tvsg-chat-contact-item is-static"}>
{" "}
<span className={"tvsg-chat-c-ico"} aria-hidden={"true"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
<path d={"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"} />
<circle cx={"12"} cy={"10"} r={"3"} />
</svg>
{" "}
</span>
{" "}
<div>
{" "}
<span className={"tvsg-chat-c-label"}>
{"Sede — Maputo"}
</span>
{" "}
<strong className={"tvsg-chat-c-val"}>
{"Av. 24 de Julho, 2096, Prédio Progresso, 7º Andar, Maputo"}
</strong>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-chat-socials-block"}>
{" "}
<h3 className={"tvsg-chat-socials-title"}>
{" Redes Sociais da Tv Sucesso "}
</h3>
{" "}
<div className={"tvsg-chat-socials-grid"}>
{" "}
<a className={"tvsg-chat-social-link"} href={"https://www.facebook.com/tvsucessoofficial/"} target={"_blank"} rel={"noopener noreferrer"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M22 12.07C22 6.49 17.52 2 12 2S2 6.49 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.75 8.43-4.91 8.43-9.93Z"} />
</svg>
{" "}
<span>
{"Facebook"}
</span>
{" "}
</a>
{" "}
<a className={"tvsg-chat-social-link"} href={"https://www.youtube.com/@TVSucessomoz"} target={"_blank"} rel={"noopener noreferrer"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"} />
</svg>
{" "}
<span>
{"YouTube"}
</span>
{" "}
</a>
{" "}
<a className={"tvsg-chat-social-link"} href={"https://x.com/tvsucessomoz"} target={"_blank"} rel={"noopener noreferrer"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"} />
</svg>
{" "}
<span>
{"X (Twitter)"}
</span>
{" "}
</a>
{" "}
<a className={"tvsg-chat-social-link"} href={"https://www.linkedin.com/company/tv-sucesso-mozambique/"} target={"_blank"} rel={"noopener noreferrer"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"} />
</svg>
{" "}
<span>
{"LinkedIn"}
</span>
{" "}
</a>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
{" "}
<footer className={"tvsg-chat-footer"}>
{" "}
<a className={"tvsg-chat-foot-tel"} href={"tel:+258833478462"}>
{"+258 83 347 8462"}
</a>
{" "}
<div className={"tvsg-chat-foot-socials"}>
{" "}
<a href={"https://www.facebook.com/tvsucessoofficial/"} target={"_blank"} rel={"noopener noreferrer"} aria-label={"Facebook"} title={"Facebook"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M22 12.07C22 6.49 17.52 2 12 2S2 6.49 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.75 8.43-4.91 8.43-9.93Z"} />
</svg>
{" "}
</a>
{" "}
<a href={"https://www.youtube.com/@TVSucessomoz"} target={"_blank"} rel={"noopener noreferrer"} aria-label={"YouTube"} title={"YouTube"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"} />
</svg>
{" "}
</a>
{" "}
<a href={"https://x.com/tvsucessomoz"} target={"_blank"} rel={"noopener noreferrer"} aria-label={"X (Twitter)"} title={"X (Twitter)"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"} />
</svg>
{" "}
</a>
{" "}
<a href={"https://www.linkedin.com/company/tv-sucesso-mozambique/"} target={"_blank"} rel={"noopener noreferrer"} aria-label={"LinkedIn"} title={"LinkedIn"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"} />
</svg>
{" "}
</a>
{" "}
</div>
{" "}
</footer>
{" "}
<div className={"tvsg-chat-watermark"}>
{" "}
<a href={"https://wa.me/258858662616"} target={"_blank"} rel={"noopener noreferrer"} aria-label={"Feito com amor"}>
{" "}
<span>
{"Feito com"}
</span>
{" "}
<svg className={"tvsg-chat-heart"} viewBox={"0 0 24 24"} width={"12"} height={"12"} fill={"currentColor"} aria-hidden={"true"}>
<path d={"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"} />
</svg>
{" "}
</a>
{" "}
</div>
{" "}
</section>
{" "}
</div>
{" "}
<dialog id={"tvsg-nl-dialog"} className={"tvsg-nl-dialog"} closedby={"any"} aria-labelledby={"tvsg-nl-title"} aria-describedby={"tvsg-nl-desc"} data-tvsg-nl-dialog={""}>
{" "}
<div className={"tvsg-nl-card"}>
{" "}
<div className={"tvsg-nl-accent-bar"} aria-hidden={"true"}>
</div>
{" "}
<button type={"button"} className={"tvsg-nl-close"} data-nl-close={""} aria-label={"Fechar popup da newsletter"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"18"} height={"18"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.3"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<line x1={"18"} y1={"6"} x2={"6"} y2={"18"} />
<line x1={"6"} y1={"6"} x2={"18"} y2={"18"} />
</svg>
{" "}
</button>
{" "}
<div className={"tvsg-nl-header"}>
{" "}
<div className={"tvsg-nl-brand-row"}>
{" "}
<img className={"tvsg-nl-logo"} src={"/original/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n-150x150.webp"} alt={"Tv Sucesso"} width={"42"} height={"42"} loading={"lazy"} decoding={"async"} />
{" "}
<span className={"tvsg-nl-badge"}>
{" "}
<span className={"tvsg-nl-badge-dot"} aria-hidden={"true"}>
</span>
{" Alertas de Notícias "}
</span>
{" "}
</div>
{" "}
<h2 id={"tvsg-nl-title"} className={"tvsg-nl-title"}>
{"Receba as Últimas Notícias em Primeira Mão"}
</h2>
{" "}
<p id={"tvsg-nl-desc"} className={"tvsg-nl-desc"}>
{"Subscreva gratuitamente a newsletter da TV Sucesso e receba automaticamente as novas notícias diretamente no seu e-mail"}
</p>
{" "}
</div>
{" "}
<form className={"tvsg-nl-form"} data-tvsg-nl-form={""} data-nl-source={"popup"} noValidate>
{" "}
{" "}
<div className={"tvsg-nl-hp"} aria-hidden={"true"}>
{" "}
<label htmlFor={"tvsg-nl-hp-popup"}>
{"Website"}
</label>
{" "}
<input type={"text"} id={"tvsg-nl-hp-popup"} name={"website_hp"} tabIndex={-1} autoComplete={"off"} defaultValue={""} />
{" "}
</div>
{" "}
<div className={"tvsg-nl-field"}>
{" "}
<label htmlFor={"tvsg-nl-email-popup"} className={"tvsg-nl-label"}>
{" Endereço de E-mail "}
<span aria-hidden={"true"}>
{"*"}
</span>
{" "}
</label>
{" "}
<span id={"tvsg-nl-email-hint-popup"} className={"tvsg-nl-hint"}>
{"Formato: nome@exemplo.com"}
</span>
{" "}
<div className={"tvsg-nl-input-wrap"}>
{" "}
<svg className={"tvsg-nl-input-ico"} viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"} />
<polyline points={"22,6 12,13 2,6"} />
</svg>
{" "}
<input type={"email"} id={"tvsg-nl-email-popup"} name={"email"} className={"tvsg-nl-input has-ico"} autoComplete={"email"} inputMode={"email"} autoCapitalize={"none"} autoCorrect={"off"} spellCheck={"false"} maxLength={190} enterKeyHint={"next"} required aria-invalid={"false"} aria-describedby={"tvsg-nl-email-hint-popup"} data-error={"tvsg-nl-email-err-popup"} placeholder={"seu.email@exemplo.com"} />
{" "}
<div id={"tvsg-nl-email-err-popup"} className={"tvsg-nl-err"}>
{" "}
<span role={"img"} aria-label={"Erro"}>
{"⚠"}
</span>
{" Introduza um endereço de e-mail válido (ex.: nome@exemplo.com). "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-nl-field"}>
{" "}
<label htmlFor={"tvsg-nl-name-popup"} className={"tvsg-nl-label"}>
{" Primeiro Nome "}
<span className={"tvsg-nl-opt"}>
{"(opcional)"}
</span>
{" "}
</label>
{" "}
<div className={"tvsg-nl-input-wrap"}>
{" "}
<svg className={"tvsg-nl-input-ico"} viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"} />
<circle cx={"12"} cy={"7"} r={"4"} />
</svg>
{" "}
<input type={"text"} id={"tvsg-nl-name-popup"} name={"name"} className={"tvsg-nl-input has-ico"} autoComplete={"given-name"} maxLength={120} enterKeyHint={"done"} aria-invalid={"false"} placeholder={"Para personalizar os e-mails"} />
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-nl-alert"} data-nl-alert={""} role={"alert"} hidden>
</div>
{" "}
<button type={"submit"} className={"tvsg-nl-submit"} data-nl-submit={""}>
{" "}
<span className={"tvsg-nl-submit-text"}>
{"Subscrever Gratuitamente"}
</span>
{" "}
<svg className={"tvsg-nl-submit-ico"} viewBox={"0 0 24 24"} width={"16"} height={"16"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<line x1={"5"} y1={"12"} x2={"19"} y2={"12"} />
<polyline points={"12 5 19 12 12 19"} />
</svg>
{" "}
<span className={"tvsg-nl-spinner"} aria-hidden={"true"}>
</span>
{" "}
</button>
{" "}
<div className={"tvsg-nl-foot-row"}>
{" "}
<button type={"button"} className={"tvsg-nl-already"} data-nl-already={""}>
{"Já estou inscrito"}
</button>
{" "}
<button type={"button"} className={"tvsg-nl-later"} data-nl-close={""}>
{"Agora não"}
</button>
{" "}
</div>
{" "}
</form>
{" "}
<div className={"tvsg-nl-success"} data-nl-success={""} role={"status"} aria-live={"polite"} hidden>
{" "}
<div className={"tvsg-nl-success-ico"} aria-hidden={"true"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"28"} height={"28"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
<polyline points={"20 6 9 17 4 12"} />
</svg>
{" "}
</div>
{" "}
<h3 className={"tvsg-nl-success-title"} data-nl-success-title={""}>
{"Subscrição confirmada!"}
</h3>
{" "}
<p className={"tvsg-nl-success-msg"} data-nl-success-msg={""}>
{"Obrigado! Vai receber as novas notícias diretamente no seu e-mail"}
</p>
{" "}
<button type={"button"} className={"tvsg-nl-done-btn"} data-nl-close={""}>
{"Continuar a ler"}
</button>
{" "}
</div>
{" "}
</div>
{" "}
</dialog>
    </>
  );
}
