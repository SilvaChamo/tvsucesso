export default function TvsgNlDialog() {
  return (
    <dialog id="tvsg-nl-dialog" className="tvsg-nl-dialog" closedby="any" aria-labelledby="tvsg-nl-title" aria-describedby="tvsg-nl-desc" data-tvsg-nl-dialog="">
      {" "}
      <div className="tvsg-nl-card">
        {" "}
        <div className="tvsg-nl-accent-bar" aria-hidden="true" />
        {" "}
        <button type="button" className="tvsg-nl-close" data-nl-close="" aria-label="Fechar popup da newsletter">
          {" "}
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          {" "}
        </button>
        {" "}
        <div className="tvsg-nl-header">
          {" "}
          <div className="tvsg-nl-brand-row">
            {" "}
            <img className="tvsg-nl-logo" src="/maquete-ficheiros/3be777e73ab8.jpg" alt="Tv Sucesso" width="42" height="42" loading="lazy" decoding="async" />
            {" "}
            <span className="tvsg-nl-badge">
              {" "}
              <span className="tvsg-nl-badge-dot" aria-hidden="true" />
              {" Alertas de Notícias "}
            </span>
            {" "}
          </div>
          {" "}
          <h2 id="tvsg-nl-title" className="tvsg-nl-title">
            {"Receba as Últimas Notícias em Primeira Mão"}
          </h2>
          {" "}
          <p id="tvsg-nl-desc" className="tvsg-nl-desc">
            {"Subscreva gratuitamente a newsletter da TV Sucesso e receba automaticamente as novas notícias diretamente no seu e-mail."}
          </p>
          {" "}
        </div>
        {" "}
        <form className="tvsg-nl-form" data-tvsg-nl-form="" data-nl-source="popup" noValidate>
          {" "}
          {" "}
          <div className="tvsg-nl-hp" aria-hidden="true">
            {" "}
            <label htmlFor="tvsg-nl-hp-popup">
              {"Website"}
            </label>
            {" "}
            <input type="text" id="tvsg-nl-hp-popup" name="website_hp" tabIndex={-1} autoComplete="off" defaultValue="" />
            {" "}
          </div>
          {" "}
          <div className="tvsg-nl-field">
            {" "}
            <label htmlFor="tvsg-nl-email-popup" className="tvsg-nl-label">
              {" Endereço de E-mail "}
              <span aria-hidden="true">
                {"*"}
              </span>
              {" "}
            </label>
            {" "}
            <span id="tvsg-nl-email-hint-popup" className="tvsg-nl-hint">
              {"Formato: nome@exemplo.com"}
            </span>
            {" "}
            <div className="tvsg-nl-input-wrap">
              {" "}
              <svg className="tvsg-nl-input-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              {" "}
              <input type="email" id="tvsg-nl-email-popup" name="email" className="tvsg-nl-input has-ico" autoComplete="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={190} enterKeyHint="next" required aria-invalid="false" aria-describedby="tvsg-nl-email-hint-popup" data-error="tvsg-nl-email-err-popup" placeholder="seu.email@exemplo.com" />
              {" "}
              <div id="tvsg-nl-email-err-popup" className="tvsg-nl-err">
                {" "}
                <span role="img" aria-label="Erro">
                  {"⚠"}
                </span>
                {" Introduza um endereço de e-mail válido (ex.: nome@exemplo.com). "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="tvsg-nl-field">
            {" "}
            <label htmlFor="tvsg-nl-name-popup" className="tvsg-nl-label">
              {" Primeiro Nome "}
              <span className="tvsg-nl-opt">
                {"(opcional)"}
              </span>
              {" "}
            </label>
            {" "}
            <div className="tvsg-nl-input-wrap">
              {" "}
              <svg className="tvsg-nl-input-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {" "}
              <input type="text" id="tvsg-nl-name-popup" name="name" className="tvsg-nl-input has-ico" autoComplete="given-name" maxLength={120} enterKeyHint="done" aria-invalid="false" placeholder="Para personalizar os e-mails" />
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="tvsg-nl-alert" data-nl-alert="" role="alert" hidden />
          {" "}
          <button type="submit" className="tvsg-nl-submit" data-nl-submit="">
            {" "}
            <span className="tvsg-nl-submit-text">
              {"Subscrever Gratuitamente"}
            </span>
            {" "}
            <svg className="tvsg-nl-submit-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
            {" "}
            <span className="tvsg-nl-spinner" aria-hidden="true" />
            {" "}
          </button>
          {" "}
          <div className="tvsg-nl-foot-row">
            {" "}
            <button type="button" className="tvsg-nl-already" data-nl-already="">
              {"Já estou inscrito"}
            </button>
            {" "}
            <button type="button" className="tvsg-nl-later" data-nl-close="">
              {"Agora não"}
            </button>
            {" "}
          </div>
          {" "}
        </form>
        {" "}
        <div className="tvsg-nl-success" data-nl-success="" role="status" aria-live="polite" hidden>
          {" "}
          <div className="tvsg-nl-success-ico" aria-hidden="true">
            {" "}
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {" "}
          </div>
          {" "}
          <h3 className="tvsg-nl-success-title" data-nl-success-title="">
            {"Subscrição confirmada!"}
          </h3>
          {" "}
          <p className="tvsg-nl-success-msg" data-nl-success-msg="">
            {"Obrigado! Vai receber as novas notícias diretamente no seu e-mail."}
          </p>
          {" "}
          <button type="button" className="tvsg-nl-done-btn" data-nl-close="">
            {"Continuar a ler"}
          </button>
          {" "}
        </div>
        {" "}
      </div>
      {" "}
    </dialog>
  );
}
