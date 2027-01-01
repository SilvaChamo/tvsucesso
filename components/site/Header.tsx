"use client";
import { usePathname } from "next/navigation";
import CinemaDireto from "./CinemaDireto";
export default function Header() {
  // a linha do menu vem certa logo do servidor: antes o Entretenimento aparecia activo e só depois mudava
  const caminho = usePathname();
  const aqui = (h: string) => h.replace("#entretenimento", "") === caminho || (h === "/programacao" && caminho.startsWith("/programacao/"));
  return (
    <>
      <CinemaDireto />
      <header data-elementor-type="header" data-elementor-id="67" className="elementor elementor-67 elementor-location-header" data-elementor-post-type="elementor_library">
      {" "}
      <div className="elementor-element elementor-element-c98014d elementor-hidden-mobile e-flex e-con-boxed e-con e-parent" data-id="c98014d" data-element_type="container" data-e-type="container" data-settings={"{\"background_background\":\"classic\",\"sticky\":\"top\",\"sticky_on\":[\"desktop\",\"tablet\",\"mobile\"],\"sticky_offset\":0,\"sticky_effects_offset\":0,\"sticky_anchor_link_offset\":0}"}>
        {" "}
        <div className="e-con-inner">
          {" "}
          <div className="elementor-element elementor-element-5f3355a e-con-full e-flex e-con e-child" data-id="5f3355a" data-element_type="container" data-e-type="container">
            {" "}
            <div className="elementor-element elementor-element-36cc9ad elementor-widget elementor-widget-image" data-id="36cc9ad" data-element_type="widget" data-e-type="widget" data-widget_type="image.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <a href="/">
                  {" "}
                  <img decoding="async" alt="" className="elementor-animation-grow attachment-large size-large wp-image-1647" height="512" src="/maquete-ficheiros/cbfe1cfb287e.jpg" width="512" />
                  {" "}
                </a>
                <span className="mq-proto">
                  <b>TV SUCESSO</b><small>Proposta</small>
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="elementor-element elementor-element-46aeaba e-con-full e-flex e-con e-child" data-id="46aeaba" data-element_type="container" data-e-type="container">
            {" "}
            <div className="elementor-element elementor-element-c2a5d16 elementor-nav-menu__align-end elementor-nav-menu--stretch elementor-nav-menu--dropdown-tablet elementor-nav-menu__text-align-aside elementor-nav-menu--toggle elementor-nav-menu--burger elementor-widget elementor-widget-nav-menu" data-id="c2a5d16" data-element_type="widget" data-e-type="widget" data-settings={"{\"full_width\":\"stretch\",\"layout\":\"horizontal\",\"submenu_icon\":{\"value\":\"<svg aria-hidden=\\\"true\\\" class=\\\"e-font-icon-svg e-fas-caret-down\\\" viewBox=\\\"0 0 320 512\\\" xmlns=\\\"http:\\/\\/www.w3.org\\/2000\\/svg\\\"><path d=\\\"M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z\\\"><\\/path><\\/svg>\",\"library\":\"fa-solid\"},\"toggle\":\"burger\"}"} data-widget_type="nav-menu.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <nav aria-label="Menu" className="elementor-nav-menu--main elementor-nav-menu__container elementor-nav-menu--layout-horizontal e--pointer-underline e--animation-fade">
                  {" "}
                  <ul id="menu-1-c2a5d16" className="elementor-nav-menu">
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-2536">
                      <a href="/" aria-current={aqui("/") ? "page" : undefined} className={"elementor-item" + (aqui("/") ? " elementor-item-active" : "")}>
                        {"Página inicial"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-4219">
                      <a href="/programacao" aria-current={aqui("/programacao") ? "page" : undefined} className={"elementor-item" + (aqui("/programacao") ? " elementor-item-active" : "")}>
                        {"Programação"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-5098">
                      <a href="/noticia" aria-current={aqui("/noticia") ? "page" : undefined} className={"elementor-item" + (aqui("/noticia") ? " elementor-item-active" : "")}>
                        {"Notícia"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-1634">
                      <a href="/entretenimento#reportagens" data-go="reportagens" aria-current={aqui("/entretenimento#reportagens") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento#reportagens") ? " elementor-item-active" : "")}>
                        {"Reportagens"}
                      </a>
                    </li>
                    {" "}
                    <li className={"menu-item menu-item-type-post_type menu-item-object-page menu-item-4254" + (aqui("/entretenimento") ? " current-menu-item page_item page-item-4240 current_page_item" : "")}>
                      <a href="/entretenimento#entretenimento" data-go="entretenimento" aria-current={aqui("/entretenimento") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento") ? " elementor-item-active" : "")}>
                        {"Entretenimento"}
                      </a>
                    </li>
                    {" "}
                  </ul>
                  {" "}
                </nav>
                {" "}
                <div className="elementor-menu-toggle" role="button" tabIndex={0} aria-label="Menu Toggle" aria-expanded="false">
                  {" "}
                  <svg aria-hidden="true" role="presentation" className="elementor-menu-toggle__icon--open e-font-icon-svg e-eicon-menu-bar" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
                    <path d="M104 333H896C929 333 958 304 958 271S929 208 896 208H104C71 208 42 237 42 271S71 333 104 333ZM104 583H896C929 583 958 554 958 521S929 458 896 458H104C71 458 42 487 42 521S71 583 104 583ZM104 833H896C929 833 958 804 958 771S929 708 896 708H104C71 708 42 737 42 771S71 833 104 833Z" />
                  </svg>
                  <svg aria-hidden="true" role="presentation" className="elementor-menu-toggle__icon--close e-font-icon-svg e-eicon-close" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
                    <path d="M742 167L500 408 258 167C246 154 233 150 217 150 196 150 179 158 167 167 154 179 150 196 150 212 150 229 154 242 171 254L408 500 167 742C138 771 138 800 167 829 196 858 225 858 254 829L496 587 738 829C750 842 767 846 783 846 800 846 817 842 829 829 842 817 846 804 846 783 846 767 842 750 829 737L588 500 833 258C863 229 863 200 833 171 804 137 775 137 742 167Z" />
                  </svg>
                  {" "}
                </div>
                {" "}
                <nav className="elementor-nav-menu--dropdown elementor-nav-menu__container" aria-hidden="true">
                  {" "}
                  <ul id="menu-2-c2a5d16" className="elementor-nav-menu">
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-2536">
                      <a href="/" aria-current={aqui("/") ? "page" : undefined} className={"elementor-item" + (aqui("/") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Página inicial"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-4219">
                      <a href="/programacao" aria-current={aqui("/programacao") ? "page" : undefined} className={"elementor-item" + (aqui("/programacao") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Programação"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-5098">
                      <a href="/noticia" aria-current={aqui("/noticia") ? "page" : undefined} className={"elementor-item" + (aqui("/noticia") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Notícia"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-1634">
                      <a href="/entretenimento#reportagens" data-go="reportagens" aria-current={aqui("/entretenimento#reportagens") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento#reportagens") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Reportagens"}
                      </a>
                    </li>
                    {" "}
                    <li className={"menu-item menu-item-type-post_type menu-item-object-page menu-item-4254" + (aqui("/entretenimento") ? " current-menu-item page_item page-item-4240 current_page_item" : "")}>
                      <a href="/entretenimento#entretenimento" data-go="entretenimento" aria-current={aqui("/entretenimento") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Entretenimento"}
                      </a>
                    </li>
                    {" "}
                  </ul>
                  {" "}
                </nav>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="elementor-element elementor-element-9ccc9f5 e-con-full e-flex e-con e-child" data-id="9ccc9f5" data-element_type="container" data-e-type="container">
            {" "}
            <div className="elementor-element elementor-element-1b04416 elementor-widget-tablet__width-initial elementor-widget elementor-widget-image" data-id="1b04416" data-element_type="widget" data-e-type="widget" data-widget_type="image.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <a href="/assistir-ao-vivo">
                  {" "}
                  <img loading="lazy" decoding="async" alt="" className="attachment-large size-large wp-image-4297" height="480" src="/maquete-ficheiros/02c22fe538cc.gif" width="480" />
                  {" "}
                </a>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="elementor-element elementor-element-2964c51 e-con-full e-flex e-con e-child" data-id="2964c51" data-element_type="container" data-e-type="container">
            {" "}
            <div className="elementor-element elementor-element-f604a96 elementor-view-default elementor-widget elementor-widget-icon" data-id="f604a96" data-element_type="widget" data-e-type="widget" data-widget_type="icon.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <div className="elementor-icon-wrapper">
                  {" "}
                  <a className="elementor-icon" href="/radio-sucesso" target="_blank">
                    {" "}
                    <svg aria-hidden="true" className="e-font-icon-svg e-fas-microphone" viewBox="0 0 352 512" xmlns="http://www.w3.org/2000/svg">
                      <path d="M176 352c53.02 0 96-42.98 96-96V96c0-53.02-42.98-96-96-96S80 42.98 80 96v160c0 53.02 42.98 96 96 96zm160-160h-16c-8.84 0-16 7.16-16 16v48c0 74.8-64.49 134.82-140.79 127.38C96.71 376.89 48 317.11 48 250.3V208c0-8.84-7.16-16-16-16H16c-8.84 0-16 7.16-16 16v40.16c0 89.64 63.97 169.55 152 181.69V464H96c-8.84 0-16 7.16-16 16v16c0 8.84 7.16 16 16 16h160c8.84 0 16-7.16 16-16v-16c0-8.84-7.16-16-16-16h-56v-33.77C285.71 418.47 352 344.9 352 256v-48c0-8.84-7.16-16-16-16z" />
                    </svg>
                    {" "}
                  </a>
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
      </div>
      {" "}
      <div className="elementor-element elementor-element-7650253 elementor-hidden-desktop elementor-hidden-tablet e-flex e-con-boxed e-con e-parent" data-id="7650253" data-element_type="container" data-e-type="container" data-settings={"{\"background_background\":\"classic\",\"sticky\":\"top\",\"sticky_on\":[\"desktop\",\"tablet\",\"mobile\"],\"sticky_offset\":0,\"sticky_effects_offset\":0,\"sticky_anchor_link_offset\":0}"}>
        {" "}
        <div className="e-con-inner">
          {" "}
          <div className="elementor-element elementor-element-112b950 e-con-full e-flex e-con e-child" data-id="112b950" data-element_type="container" data-e-type="container">
            {" "}
            <div className="elementor-element elementor-element-70e9382 elementor-widget elementor-widget-image" data-id="70e9382" data-element_type="widget" data-e-type="widget" data-widget_type="image.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <a href="/">
                  {" "}
                  <img decoding="async" alt="" className="attachment-large size-large wp-image-1647" height="512" src="/maquete-ficheiros/cbfe1cfb287e.jpg" width="512" />
                  {" "}
                </a>
                <span className="mq-proto">
                  <b>TV SUCESSO</b><small>Proposta</small>
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="elementor-element elementor-element-c951b11 e-con-full e-flex e-con e-child" data-id="c951b11" data-element_type="container" data-e-type="container">
            {" "}
            <div className="elementor-element elementor-element-15f8241 elementor-widget-mobile__width-initial elementor-widget elementor-widget-image" data-id="15f8241" data-element_type="widget" data-e-type="widget" data-widget_type="image.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <a href="/assistir-ao-vivo">
                  {" "}
                  <img loading="lazy" decoding="async" alt="" className="attachment-large size-large wp-image-4297" height="480" src="/maquete-ficheiros/02c22fe538cc.gif" width="480" />
                  {" "}
                </a>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="elementor-element elementor-element-a825028 elementor-view-default elementor-widget elementor-widget-icon" data-id="a825028" data-element_type="widget" data-e-type="widget" data-widget_type="icon.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <div className="elementor-icon-wrapper">
                  {" "}
                  <a className="elementor-icon" href="/radio-sucesso" target="_blank">
                    {" "}
                    <svg aria-hidden="true" className="e-font-icon-svg e-fas-microphone" viewBox="0 0 352 512" xmlns="http://www.w3.org/2000/svg">
                      <path d="M176 352c53.02 0 96-42.98 96-96V96c0-53.02-42.98-96-96-96S80 42.98 80 96v160c0 53.02 42.98 96 96 96zm160-160h-16c-8.84 0-16 7.16-16 16v48c0 74.8-64.49 134.82-140.79 127.38C96.71 376.89 48 317.11 48 250.3V208c0-8.84-7.16-16-16-16H16c-8.84 0-16 7.16-16 16v40.16c0 89.64 63.97 169.55 152 181.69V464H96c-8.84 0-16 7.16-16 16v16c0 8.84 7.16 16 16 16h160c8.84 0 16-7.16 16-16v-16c0-8.84-7.16-16-16-16h-56v-33.77C285.71 418.47 352 344.9 352 256v-48c0-8.84-7.16-16-16-16z" />
                    </svg>
                    {" "}
                  </a>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="elementor-element elementor-element-2cd5f49 elementor-nav-menu__align-end elementor-nav-menu--stretch elementor-nav-menu--dropdown-tablet elementor-nav-menu__text-align-aside elementor-nav-menu--toggle elementor-nav-menu--burger elementor-widget elementor-widget-nav-menu" data-id="2cd5f49" data-element_type="widget" data-e-type="widget" data-settings={"{\"full_width\":\"stretch\",\"layout\":\"horizontal\",\"submenu_icon\":{\"value\":\"<svg aria-hidden=\\\"true\\\" class=\\\"e-font-icon-svg e-fas-caret-down\\\" viewBox=\\\"0 0 320 512\\\" xmlns=\\\"http:\\/\\/www.w3.org\\/2000\\/svg\\\"><path d=\\\"M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z\\\"><\\/path><\\/svg>\",\"library\":\"fa-solid\"},\"toggle\":\"burger\"}"} data-widget_type="nav-menu.default">
              {" "}
              <div className="elementor-widget-container">
                {" "}
                <nav aria-label="Menu" className="elementor-nav-menu--main elementor-nav-menu__container elementor-nav-menu--layout-horizontal e--pointer-none">
                  {" "}
                  <ul id="menu-1-2cd5f49" className="elementor-nav-menu">
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-2536">
                      <a href="/" aria-current={aqui("/") ? "page" : undefined} className={"elementor-item" + (aqui("/") ? " elementor-item-active" : "")}>
                        {"Página inicial"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-4219">
                      <a href="/programacao" aria-current={aqui("/programacao") ? "page" : undefined} className={"elementor-item" + (aqui("/programacao") ? " elementor-item-active" : "")}>
                        {"Programação"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-5098">
                      <a href="/noticia" aria-current={aqui("/noticia") ? "page" : undefined} className={"elementor-item" + (aqui("/noticia") ? " elementor-item-active" : "")}>
                        {"Notícia"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-1634">
                      <a href="/entretenimento#reportagens" data-go="reportagens" aria-current={aqui("/entretenimento#reportagens") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento#reportagens") ? " elementor-item-active" : "")}>
                        {"Reportagens"}
                      </a>
                    </li>
                    {" "}
                    <li className={"menu-item menu-item-type-post_type menu-item-object-page menu-item-4254" + (aqui("/entretenimento") ? " current-menu-item page_item page-item-4240 current_page_item" : "")}>
                      <a href="/entretenimento#entretenimento" data-go="entretenimento" aria-current={aqui("/entretenimento") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento") ? " elementor-item-active" : "")}>
                        {"Entretenimento"}
                      </a>
                    </li>
                    {" "}
                  </ul>
                  {" "}
                </nav>
                {" "}
                <div className="elementor-menu-toggle" role="button" tabIndex={0} aria-label="Menu Toggle" aria-expanded="false">
                  {" "}
                  <svg aria-hidden="true" role="presentation" className="elementor-menu-toggle__icon--open e-font-icon-svg e-eicon-menu-bar" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
                    <path d="M104 333H896C929 333 958 304 958 271S929 208 896 208H104C71 208 42 237 42 271S71 333 104 333ZM104 583H896C929 583 958 554 958 521S929 458 896 458H104C71 458 42 487 42 521S71 583 104 583ZM104 833H896C929 833 958 804 958 771S929 708 896 708H104C71 708 42 737 42 771S71 833 104 833Z" />
                  </svg>
                  <svg aria-hidden="true" role="presentation" className="elementor-menu-toggle__icon--close e-font-icon-svg e-eicon-close" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
                    <path d="M742 167L500 408 258 167C246 154 233 150 217 150 196 150 179 158 167 167 154 179 150 196 150 212 150 229 154 242 171 254L408 500 167 742C138 771 138 800 167 829 196 858 225 858 254 829L496 587 738 829C750 842 767 846 783 846 800 846 817 842 829 829 842 817 846 804 846 783 846 767 842 750 829 737L588 500 833 258C863 229 863 200 833 171 804 137 775 137 742 167Z" />
                  </svg>
                  {" "}
                </div>
                {" "}
                <nav className="elementor-nav-menu--dropdown elementor-nav-menu__container" aria-hidden="true">
                  {" "}
                  <ul id="menu-2-2cd5f49" className="elementor-nav-menu">
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-2536">
                      <a href="/" aria-current={aqui("/") ? "page" : undefined} className={"elementor-item" + (aqui("/") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Página inicial"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-4219">
                      <a href="/programacao" aria-current={aqui("/programacao") ? "page" : undefined} className={"elementor-item" + (aqui("/programacao") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Programação"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-5098">
                      <a href="/noticia" aria-current={aqui("/noticia") ? "page" : undefined} className={"elementor-item" + (aqui("/noticia") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Notícia"}
                      </a>
                    </li>
                    {" "}
                    <li className="menu-item menu-item-type-post_type menu-item-object-page menu-item-1634">
                      <a href="/entretenimento#reportagens" data-go="reportagens" aria-current={aqui("/entretenimento#reportagens") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento#reportagens") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Reportagens"}
                      </a>
                    </li>
                    {" "}
                    <li className={"menu-item menu-item-type-post_type menu-item-object-page menu-item-4254" + (aqui("/entretenimento") ? " current-menu-item page_item page-item-4240 current_page_item" : "")}>
                      <a href="/entretenimento#entretenimento" data-go="entretenimento" aria-current={aqui("/entretenimento") ? "page" : undefined} className={"elementor-item" + (aqui("/entretenimento") ? " elementor-item-active" : "")} tabIndex={-1}>
                        {"Entretenimento"}
                      </a>
                    </li>
                    {" "}
                  </ul>
                  {" "}
                </nav>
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
    </header>
    </>
  );
}
