export default function TvsgTopbarStrip() {
  return (
    <div className="tvsg-topbar-strip" data-tvsg-info-ticker="" data-default-city="maputo" data-has-weather="1" data-has-fx="1" role="region" aria-label="Barra de Hora, Tempo e Câmbio TV Sucesso">
      {" "}
      <div className="tvsg-topbar-inner">
        {" "}
        {" "}
        <button type="button" className="tvsg-tb-clock-pill" data-iw-open="clock" aria-label="Ver relógio mundial e hora de Moçambique">
          {" "}
          <span className="tvsg-tb-live-dot" aria-hidden="true" />
          {" "}
          <span className="tvsg-tb-time" data-tb-time="">
            {"--:--:--"}
          </span>
          {" "}
          <span className="tvsg-tb-date" data-tb-date="">
            {"MAPUTO · UTC+2"}
          </span>
          {" "}
        </button>
        {" "}
        {" "}
        <div className="tvsg-tb-carousel-wrap">
          {" "}
          <button type="button" className="tvsg-tb-nav is-prev" data-tb-prev="" aria-label="Anterior">
            {"‹"}
          </button>
          {" "}
          <div className="tvsg-tb-track" data-tb-track="">
            {" "}
            {" "}
            <button type="button" className="tvsg-tb-item is-weather" data-iw-open="weather" data-tb-weather="">
              {" "}
              <span className="tvsg-tb-ico" data-iw-icon="cloud" />
              {" "}
              <span className="tvsg-tb-label" data-tb-weather-text="">
                {" Maputo 30°C · Nublado "}
              </span>
              {" "}
            </button>
            {" "}
            <span className="tvsg-tb-sep" aria-hidden="true" />
            {" "}
            {" "}
            <div className="tvsg-tb-fx-list" data-tb-fx-list="">
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"USD"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"63,91 MT"}
                </strong>
                {" "}
              </button>
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"EUR"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"68,48 MT"}
                </strong>
                {" "}
              </button>
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"ZAR"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"3,61 MT"}
                </strong>
                {" "}
              </button>
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"GBP"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"81,91 MT"}
                </strong>
                {" "}
              </button>
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"BRL"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"11,33 MT"}
                </strong>
                {" "}
              </button>
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"CNY"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"9,56 MT"}
                </strong>
                {" "}
              </button>
              {" "}
              <button type="button" className="tvsg-tb-item is-fx" data-iw-open="fx">
                {" "}
                <span className="tvsg-tb-code">
                  {"AOA"}
                </span>
                {" "}
                <strong className="tvsg-tb-val">
                  {"0,07 MT"}
                </strong>
                {" "}
              </button>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <button type="button" className="tvsg-tb-nav is-next" data-tb-next="" aria-label="Seguinte">
            {"›"}
          </button>
          {" "}
        </div>
        {" "}
      </div>
      {" "}
    </div>
  );
}
