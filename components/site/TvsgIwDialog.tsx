export default function TvsgIwDialog() {
  return (
    <dialog id="tvsg-iw-dialog" className="tvsg-iw-dialog" closedby="any" aria-labelledby="tvsg-iw-dialog-title">
      {" "}
      <div className="tvsg-iw-dlg-shell">
        {" "}
        <header className="tvsg-iw-dlg-head">
          {" "}
          <div className="tvsg-iw-dlg-head-left">
            {" "}
            <span className="tvsg-iw-dlg-brand">
              {"TV SUCESSO"}
            </span>
            {" "}
            <h1 id="tvsg-iw-dialog-title" className="tvsg-iw-dlg-title" data-dlg-title="">
              {"Relógio, Tempo & Câmbio"}
            </h1>
            {" "}
          </div>
          {" "}
          <form method="dialog">
            {" "}
            <button type="submit" className="tvsg-iw-dlg-close" aria-label="Fechar janela" autoFocus>
              {" "}
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              {" "}
            </button>
            {" "}
          </form>
          {" "}
        </header>
        {" "}
        <div className="tvsg-iw-dlg-tabs" role="tablist">
          {" "}
          <button type="button" role="tab" className="tvsg-iw-dlg-tab is-active" data-dlg-tab="clock" aria-selected="true">
            {" Relógio Mundial "}
          </button>
          {" "}
          <button type="button" role="tab" className="tvsg-iw-dlg-tab" data-dlg-tab="weather" aria-selected="false">
            {" Tempo (7 Dias) "}
          </button>
          {" "}
          <button type="button" role="tab" className="tvsg-iw-dlg-tab" data-dlg-tab="fx" aria-selected="false">
            {" Câmbio & Conversor "}
          </button>
          {" "}
        </div>
        {" "}
        {" "}
        <div className="tvsg-iw-dlg-panel" data-dlg-panel="clock">
          {" "}
          <div className="tvsg-iw-dlg-clock-hero" data-iw-clock="">
            {" "}
            <div className="tvsg-led-left">
              {" "}
              <div className="tvsg-led-digits" data-led-digits="">
                {" "}
                <span className="tvsg-led-pair" data-led-h="">
                  {"--"}
                </span>
                {" "}
                <span className="tvsg-led-colon" aria-hidden="true">
                  <i />
                  <i />
                </span>
                {" "}
                <span className="tvsg-led-pair" data-led-m="">
                  {"--"}
                </span>
                {" "}
                <span className="tvsg-led-colon" aria-hidden="true">
                  <i />
                  <i />
                </span>
                {" "}
                <span className="tvsg-led-pair" data-led-s="">
                  {"--"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="tvsg-led-labels" aria-hidden="true">
                {" "}
                <span>
                  {"HORA"}
                </span>
                {" "}
                <span>
                  {"MINUTO"}
                </span>
                {" "}
                <span>
                  {"SEGUNDO"}
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="tvsg-led-ampm" aria-hidden="true">
              {" "}
              <span data-led-am="">
                {"AM"}
              </span>
              {" "}
              <span data-led-pm="">
                {"PM"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="tvsg-led-right">
              {" "}
              <div className="tvsg-led-weekday" data-led-weekday="">
                {"---"}
              </div>
              {" "}
              <div className="tvsg-led-date-row">
                {" "}
                <span className="tvsg-led-segbox" data-led-month="">
                  {"---"}
                </span>
                {" "}
                <span className="tvsg-led-segbox" data-led-day="">
                  {"--"}
                </span>
                {" "}
                <span className="tvsg-led-segbox is-utc">
                  {"+02:00"}
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="tvsg-iw-dlg-clock-bar">
            {" "}
            <span className="tvsg-iw-dlg-fulldate" data-dlg-fulldate="" />
            {" "}
            <button type="button" className="tvsg-iw-fmt-btn" data-dlg-toggle-fmt="">
              {"Alternar 24h / 12h"}
            </button>
            {" "}
          </div>
          {" "}
          <h2 className="tvsg-iw-dlg-subhead">
            {"Relógios Mundiais ao Vivo"}
          </h2>
          {" "}
          <div className="tvsg-iw-world-grid" data-dlg-world-clocks="" />
          {" "}
        </div>
        {" "}
        {" "}
        <div className="tvsg-iw-dlg-panel" data-dlg-panel="weather" hidden>
          {" "}
          <div className="tvsg-iw-dlg-city-bar">
            {" "}
            <label htmlFor="tvsg-dlg-city-sel">
              {"Cidade de Moçambique:"}
            </label>
            {" "}
            <select id="tvsg-dlg-city-sel" className="tvsg-iw-city-select is-lg" data-iw-city="">
              <option value="maputo">
                {"Maputo"}
              </option>
              <option value="matola">
                {"Matola"}
              </option>
              <option value="beira">
                {"Beira"}
              </option>
              <option value="nampula">
                {"Nampula"}
              </option>
              <option value="quelimane">
                {"Quelimane"}
              </option>
              <option value="tete">
                {"Tete"}
              </option>
              <option value="chimoio">
                {"Chimoio"}
              </option>
              <option value="pemba">
                {"Pemba"}
              </option>
              <option value="xaixai">
                {"Xai-Xai"}
              </option>
              <option value="inhambane">
                {"Inhambane"}
              </option>
              <option value="lichinga">
                {"Lichinga"}
              </option>
            </select>
            {" "}
          </div>
          {" "}
          <div className="tvsg-iw-dlg-weather-body" data-dlg-weather-body="">
            {" "}
            <div className="tvsg-iw-loading">
              {"A carregar previsão de 7 dias…"}
            </div>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
        {" "}
        <div className="tvsg-iw-dlg-panel" data-dlg-panel="fx" hidden>
          {" "}
          <div className="tvsg-iw-converter">
            {" "}
            <h2 className="tvsg-iw-dlg-subhead" style={{marginTop: "0"}}>
              {"Conversor Rápido para Metical (MZN)"}
            </h2>
            {" "}
            <div className="tvsg-iw-conv-row">
              {" "}
              <input type="number" className="tvsg-iw-conv-input" data-conv-amount="" defaultValue="100" min="0" step="any" aria-label="Montante" />
              {" "}
              <select className="tvsg-iw-city-select is-lg" data-conv-currency="" aria-label="Moeda">
                <option value="USD">
                  {"USD (Dólar)"}
                </option>
                <option value="EUR">
                  {"EUR (Euro)"}
                </option>
                <option value="ZAR">
                  {"ZAR (Rand)"}
                </option>
                <option value="GBP">
                  {"GBP (Libra)"}
                </option>
                <option value="BRL">
                  {"BRL (Real)"}
                </option>
                <option value="CNY">
                  {"CNY (Yuan)"}
                </option>
                <option value="AOA">
                  {"AOA (Kwanza)"}
                </option>
              </select>
              {" "}
              <span className="tvsg-iw-conv-eq">
                {"="}
              </span>
              {" "}
              <strong className="tvsg-iw-conv-out" data-conv-result="">
                {"-- MT"}
              </strong>
              {" "}
            </div>
            {" "}
            <div className="tvsg-iw-conv-inv" data-conv-inverse="" />
            {" "}
          </div>
          {" "}
          <div className="tvsg-iw-dlg-fx-head">
            {" "}
            <h2 className="tvsg-iw-dlg-subhead" style={{margin: "0"}}>
              {"Taxas de Referência (1 Moeda → Meticais)"}
            </h2>
            {" "}
            <span className="tvsg-iw-fx-date" data-dlg-fx-date="" />
            {" "}
          </div>
          {" "}
          <div className="tvsg-iw-dlg-fx-table" data-dlg-fx-body="">
            {" "}
            <div className="tvsg-iw-loading">
              {"A carregar taxas de câmbio…"}
            </div>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
      </div>
      {" "}
    </dialog>
  );
}
