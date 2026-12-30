import TvsgChatPanel from "./TvsgChatPanel";
import TvsgChatLigacao from "./TvsgChatLigacao";

export default function TvsgChatRoot() {
  return (
    <div className="tvsg-chat-root" data-tvsg-chat="">
      {" "}
      {" "}
      <div className="tvsg-chat-backdrop" data-chat-backdrop="" hidden aria-hidden="true" />
      {" "}
      {" "}
      <div className="tvsg-chat-teaser" data-chat-teaser="" hidden>
        {" "}
        <button type="button" className="tvsg-chat-teaser-body" data-chat-open-trigger="">
          {" "}
          <span className="tvsg-chat-teaser-dot" aria-hidden="true" />
          {" "}
          <span>
            {"Tem uma denúncia ou mensagem? Fale connosco"}
          </span>
          {" "}
        </button>
        {" "}
        <button type="button" className="tvsg-chat-teaser-close" data-chat-teaser-dismiss="" aria-label="Dispensar aviso">
          {"×"}
        </button>
        {" "}
      </div>
      {" "}
      {" "}
      <button type="button" className="tvsg-chat-launcher" data-chat-toggle="" aria-expanded="false" aria-controls="tvsg-chat-panel" aria-label="Abrir denúncias e mensagens da TV Sucesso">
        {" "}
        <span className="tvsg-chat-launcher-badge" aria-hidden="true">
          {" "}
          <span className="tvsg-chat-launcher-ico is-open">
            {" "}
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
            </svg>
            {" "}
          </span>
          {" "}
          <span className="tvsg-chat-launcher-ico is-close">
            {" "}
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            {" "}
          </span>
          {" "}
          <span className="tvsg-chat-online-dot" />
          {" "}
        </span>
        {" "}
        <span className="tvsg-chat-launcher-copy">
          {" "}
          <span className="tvsg-chat-launcher-title">
            {"Denúncias e mensagens"}
          </span>
          {" "}
          <span className="tvsg-chat-launcher-sub">
            {"Redação TV Sucesso"}
          </span>
          {" "}
        </span>
        {" "}
      </button>
      {" "}
      {" "}
      <TvsgChatPanel />
      <TvsgChatLigacao />
      {" "}
    </div>
  );
}
