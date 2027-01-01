// Relógio, tempo e câmbio em coluna, na página de leitura
export default function InfoWidgets() {
  const layout = "sidebar";
  return (
<div className={"tvsg-iw-shell tvsg-iw-shell-" + layout + " "}>
{" "}
<section className={"tvsg-iw tvsg-iw-" + layout + " "} data-tvsg-info-widgets={""} data-layout={layout} data-default-city={"maputo"} data-has-weather={"1"} data-has-fx={"1"} aria-label={"Relógio, Previsão do Tempo e Câmbio do Metical"}>
{" "}
<div className={"tvsg-iw-slot tvsg-iw-slot-clock"}>
{" "}
<div className={"tvsg-iw-card tvsg-iw-clock is-clickable"} data-iw-clock={""} data-iw-open={"clock"} role={"button"} tabIndex={0} aria-label={"Abrir Relógio Mundial e Hora Oficial de Moçambique"}>
{" "}
<div className={"tvsg-led-left"}>
{" "}
<div className={"tvsg-led-digits"} data-led-digits={""} aria-live={"off"}>
{" "}
<span className={"tvsg-led-pair"} data-led-h={""}>
{"--"}
</span>
{" "}
<span className={"tvsg-led-colon"} aria-hidden={"true"}>
<i>
</i>
<i>
</i>
</span>
{" "}
<span className={"tvsg-led-pair"} data-led-m={""}>
{"--"}
</span>
{" "}
<span className={"tvsg-led-colon"} aria-hidden={"true"}>
<i>
</i>
<i>
</i>
</span>
{" "}
<span className={"tvsg-led-pair"} data-led-s={""}>
{"--"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-led-labels"} aria-hidden={"true"}>
{" "}
<span>
{"HORA"}
</span>
{" "}
<span>
{"MIN"}
</span>
{" "}
<span>
{"SEG"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-led-ampm"} aria-hidden={"true"}>
{" "}
<span data-led-am={""}>
{"24H"}
</span>
{" "}
<span data-led-pm={""}>
{"MZ"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-led-right"}>
{" "}
<div className={"tvsg-led-weekday"} data-led-weekday={""}>
{"---"}
</div>
{" "}
<div className={"tvsg-led-date-row"}>
{" "}
<span className={"tvsg-led-segbox"} data-led-month={""}>
{"---"}
</span>
{" "}
<span className={"tvsg-led-segbox"} data-led-day={""}>
{"--"}
</span>
{" "}
<span className={"tvsg-led-segbox is-utc"} data-led-utc={""}>
{"+02:00"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-led-date-labels"} aria-hidden={"true"}>
{" "}
<span>
{"MÊS"}
</span>
{" "}
<span>
{"DIA"}
</span>
{" "}
<span>
{"UTC"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<span className={"tvsg-iw-more-hint"} aria-hidden={"true"}>
{"↗"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-iw-slot"}>
{" "}
<div className={"tvsg-iw-card tvsg-iw-weather is-clickable"} data-iw-weather={""} data-iw-open={"weather"} role={"button"} tabIndex={0} aria-label={"Abrir previsão do tempo completa de 7 dias"}>
{" "}
<div className={"tvsg-iw-head"}>
{" "}
<div className={"tvsg-iw-kicker"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"13"} height={"13"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<path d={"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"} />
<circle cx={"12"} cy={"10"} r={"3"} />
</svg>
{" "}
<span>
{"TEMPO"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-iw-head-right"}>
{" "}
<select className={"tvsg-iw-city-select"} data-iw-city={""} aria-label={"Escolher cidade de Moçambique"}>
<option defaultValue={"maputo"}>
{"Maputo"}
</option>
<option defaultValue={"matola"}>
{"Matola"}
</option>
<option defaultValue={"beira"}>
{"Beira"}
</option>
<option defaultValue={"nampula"}>
{"Nampula"}
</option>
<option defaultValue={"quelimane"}>
{"Quelimane"}
</option>
<option defaultValue={"tete"}>
{"Tete"}
</option>
<option defaultValue={"chimoio"}>
{"Chimoio"}
</option>
<option defaultValue={"pemba"}>
{"Pemba"}
</option>
<option defaultValue={"xaixai"}>
{"Xai-Xai"}
</option>
<option defaultValue={"inhambane"}>
{"Inhambane"}
</option>
<option defaultValue={"lichinga"}>
{"Lichinga"}
</option>
</select>
{" "}
<span className={"tvsg-iw-more-pill"} aria-hidden={"true"}>
{"7d ↗"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-iw-weather-main"} data-iw-weather-body={""}>
{" "}
<div className={"tvsg-iw-temp-row"}>
{" "}
<div className={"tvsg-iw-wicon"} data-iw-icon={"cloud"}>
</div>
{" "}
<div className={"tvsg-iw-temp-val"}>
{"25°"}
<span>
{"C"}
</span>
</div>
{" "}
<div className={"tvsg-iw-wmeta"}>
{" "}
<strong className={"tvsg-iw-wcond"}>
{"Nublado"}
</strong>
{" "}
<span className={"tvsg-iw-wsub"}>
{" 24°/37° · 92% hum. "}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-iw-forecast-row"}>
{" "}
<div className={"tvsg-iw-fday"}>
{" "}
<span className={"tvsg-iw-fday-lbl"}>
{"Hoje"}
</span>
{" "}
<span className={"tvsg-iw-fday-ico"} data-iw-icon={"cloud"}>
</span>
{" "}
<span className={"tvsg-iw-fday-t"}>
{"24°/37°"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-iw-fday"}>
{" "}
<span className={"tvsg-iw-fday-lbl"}>
{"Amanhã"}
</span>
{" "}
<span className={"tvsg-iw-fday-ico"} data-iw-icon={"rain"}>
</span>
{" "}
<span className={"tvsg-iw-fday-t"}>
{"25°/34°"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-iw-fday"}>
{" "}
<span className={"tvsg-iw-fday-lbl"}>
{"Sáb"}
</span>
{" "}
<span className={"tvsg-iw-fday-ico"} data-iw-icon={"rain"}>
</span>
{" "}
<span className={"tvsg-iw-fday-t"}>
{"23°/27°"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-iw-slot"}>
{" "}
<div className={"tvsg-iw-card tvsg-iw-fx is-clickable"} data-iw-fx={""} data-iw-open={"fx"} role={"button"} tabIndex={0} aria-label={"Abrir tabela de câmbio completa e conversor de Metical"}>
{" "}
<div className={"tvsg-iw-head"}>
{" "}
<div className={"tvsg-iw-kicker"}>
{" "}
<svg viewBox={"0 0 24 24"} width={"13"} height={"13"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<line x1={"12"} y1={"1"} x2={"12"} y2={"23"} />
<path d={"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"} />
</svg>
{" "}
<span>
{"CÂMBIO · MZN"}
</span>
{" "}
</div>
{" "}
<div className={"tvsg-iw-head-right"}>
{" "}
<span className={"tvsg-iw-fx-date"} data-iw-fx-date={""}>
{" 30/12/2026 "}
</span>
{" "}
<span className={"tvsg-iw-more-pill"} aria-hidden={"true"}>
{"↗"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<div className={"tvsg-iw-fx-grid"} data-iw-fx-body={""}>
{" "}
<div className={"tvsg-iw-fx-item"}>
{" "}
<span className={"tvsg-iw-fx-badge"}>
{"USD"}
</span>
{" "}
<strong className={"tvsg-iw-fx-val"}>
{"63,71 MT"}
</strong>
{" "}
</div>
{" "}
<div className={"tvsg-iw-fx-item"}>
{" "}
<span className={"tvsg-iw-fx-badge"}>
{"EUR"}
</span>
{" "}
<strong className={"tvsg-iw-fx-val"}>
{"68,07 MT"}
</strong>
{" "}
</div>
{" "}
<div className={"tvsg-iw-fx-item"}>
{" "}
<span className={"tvsg-iw-fx-badge"}>
{"ZAR"}
</span>
{" "}
<strong className={"tvsg-iw-fx-val"}>
{"3,57 MT"}
</strong>
{" "}
</div>
{" "}
<div className={"tvsg-iw-fx-item"}>
{" "}
<span className={"tvsg-iw-fx-badge"}>
{"GBP"}
</span>
{" "}
<strong className={"tvsg-iw-fx-val"}>
{"81,57 MT"}
</strong>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</section>
{" "}
</div>
  );
}
