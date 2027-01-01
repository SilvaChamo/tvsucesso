/**
 * TV Sucesso — BBC-Inspired Editorial News Portal JS
 * Handles category filtering, live search, archive Load More, and dark video strip lightbox.
 *
 * @package TV_Schedule_Grid
 */
( function () {
	'use strict';

	const CFG   = window.tvsgConfig || {};
	const REST  = CFG.restBase || '/wp-json/tv-schedule/v1';
	const NONCE = CFG.nonce || '';

	function escHtml( str ) {
		return String( str == null ? '' : str )
			.replace( /&/g, '&amp;' )
			.replace( /</g, '&lt;' )
			.replace( />/g, '&gt;' )
			.replace( /"/g, '&quot;' )
			.replace( /'/g, '&#39;' );
	}

	function cleanTrp( str ) {
		return String( str == null ? '' : str ).replace( /#!trpst#[\s\S]*?#!trpen#/g, '' ).trim();
	}

	function buildCardHtml( art ) {
		const thumb = ( window.tvsgLeve || String )( art.thumb || art.thumb_lg || '' );
		const cat   = cleanTrp( art.category || '' );
		const date  = cleanTrp( art.date_rel || '' );
		return `
			<article class="tvsg-np-card">
				<a class="tvsg-np-link" href="${ escHtml( window.tvsgLocal( art.url ) ) }">
					<div class="tvsg-np-media">
						${ thumb
							? `<img class="tvsg-np-img" src="${ escHtml( thumb ) }" alt="${ escHtml( art.title ) }" loading="lazy" decoding="async" />`
							: `<div class="tvsg-np-placeholder" aria-hidden="true">TVS</div>` }
					</div>
					<h3 class="tvsg-np-h4">${ escHtml( cleanTrp( art.title ) ) }</h3>
					${ art.excerpt ? `<p class="tvsg-np-excerpt tvsg-np-excerpt-sm">${ escHtml( cleanTrp( art.excerpt ) ) }</p>` : '' }
					<div class="tvsg-np-meta">
						<span class="tvsg-np-time">${ escHtml( date ) }</span>
						${ cat ? `<span class="tvsg-np-sep" aria-hidden="true">|</span><span class="tvsg-np-cat">${ escHtml( cat ) }</span>` : '' }
					</div>
				</a>
			</article>
		`;
	}

	function buildLeadHtml( art ) {
		const thumb = ( window.tvsgLeve || String )( art.thumb_lg || art.thumb || '' );
		const cat   = cleanTrp( art.category || '' );
		const date  = cleanTrp( art.date_rel || '' );
		return `
			<article class="tvsg-np-split">
				<div class="tvsg-np-split-text">
					<a class="tvsg-np-link" href="${ escHtml( window.tvsgLocal( art.url ) ) }">
						<h2 class="tvsg-np-h1">${ escHtml( cleanTrp( art.title ) ) }</h2>
						${ art.excerpt ? `<p class="tvsg-np-lead-excerpt">${ escHtml( cleanTrp( art.excerpt ) ) }</p>` : '' }
						<div class="tvsg-np-meta">
							<span class="tvsg-np-time">${ escHtml( date ) }</span>
							${ cat ? `<span class="tvsg-np-sep" aria-hidden="true">|</span><span class="tvsg-np-cat">${ escHtml( cat ) }</span>` : '' }
						</div>
					</a>
				</div>
				<a class="tvsg-np-split-media" href="${ escHtml( window.tvsgLocal( art.url ) ) }">
					<div class="tvsg-np-media">
						${ thumb
							? `<img class="tvsg-np-img" src="${ escHtml( thumb ) }" alt="${ escHtml( art.title ) }" loading="eager" decoding="async" />`
							: `<div class="tvsg-np-placeholder" aria-hidden="true">TVS</div>` }
					</div>
				</a>
			</article>
		`;
	}

	function initPortal( root ) {
		if ( root.dataset.tvsgNpReady === '1' ) return;
		root.dataset.tvsgNpReady = '1';

		const perPage        = parseInt( root.dataset.perPage, 10 ) || 8;
		const frontpage      = root.querySelector( '[data-np-frontpage]' );
		const filteredView   = root.querySelector( '[data-np-filtered-view]' );
		const filteredHead   = root.querySelector( '[data-np-filtered-heading]' );
		const filteredCount  = root.querySelector( '[data-np-filtered-count]' );
		const filteredLead   = root.querySelector( '[data-np-filtered-lead]' );
		const filteredGrid   = root.querySelector( '[data-np-filtered-grid]' );
		const filteredEmpty  = root.querySelector( '[data-np-filtered-empty]' );
		const filteredLoad   = root.querySelector( '[data-np-filtered-loadmore]' );
		const backBtn        = root.querySelector( '[data-np-back-home]' );
		const searchInput    = root.querySelector( '.tvsg-np-search-input' );
		const navTabs        = root.querySelectorAll( '[data-np-cat]' );
		const jumpBtns       = root.querySelectorAll( '[data-np-jump-cat]' );

		let activeCat      = 'all';
		let activeSearch   = '';
		let filteredPage   = 1;
		let filteredMore   = false;
		let filterLoading  = false;
		let filterSeq      = 0;
		let searchTimer    = null;

		function setActiveTab( slug ) {
			navTabs.forEach( ( tab ) => {
				const isMatch = ( tab.dataset.npCat || 'all' ) === slug;
				tab.classList.toggle( 'is-active', isMatch );
				tab.setAttribute( 'aria-selected', isMatch ? 'true' : 'false' );
			} );
		}

		function showFrontpage() {
			filterSeq++; // um pedido de categoria ainda a caminho já não troca a página
			filterLoading = false;
			root.querySelectorAll( '.is-loading' ).forEach( ( e ) => e.classList.remove( 'is-loading' ) );
			activeCat    = 'all';
			activeSearch = '';
			if ( searchInput ) searchInput.value = '';
			setActiveTab( 'all' );
			root.closest( '.mq-categoria' )?.classList.remove( 'mq-categoria' );
			if ( filteredView ) filteredView.style.display = 'none';
			if ( frontpage )    frontpage.style.display    = '';
		}

		function fetchFiltered( page, replace, headingLabel ) {
			if ( ! filteredView || ! filteredGrid ) return;
			if ( ! replace && filterLoading ) return;
			filterLoading = true;
			const seq = ++filterSeq;

			// o que está no ecrã fica até o novo chegar (passado 1s escurece um pouco)
			const noEcra = frontpage && frontpage.style.display !== 'none' ? [ frontpage ] : [ filteredGrid, filteredLead ];
			if ( replace ) noEcra.forEach( ( e ) => e && e.classList.add( 'is-loading' ) );

			const btn = filteredLoad ? filteredLoad.querySelector( '.tvsg-np-load-btn' ) : null;
			if ( btn ) {
				btn.disabled    = true;
				btn.textContent = 'A carregar…';
			}

			const params = new URLSearchParams( {
				category: activeCat === 'all' ? '' : activeCat,
				search: activeSearch,
				page: String( page ),
				per_page: String( replace ? perPage + 1 : perPage ),
			} );

			fetch( `/api/noticias-do-site?${ params.toString() }` )
				.then( ( r ) => r.json() )
				.then( async ( data ) => {
					// a imagem da notícia principal chega antes da troca (no máximo 2s)
					const capa = replace && data.items && data.items[0] && new DOMParser().parseFromString( buildLeadHtml( data.items[0] ), 'text/html' ).querySelector( 'img' );
					if ( capa ) {
						const im = new Image();
						im.src = capa.getAttribute( 'src' );
						await Promise.race( [ im.decode().catch( () => {} ), new Promise( ( ok ) => setTimeout( ok, 2000 ) ) ] );
					}
					if ( seq !== filterSeq ) return;
					if ( frontpage ) frontpage.classList.remove( 'is-loading' );
					if ( frontpage ) frontpage.style.display = 'none';
					filteredView.style.display = '';
					filterLoading = false;
					filteredGrid.classList.remove( 'is-loading' );
					if ( filteredLead ) filteredLead.classList.remove( 'is-loading' );

					const items = Array.isArray( data.items ) ? data.items : [];
					const total = data.total || 0;

					if ( filteredHead ) {
						if ( activeSearch ) {
							filteredHead.textContent = `Resultados para "${ activeSearch }"`;
						} else if ( data.category_name ) {
							filteredHead.textContent = data.category_name;
						}
					}
					if ( filteredCount ) {
						filteredCount.textContent = total === 1 ? '1 artigo' : `${ total } artigos`;
					}

					if ( replace ) {
						filteredGrid.innerHTML = '';
						if ( filteredLead ) filteredLead.innerHTML = '';

						if ( items.length > 0 && filteredLead && ! activeSearch ) {
							filteredLead.innerHTML     = buildLeadHtml( items[0] );
							filteredLead.style.display = '';
							items.slice( 1 ).forEach( ( art ) => {
								filteredGrid.insertAdjacentHTML( 'beforeend', buildCardHtml( art ) );
							} );
						} else {
							if ( filteredLead ) filteredLead.style.display = 'none';
							items.forEach( ( art ) => {
								filteredGrid.insertAdjacentHTML( 'beforeend', buildCardHtml( art ) );
							} );
						}
					} else {
						items.forEach( ( art ) => {
							filteredGrid.insertAdjacentHTML( 'beforeend', buildCardHtml( art ) );
						} );
					}

					filteredPage = data.page || page;
					filteredMore = !! data.has_more;

					if ( filteredEmpty ) {
						filteredEmpty.style.display = ( total === 0 ) ? 'block' : 'none';
						( filteredEmpty.querySelector( 'p' ) || filteredEmpty ).textContent = activeSearch ? 'Nenhum artigo encontrado para esta pesquisa' : 'Nenhum artigo encontrado nesta categoria';
					}
					if ( filteredLoad ) {
						filteredLoad.style.display = filteredMore ? '' : 'none';
						if ( btn ) {
							btn.disabled    = false;
							btn.textContent = 'Carregar mais notícias';
						}
					}
				} )
				.catch( () => {
					if ( seq !== filterSeq ) return;
					filterLoading = false;
					filteredGrid.classList.remove( 'is-loading' );
					if ( frontpage ) frontpage.classList.remove( 'is-loading' );
					if ( filteredLead ) filteredLead.classList.remove( 'is-loading' );
					if ( btn ) {
						btn.disabled    = false;
						btn.textContent = 'Carregar mais notícias';
					}
				} );
		}

		function openCategory( slug, label ) {
			if ( ! slug || slug === 'all' ) {
				showFrontpage();
				return;
			}
			activeCat    = slug;
			activeSearch = '';
			if ( searchInput ) searchInput.value = '';
			setActiveTab( slug );
			fetchFiltered( 1, true, label || slug );
		}

		// cada categoria e a sua imagem principal pedem-se em segundo plano: ao clicar já cá estão
		setTimeout( () => navTabs.forEach( ( tab ) => {
			const cat = tab.dataset.npCat || 'all';
			if ( cat === 'all' ) return;
			fetch( `/api/noticias-do-site?${ new URLSearchParams( { category: cat, search: '', page: '1', per_page: String( perPage + 1 ) } ) }` )
				.then( ( r ) => r.json() )
				.then( ( d ) => {
					const capa = d.items && d.items[0] && new DOMParser().parseFromString( buildLeadHtml( d.items[0] ), 'text/html' ).querySelector( 'img' );
					if ( capa ) new Image().src = capa.getAttribute( 'src' );
				} )
				.catch( () => {} );
		} ), 1200 );

		navTabs.forEach( ( tab ) => {
			tab.addEventListener( 'click', () => {
				openCategory( tab.dataset.npCat || 'all', tab.dataset.npCatName || tab.textContent.trim() );
			} );
		} );

		// Vindo da página inicial (/noticia?categoria=…): abre a categoria sem passar pela capa
		const pedida = new URLSearchParams( window.location.search ).get( 'categoria' );
		if ( pedida ) {
			activeCat = pedida === 'todas' ? 'all' : pedida;
			setActiveTab( activeCat );
			fetchFiltered( 1, true, pedida === 'todas' ? 'Notícias' : '' );
		}

		jumpBtns.forEach( ( btn ) => {
			btn.addEventListener( 'click', () => {
				openCategory( btn.dataset.npJumpCat || 'all', btn.dataset.npCatName || '' );
			} );
		} );

		if ( backBtn ) {
			backBtn.addEventListener( 'click', showFrontpage );
		}

		if ( filteredLoad ) {
			const loadBtn = filteredLoad.querySelector( '.tvsg-np-load-btn' );
			if ( loadBtn ) {
				loadBtn.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					if ( filteredMore && ! filterLoading ) {
						fetchFiltered( filteredPage + 1, false, '' );
					}
				} );
			}
		}

		if ( searchInput ) {
			searchInput.addEventListener( 'input', () => {
				clearTimeout( searchTimer );
				searchTimer = setTimeout( () => {
					const q = searchInput.value.trim();
					if ( q === '' ) {
						if ( activeCat !== 'all' ) {
							openCategory( activeCat, '' );
						} else {
							showFrontpage();
						}
						return;
					}
					activeSearch = q;
					activeCat    = 'all';
					setActiveTab( 'all' );
					fetchFiltered( 1, true, `Resultados para "${ q }"` );
				}, 320 );
			} );
		}

		// ── Bottom Archive "Carregar mais notícias" ────────────────────
		const archiveGrid = root.querySelector( '[data-np-archive-grid]' );
		const archiveLoad = root.querySelector( '[data-np-archive-loadmore]' );
		const archiveCnt  = root.querySelector( '[data-np-archive-count]' );

		if ( archiveGrid && archiveLoad ) {
			let archivePage    = 1;
			let archiveMore    = archiveLoad.dataset.hasMore === '1';
			let archiveLoading = false;
			const initCat      = root.dataset.initialCategory || '';
			const archiveBtn   = archiveLoad.querySelector( '.tvsg-np-load-btn' );

			if ( archiveBtn ) {
				archiveBtn.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					if ( ! archiveMore || archiveLoading ) return;
					archiveLoading = true;
					archiveBtn.disabled    = true;
					archiveBtn.textContent = 'A carregar…';

					const params = new URLSearchParams( {
						category: initCat,
						page: String( archivePage + 1 ),
						per_page: String( perPage ),
					} );

					fetch( `/api/noticias-do-site?${ params.toString() }`, { headers: { } } )
						.then( ( r ) => r.json() )
						.then( ( data ) => {
							archiveLoading = false;
							const items = Array.isArray( data.items ) ? data.items : [];
							items.forEach( ( art ) => {
								archiveGrid.insertAdjacentHTML( 'beforeend', buildCardHtml( art ) );
							} );
							archivePage = data.page || ( archivePage + 1 );
							archiveMore = !! data.has_more;

							const shown = archiveGrid.querySelectorAll( '.tvsg-np-card' ).length;
							const total = data.total || parseInt( archiveLoad.dataset.total, 10 ) || shown;
							if ( archiveCnt ) {
								archiveCnt.textContent = `A mostrar ${ shown } de ${ total } artigos`;
							}
							if ( ! archiveMore ) {
								archiveLoad.style.display = 'none';
							} else {
								archiveBtn.disabled    = false;
								archiveBtn.textContent = 'Carregar mais notícias';
							}
						} )
						.catch( () => {
							archiveLoading = false;
							archiveBtn.disabled    = false;
							archiveBtn.textContent = 'Carregar mais notícias';
						} );
				} );
			}
		}

		// ── Dark "PARA ASSISTIR" Video Strip + Lazy YouTube Lightbox ───
		const videoBand = root.querySelector( '[data-np-video-band]' );
		if ( videoBand ) {
			const track    = videoBand.querySelector( '[data-np-video-track]' );
			const prevBtn  = videoBand.querySelector( '.tvsg-np-vprev' );
			const nextBtn  = videoBand.querySelector( '.tvsg-np-vnext' );
			const lightbox = videoBand.querySelector( '.tvsg-np-lightbox' );

			if ( track && prevBtn && nextBtn ) {
				const step = () => Math.max( 280, track.clientWidth * 0.78 );
				prevBtn.addEventListener( 'click', () => track.scrollBy( { left: -step(), behavior: 'smooth' } ) );
				nextBtn.addEventListener( 'click', () => track.scrollBy( { left: step(), behavior: 'smooth' } ) );
			}

			if ( lightbox ) {
				// Portal to document.body so Elementor containers never clip the video lightbox.
				if ( lightbox.parentNode !== document.body ) {
					document.body.appendChild( lightbox );
				}

				const closeLb = () => {
					lightbox.style.display = 'none';
					lightbox.innerHTML     = '';
					document.body.style.overflow = '';
				};

				const openVideo = ( vid ) => {
					if ( ! vid || ! vid.id ) return;
					// Pause Live Radio so video & radio audio never overlap.
					const payload = { type: 'tv-play', sender: 'np_vid', ts: Date.now() };
					try { window.dispatchEvent( new CustomEvent( 'tvsg:media-bus', { detail: payload } ) ); } catch ( e ) {}
					if ( typeof BroadcastChannel !== 'undefined' ) {
						try {
							const ch = new BroadcastChannel( 'tvsg_media_bus' );
							ch.postMessage( payload );
							ch.close();
						} catch ( e ) {}
					}
					try { localStorage.setItem( 'tvsg_media_signal', JSON.stringify( payload ) ); } catch ( e ) {}
					const embedUrl = `${ vid.embed_url || `https://www.youtube-nocookie.com/embed/${ encodeURIComponent( vid.id ) }` }?autoplay=1&rel=0&modestbranding=1`;
					lightbox.innerHTML = `
						<div class="tvsg-fb-lightbox-dialog is-landscape" role="document">
							<div class="tvsg-fb-lightbox-bar">
								<div class="tvsg-fb-lightbox-title-wrap">
									<span class="tvsg-fb-lightbox-title">${ escHtml( vid.title || '' ) }</span>
								</div>
								<div class="tvsg-fb-lightbox-actions">
									<a class="tvsg-fb-ext-link tvsg-yt-ext-link" href="${ escHtml( vid.url || '#' ) }" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
									<button type="button" class="tvsg-fb-lightbox-close" aria-label="Fechar">
										<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
									</button>
								</div>
							</div>
							<div class="tvsg-fb-iframe-wrap">
								<iframe src="${ escHtml( embedUrl ) }" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen="true" referrerpolicy="strict-origin-when-cross-origin" frameborder="0" title="${ escHtml( vid.title || 'YouTube' ) }"></iframe>
							</div>
						</div>
					`;
					lightbox.style.display = 'flex';
					document.body.style.overflow = 'hidden';
					const closeBtn = lightbox.querySelector( '.tvsg-fb-lightbox-close' );
					if ( closeBtn ) {
						closeBtn.addEventListener( 'click', closeLb );
						closeBtn.focus();
					}
				};

				lightbox.addEventListener( 'click', ( e ) => {
					if ( e.target === lightbox ) closeLb();
				} );
				document.addEventListener( 'keydown', ( e ) => {
					if ( e.key === 'Escape' && lightbox.style.display === 'flex' ) closeLb();
				} );

				videoBand.querySelectorAll( '[data-np-video]' ).forEach( ( card ) => {
					const launch = () => {
						try {
							openVideo( JSON.parse( card.getAttribute( 'data-np-video' ) || '{}' ) );
						} catch ( e ) {}
					};
					card.addEventListener( 'click', launch );
					card.addEventListener( 'keydown', ( e ) => {
						if ( e.key === 'Enter' || e.key === ' ' ) {
							e.preventDefault();
							launch();
						}
					} );
				} );
			}
		}
	}

	// ─────────────────────────────────────────────────────────────
	// Standalone Randomized Auto-Rotating Homepage Hero ([tv_news_hero])
	// ─────────────────────────────────────────────────────────────
	function decodeBase64Json( b64 ) {
		if ( ! b64 ) return [];
		try {
			const bin   = atob( b64 );
			const bytes = new Uint8Array( bin.length );
			for ( let i = 0; i < bin.length; i++ ) {
				bytes[ i ] = bin.charCodeAt( i );
			}
			const str = typeof TextDecoder !== 'undefined'
				? new TextDecoder( 'utf-8' ).decode( bytes )
				: decodeURIComponent( escape( bin ) );
			const parsed = JSON.parse( str );
			return Array.isArray( parsed ) ? parsed : [];
		} catch ( e ) {
			return [];
		}
	}

	function shuffleArray( arr ) {
		const copy = arr.slice();
		for ( let i = copy.length - 1; i > 0; i-- ) {
			const j = Math.floor( Math.random() * ( i + 1 ) );
			const tmp = copy[ i ];
			copy[ i ] = copy[ j ];
			copy[ j ] = tmp;
		}
		return copy;
	}

	function buildHeroMediaHtml( art, isLarge ) {
		const src = ( window.tvsgLeve || String )( isLarge ? ( art.thumb_lg || art.thumb || '' ) : ( art.thumb || art.thumb_lg || '' ) );
		return `
			<div class="tvsg-np-media">
				${ src
					? `<img class="tvsg-np-img" src="${ escHtml( src ) }" alt="${ escHtml( cleanTrp( art.title ) ) }" loading="eager" decoding="async" />`
					: `<div class="tvsg-np-placeholder" aria-hidden="true">TVS</div>` }
			</div>
		`;
	}

	function buildHeroMetaHtml( art ) {
		const cat  = cleanTrp( art.category || '' );
		const date = cleanTrp( art.date_rel || '' );
		return `
			<div class="tvsg-np-meta">
				<span class="tvsg-np-time">${ escHtml( date ) }</span>
				${ cat ? `<span class="tvsg-np-sep" aria-hidden="true">|</span><span class="tvsg-np-cat">${ escHtml( cat ) }</span>` : '' }
			</div>
		`;
	}

	function initNewsHero( root ) {
		if ( root.dataset.tvsgNpHeroReady === '1' ) return;
		root.dataset.tvsgNpHeroReady = '1';

		const stage = root.querySelector( '[data-np-hero-stage]' );
		const pool  = decodeBase64Json( root.getAttribute( 'data-pool-b64' ) || '' ).slice( 0, 5 );

		// 1. Top Split Featured Card — Automatic Random Rotation
		if ( stage && pool.length > 1 ) {
			const intervalSec = parseInt( root.dataset.interval, 10 ) || 0;
			const shuffleBtn  = root.querySelector( '[data-np-hero-shuffle]' );
			const toggleBtn   = root.querySelector( '[data-np-hero-toggle]' );
			const progressEl  = document.querySelector( '[data-np-hero-progress]' ); // o contador fica junto ao título

			let lastLeadId = parseInt( root.dataset.leadId, 10 ) || 0;
			let isHovered  = false;
			let isPaused   = false;
			let elapsedMs  = 0;
			let lastTick   = Date.now();

			// Contador: a linha longa enche com o tempo do slide; ao lado, o número de cada notícia.
			let atual = Math.max( 0, pool.findIndex( ( a ) => a.id === lastLeadId ) );
			const numeros = pool.map( ( a, i ) => {
				const n = document.createElement( 'span' );
				n.textContent = i + 1;
				n.classList.toggle( 'is-ativo', i === atual );
				return n;
			} );
			if ( progressEl ) {
				const caixa = document.createElement( 'span' );
				caixa.className = 'mq-contador';
				caixa.setAttribute( 'aria-hidden', 'true' );
				caixa.append( ...numeros );
				progressEl.parentElement.after( caixa );
			}
			function encher( pct ) {
				numeros.forEach( ( n, i ) => n.classList.toggle( 'is-ativo', i === atual ) );
				if ( progressEl ) progressEl.style.width = `${ pct }%`;
			}

			function pickNextLead( passo ) {
				atual = ( atual + passo + pool.length ) % pool.length;
				encher( 0 );
				return pool[ atual ];
			}

			function renderSplitLead( art ) {
				// Destaque: etiqueta por cima do título e data por extenso.
				const cat = cleanTrp( art.category || '' );
				const d   = new Date( art.date_iso );
				const mes = d.toLocaleDateString( 'pt-PT', { month: 'long', timeZone: 'UTC' } );
				const data = `${ d.getUTCDate() } de ${ mes[ 0 ].toUpperCase() + mes.slice( 1 ) } de ${ d.getUTCFullYear() }`;
				return `
					<article class="tvsg-np-split tvsg-np-home-lead">
						<div class="tvsg-np-split-text">
							<a class="tvsg-np-link" href="${ escHtml( window.tvsgLocal( art.url ) ) }">
								${ cat ? `<span class="mq-cat">${ escHtml( cat ) }</span>` : '' }
								<h2 class="tvsg-np-h1">${ escHtml( cleanTrp( art.title ) ) }</h2>
								${ art.excerpt ? `<p class="tvsg-np-lead-excerpt">${ escHtml( cleanTrp( art.excerpt ) ) }</p>` : '' }
								<div class="tvsg-np-meta"><span class="tvsg-np-time">${ data }</span></div>
							</a>
						</div>
						<a class="tvsg-np-split-media" href="${ escHtml( window.tvsgLocal( art.url ) ) }">
							${ buildHeroMediaHtml( art, true ) }
						</a>
					</article>
				`;
			}

			// O texto do slide entra de baixo para cima, uma linha de cada vez.
			function entrarTexto() {
				const texto = stage.querySelector( '.tvsg-np-split-text' );
				if ( ! texto ) return;
				texto.querySelectorAll( '.tvsg-np-h1, .tvsg-np-lead-excerpt' ).forEach( ( el ) => {
					const palavras = el.textContent.trim().split( /\s+/ ).map( ( p ) => {
						const s = document.createElement( 'span' );
						s.className = 'mq-palavra';
						s.textContent = p;
						return s;
					} );
					el.replaceChildren( ...palavras.flatMap( ( s ) => [ s, ' ' ] ) );
				} );
				let linha = -1;
				let topo  = null;
				texto.querySelectorAll( '.mq-cat, .mq-palavra, .tvsg-np-meta' ).forEach( ( s ) => {
					const y = Math.round( s.getBoundingClientRect().top );
					if ( y !== topo ) { topo = y; linha++; }
					s.style.animationDelay = `${ linha * 0.09 }s`;
				} );
				texto.classList.add( 'mq-entra' );
			}

			// Dissolve: a imagem nova aparece aos poucos por cima da anterior, só depois de carregada.
			function trocarImagem( nova ) {
				const quadro = stage.querySelector( '.tvsg-np-split-media' );
				const caixa  = quadro.querySelector( '.tvsg-np-media' );
				const origem = nova.querySelector( '.tvsg-np-img' );
				quadro.href = nova.getAttribute( 'href' );
				if ( ! origem ) return;
				const img = document.importNode( origem, true );
				img.decode().catch( () => {} ).then( () => {
					if ( quadro.getAttribute( 'href' ) !== nova.getAttribute( 'href' ) ) return;
					caixa.append( img );
					img.animate( [ { opacity: 0 }, { opacity: 1 } ], { duration: 800, easing: 'ease-in-out' } ).onfinish = () => {
						while ( img.previousElementSibling ) img.previousElementSibling.remove();
					};
				} );
			}

			function rotateLeadNow( passo = 1 ) {
				elapsedMs = 0;
				encher( 0 );
				stage.classList.add( 'is-fading' );
				setTimeout( () => {
					const nextArt = pickNextLead( passo );
					if ( nextArt ) {
						// só o texto e a imagem mudam: os botões e o contador ficam no cartão
						const novo = document.createElement( 'template' );
						novo.innerHTML = renderSplitLead( nextArt );
						stage.querySelector( '.tvsg-np-split-text > a' ).replaceWith( novo.content.querySelector( '.tvsg-np-split-text > a' ) );
						trocarImagem( novo.content.querySelector( '.tvsg-np-split-media' ) );
						entrarTexto();
					}
					requestAnimationFrame( () => stage.classList.remove( 'is-fading' ) );
				}, 260 );
			}

			if ( shuffleBtn ) {
				shuffleBtn.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					rotateLeadNow( 1 );
				} );
			}

			const prevBtn = root.querySelector( '[data-np-hero-prev]' );
			if ( prevBtn ) prevBtn.addEventListener( 'click', () => rotateLeadNow( -1 ) );

			if ( toggleBtn ) {
				toggleBtn.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					isPaused = ! isPaused;
					toggleBtn.classList.toggle( 'is-active', isPaused );
					toggleBtn.setAttribute( 'aria-pressed', isPaused ? 'true' : 'false' );
					toggleBtn.textContent = isPaused ? '▶ Retomar' : '❚❚ Pausar';
				} );
			}

			stage.addEventListener( 'mouseenter', () => { isHovered = true; } );
			stage.addEventListener( 'mouseleave', () => { isHovered = false; lastTick = Date.now(); } );

			if ( intervalSec > 0 ) {
				const periodMs = Math.max( 4000, intervalSec * 1000 );
				setInterval( () => {
					const now = Date.now();
					const dt  = Math.min( 500, now - lastTick );
					lastTick  = now;

					if ( isHovered || isPaused || document.hidden ) return;

					elapsedMs += dt;
					encher( Math.min( 100, ( elapsedMs / periodMs ) * 100 ) );
					if ( elapsedMs >= periodMs ) {
						rotateLeadNow();
					}
				}, 200 );
			}
		}

		// 2. Bottom 4-Card Continuous Auto-Gliding News Carousel
		const carWrap = root.querySelector( '[data-np-home-carousel]' );
		const track   = root.querySelector( '[data-np-home-track]' );
		if ( carWrap && track ) {
			const prevBtn = carWrap.querySelector( '.tvsg-np-hprev' );
			const nextBtn = carWrap.querySelector( '.tvsg-np-hnext' );

			let isInfinite   = false;
			let loopWidth    = 0;
			let scrollFloat  = 0;
			let carHovered   = false;
			let touchPaused  = false;
			let touchTimer   = null;
			let animPaused   = false;
			let isDown       = false;
			let dragged      = false;
			let startX       = 0;
			let startLeft    = 0;
			let lastTs       = 0;

			const prefersReduced = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
			const SPEED_PX_SEC   = 28;

			const origCards = Array.from( track.children );
			if ( origCards.length >= 2 ) {
				const copies = track.scrollWidth <= track.clientWidth * 1.3 ? 2 : 1;
				const frag   = document.createDocumentFragment();
				for ( let c = 0; c < copies; c++ ) {
					origCards.forEach( ( card ) => {
						const clone = card.cloneNode( true );
						clone.classList.add( 'is-carousel-clone' );
						clone.setAttribute( 'aria-hidden', 'true' );
						frag.appendChild( clone );
					} );
				}
				track.appendChild( frag );
				track.classList.add( 'is-infinite' );
				isInfinite  = true;
				loopWidth   = track.scrollWidth / ( copies + 1 );
				scrollFloat = track.scrollLeft;
			}

			function recalcLoop() {
				if ( ! isInfinite ) return;
				const total = track.children.length;
				const orig  = track.querySelectorAll( ':scope > :not(.is-carousel-clone)' ).length;
				if ( orig > 0 && total > orig ) {
					loopWidth = track.scrollWidth / ( total / orig );
				}
			}

			function wrapPos() {
				if ( ! isInfinite || loopWidth <= 0 ) return;
				if ( track.scrollLeft >= loopWidth ) {
					track.scrollLeft -= loopWidth;
					scrollFloat = track.scrollLeft;
				} else if ( track.scrollLeft <= 0 ) {
					track.scrollLeft += loopWidth;
					scrollFloat = track.scrollLeft;
				}
			}

			function tick( ts ) {
				if ( ! lastTs ) lastTs = ts;
				const dt = Math.min( 0.05, ( ts - lastTs ) / 1000 );
				lastTs = ts;

				if ( isInfinite && ! prefersReduced && ! carHovered && ! isDown && ! touchPaused && ! animPaused && ! document.hidden && loopWidth > 0 ) {
					scrollFloat += SPEED_PX_SEC * dt;
					if ( scrollFloat >= loopWidth ) scrollFloat -= loopWidth;
					track.scrollLeft = scrollFloat;
				} else {
					scrollFloat = track.scrollLeft;
				}
				requestAnimationFrame( tick );
			}

			function nudge( dir ) {
				if ( ! isInfinite ) {
					track.scrollBy( { left: dir * Math.max( 260, track.clientWidth * 0.75 ), behavior: 'smooth' } );
					return;
				}
				animPaused = true;
				const firstCard = track.firstElementChild;
				const step      = firstCard ? ( firstCard.getBoundingClientRect().width + 20 ) * 2 : 360;
				let target      = track.scrollLeft + dir * step;
				if ( target < 0 ) {
					track.scrollLeft += loopWidth;
					target += loopWidth;
				} else if ( target >= loopWidth * 1.5 ) {
					track.scrollLeft -= loopWidth;
					target -= loopWidth;
				}
				track.scrollTo( { left: target, behavior: 'smooth' } );
				setTimeout( () => {
					wrapPos();
					scrollFloat = track.scrollLeft;
					animPaused  = false;
				}, 460 );
			}

			if ( prevBtn ) prevBtn.addEventListener( 'click', () => nudge( -1 ) );
			if ( nextBtn ) nextBtn.addEventListener( 'click', () => nudge( 1 ) );

			carWrap.addEventListener( 'mouseenter', () => { carHovered = true; } );
			carWrap.addEventListener( 'mouseleave', () => { carHovered = false; } );

			track.addEventListener( 'touchstart', () => {
				touchPaused = true;
				clearTimeout( touchTimer );
			}, { passive: true } );
			track.addEventListener( 'touchend', () => {
				clearTimeout( touchTimer );
				touchTimer = setTimeout( () => {
					wrapPos();
					scrollFloat = track.scrollLeft;
					touchPaused = false;
				}, 2200 );
			}, { passive: true } );

			track.addEventListener( 'mousedown', ( e ) => {
				if ( e.button !== 0 ) return;
				isDown    = true;
				dragged   = false;
				startX    = e.pageX;
				startLeft = track.scrollLeft;
				track.classList.add( 'is-dragging' );
			} );
			window.addEventListener( 'mouseup', () => {
				if ( ! isDown ) return;
				isDown = false;
				track.classList.remove( 'is-dragging' );
				wrapPos();
				scrollFloat = track.scrollLeft;
				if ( dragged ) setTimeout( () => { dragged = false; }, 50 );
			} );
			track.addEventListener( 'mousemove', ( e ) => {
				if ( ! isDown ) return;
				const dx = e.pageX - startX;
				if ( Math.abs( dx ) > 6 ) {
					dragged = true;
					e.preventDefault();
					track.scrollLeft = startLeft - dx * 1.15;
					scrollFloat      = track.scrollLeft;
				}
			} );
			track.addEventListener( 'click', ( e ) => {
				if ( dragged ) e.preventDefault();
			}, true );

			window.addEventListener( 'resize', recalcLoop );
			setTimeout( recalcLoop, 300 );
			requestAnimationFrame( tick );
		}
	}

	// ─────────────────────────────────────────────────────────────
	// Ad Click & Viewable Impression Tracking (TVSG_Ads)
	// ─────────────────────────────────────────────────────────────
	function trackAdEvent( adId, type ) {
		if ( ! adId ) return;
		const endpoint = `${ REST }/ads/${ encodeURIComponent( adId ) }/${ type }`;
		if ( navigator.sendBeacon ) {
			try {
				const blob = new Blob( [ '' ], { type: 'application/x-www-form-urlencoded' } );
				if ( navigator.sendBeacon( endpoint, blob ) ) return;
			} catch ( e ) {}
		}
		fetch( endpoint, {
			method: 'POST',
			keepalive: true,
			headers: { },
		} ).catch( () => {} );
	}

	function initAdTracking() {
		// Click tracking (left & middle click)
		document.querySelectorAll( '[data-tvsg-ad-click]' ).forEach( ( link ) => {
			if ( link.dataset.tvsgAdBound === '1' ) return;
			link.dataset.tvsgAdBound = '1';
			const adId = link.getAttribute( 'data-tvsg-ad-click' );
			link.addEventListener( 'click', () => trackAdEvent( adId, 'click' ) );
			link.addEventListener( 'auxclick', ( e ) => {
				if ( e.button === 1 ) trackAdEvent( adId, 'click' );
			} );
		} );

		// Viewable impression tracking (counted once per page load when 35% visible)
		const adSlots = Array.from( document.querySelectorAll( '[data-tvsg-ad-id]' ) ).filter(
			( el ) => el.dataset.tvsgAdImprBound !== '1'
		);
		if ( ! adSlots.length ) return;

		if ( 'IntersectionObserver' in window ) {
			const io = new IntersectionObserver( ( entries ) => {
				entries.forEach( ( entry ) => {
					if ( ! entry.isIntersecting ) return;
					const el   = entry.target;
					const adId = el.getAttribute( 'data-tvsg-ad-id' );
					io.unobserve( el );
					if ( el.dataset.tvsgAdCounted === '1' ) return;
					el.dataset.tvsgAdCounted = '1';
					trackAdEvent( adId, 'impression' );
				} );
			}, { threshold: 0.35 } );

			adSlots.forEach( ( el ) => {
				el.dataset.tvsgAdImprBound = '1';
				io.observe( el );
			} );
		} else {
			adSlots.forEach( ( el ) => {
				el.dataset.tvsgAdImprBound = '1';
				el.dataset.tvsgAdCounted   = '1';
				trackAdEvent( el.getAttribute( 'data-tvsg-ad-id' ), 'impression' );
			} );
		}
	}

	function initNewsSingle( root ) {
		if ( root.dataset.tvsgNsReady === '1' ) return;
		root.dataset.tvsgNsReady = '1';

		// 1. Reading progress bar fallback ONLY when native CSS scroll-driven animations are unsupported.
		const progressBar = root.querySelector( '[data-tvsg-reading-progress]' );
		const reducedMotion = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
		const supportsScrollTimeline = window.CSS && CSS.supports && CSS.supports( 'animation-timeline', 'scroll()' );

		if ( progressBar && ! supportsScrollTimeline && ! reducedMotion ) {
			let ticking = false;
			const updateProgress = () => {
				ticking = false;
				const scrollable = document.documentElement.scrollHeight - window.innerHeight;
				const ratio = scrollable > 0 ? Math.min( 1, Math.max( 0, window.scrollY / scrollable ) ) : 0;
				progressBar.style.transform = `scaleX(${ ratio })`;
			};
			window.addEventListener( 'scroll', () => {
				if ( ! ticking ) {
					ticking = true;
					requestAnimationFrame( updateProgress );
				}
			}, { passive: true } );
			updateProgress();
		}

		// 2. Font size adjuster (A- / A+) persisted in localStorage (uniform 15px default across all devices).
		const bodyEl = root.querySelector( '[data-tvsg-article-body]' );
		if ( bodyEl ) {
			const STORAGE_KEY = 'tvsg_ns_font_size_v2';
			const MIN_SIZE    = 13;
			const MAX_SIZE    = 19;
			let currentSize   = 15;

			try {
				const saved = parseFloat( localStorage.getItem( STORAGE_KEY ) || '' );
				if ( ! Number.isNaN( saved ) && saved >= MIN_SIZE && saved <= MAX_SIZE ) {
					currentSize = saved;
					bodyEl.style.setProperty( '--ns-font-size', `${ currentSize }px` );
				}
			} catch ( e ) {}

			root.querySelectorAll( '[data-tvsg-font]' ).forEach( ( btn ) => {
				btn.addEventListener( 'click', () => {
					const dir = btn.getAttribute( 'data-tvsg-font' );
					currentSize = dir === 'inc'
						? Math.min( MAX_SIZE, currentSize + 1 )
						: Math.max( MIN_SIZE, currentSize - 1 );
					bodyEl.style.setProperty( '--ns-font-size', `${ currentSize }px` );
					try { localStorage.setItem( STORAGE_KEY, String( currentSize ) ); } catch ( e ) {}
				} );
			} );
		}

		// 3. Copy article link & social share buttons are bound globally via delegated handlers below.
	}

	function copyTextReliable( text, onDone ) {
		const fallbackCopy = () => {
			const ta = document.createElement( 'textarea' );
			ta.value = text;
			ta.setAttribute( 'readonly', '' );
			ta.style.position = 'fixed';
			ta.style.top = '0';
			ta.style.left = '-9999px';
			ta.style.opacity = '0';
			document.body.appendChild( ta );
			try { ta.focus( { preventScroll: true } ); } catch ( e ) { ta.focus(); }
			ta.select();
			ta.setSelectionRange( 0, 99999 );
			try { document.execCommand( 'copy' ); } catch ( e ) {}
			document.body.removeChild( ta );
			onDone();
		};

		if ( navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext ) {
			navigator.clipboard.writeText( text ).then( onDone ).catch( fallbackCopy );
		} else {
			fallbackCopy();
		}
	}

	let shareToastTimer = null;
	function showShareToast( message ) {
		let toast = document.getElementById( 'tvsg-share-toast' );
		if ( ! toast ) {
			toast = document.createElement( 'div' );
			toast.id = 'tvsg-share-toast';
			toast.className = 'tvsg-share-toast';
			toast.setAttribute( 'role', 'status' );
			toast.setAttribute( 'aria-live', 'polite' );
			document.body.appendChild( toast );
		}
		toast.textContent = message;
		toast.classList.add( 'is-visible' );
		clearTimeout( shareToastTimer );
		shareToastTimer = setTimeout( () => toast.classList.remove( 'is-visible' ), 2400 );
	}

	// Global delegated share & copy handlers (work reliably even inside Elementor dynamic renders).
	document.addEventListener( 'click', ( e ) => {
		const copyBtn = e.target.closest( '[data-tvsg-copy-url]' );
		if ( copyBtn ) {
			e.preventDefault();
			const url = copyBtn.getAttribute( 'data-tvsg-copy-url' ) || window.location.href;
			const isPill = copyBtn.classList.contains( 'tvsg-ns-share-pill' );
			const origText = isPill ? ( copyBtn.dataset.origLabel || copyBtn.textContent.trim() ) : null;
			if ( isPill && ! copyBtn.dataset.origLabel ) copyBtn.dataset.origLabel = origText;

			copyTextReliable( url, () => {
				copyBtn.classList.add( 'is-copied' );
				if ( isPill ) copyBtn.textContent = 'Link Copiado!';
				showShareToast( 'Link da notícia copiado!' );
				setTimeout( () => {
					copyBtn.classList.remove( 'is-copied' );
					if ( isPill && origText ) copyBtn.textContent = origText;
				}, 2200 );
			} );
			return;
		}

		const shareLink = e.target.closest( '[data-tvsg-share]' );
		if ( shareLink ) {
			const net  = shareLink.getAttribute( 'data-tvsg-share' );
			const href = shareLink.getAttribute( 'href' );
			if ( ! href || href === '#' ) return;

			// Open clean centered popup on desktop for Facebook and X; let mobile/WhatsApp open natively.
			if ( ( net === 'fb' || net === 'x' ) && window.innerWidth >= 768 ) {
				const w = 620, h = 540;
				const left = Math.max( 0, Math.round( ( window.screen.width - w ) / 2 ) );
				const top  = Math.max( 0, Math.round( ( window.screen.height - h ) / 2 ) );
				const win  = window.open( href, 'tvsg_share_win', `width=${ w },height=${ h },left=${ left },top=${ top },resizable=yes,scrollbars=yes` );
				if ( win ) {
					win.opener = null;
					try { win.focus(); } catch ( err ) {}
					e.preventDefault();
				}
			}
		}
	} );

	function initNewsCategory( root ) {
		if ( root.dataset.tvsgNcReady === '1' ) return;
		root.dataset.tvsgNcReady = '1';

		const catSlug     = root.getAttribute( 'data-cat-slug' ) || '';
		const perPage     = parseInt( root.getAttribute( 'data-per-page' ) || '8', 10 ) || 8;
		const loadedIds   = new Set(
			( root.getAttribute( 'data-loaded-ids' ) || '' )
				.split( ',' )
				.map( ( v ) => parseInt( v, 10 ) )
				.filter( Boolean )
		);

		const feedList    = root.querySelector( '[data-nc-feed-list]' );
		const loadWrap    = root.querySelector( '[data-nc-load-wrap]' );
		const loadBtn     = root.querySelector( '[data-nc-load-btn]' );
		const searchInput = root.querySelector( '[data-nc-search]' );
		const searchView  = root.querySelector( '[data-nc-search-view]' );
		const searchList  = root.querySelector( '[data-nc-search-list]' );
		const searchHead  = root.querySelector( '[data-nc-search-heading]' );
		const clearBtn    = root.querySelector( '[data-nc-search-clear]' );
		const defaultView = root.querySelector( '[data-nc-default-view]' );

		function buildRowHtml( art ) {
			const thumb = ( window.tvsgLeve || String )( art.thumb || art.thumb_lg || '' );
			const title = escHtml( cleanTrp( art.title || '' ) );
			const exc   = escHtml( cleanTrp( art.excerpt || '' ) );
			const date  = escHtml( cleanTrp( art.date_rel || '' ) );
			const cat   = escHtml( cleanTrp( art.category || '' ) );
			return `
				<article class="tvsg-nc-row">
					<a class="tvsg-nc-row-link" href="${ escHtml( window.tvsgLocal( art.url ) ) }">
						<div class="tvsg-nc-row-media">
							${ thumb
								? `<img src="${ escHtml( thumb ) }" alt="${ title }" loading="lazy" decoding="async" />`
								: `<div class="tvsg-np-placeholder" aria-hidden="true">TVS</div>` }
						</div>
						<div class="tvsg-nc-row-body">
							<h3 class="tvsg-nc-row-title">${ title }</h3>
							${ exc ? `<p class="tvsg-nc-row-excerpt">${ exc }</p>` : '' }
							<div class="tvsg-np-meta">
								<span class="tvsg-np-time">${ date }</span>
								${ cat ? `<span class="tvsg-np-sep" aria-hidden="true">|</span><span class="tvsg-np-cat">${ cat }</span>` : '' }
							</div>
						</div>
					</a>
				</article>
			`;
		}

		// AJAX Load More within this category
		if ( loadBtn && feedList ) {
			loadBtn.addEventListener( 'click', () => {
				if ( loadBtn.disabled ) return;
				loadBtn.disabled = true;
				const orig = loadBtn.textContent;
				loadBtn.textContent = 'A carregar…';

				const base = ( window.tvsgConfig && window.tvsgConfig.restUrl )
					? window.tvsgConfig.restUrl.replace( /\/$/, '' )
					: '/wp-json/tv-schedule/v1';

				const params = new URLSearchParams( {
					category: catSlug,
					page: '1',
					per_page: String( perPage ),
					exclude: Array.from( loadedIds ).join( ',' ),
				} );

				fetch( `/api/noticias-do-site?${ params.toString() }` )
					.then( ( r ) => r.json() )
					.then( ( data ) => {
						loadBtn.disabled = false;
						loadBtn.textContent = orig;
						const items = ( data && Array.isArray( data.items ) ) ? data.items : [];
						items.forEach( ( art ) => {
							if ( art.id ) loadedIds.add( art.id );
							feedList.insertAdjacentHTML( 'beforeend', buildRowHtml( art ) );
						} );
						if ( ! data || ! data.has_more || items.length < perPage ) {
							if ( loadWrap ) loadWrap.style.display = 'none';
						}
					} )
					.catch( () => {
						loadBtn.disabled = false;
						loadBtn.textContent = orig;
					} );
			} );
		}

		// Live search inside this category
		let searchTimer = null;
		function runSearch( q ) {
			if ( ! searchView || ! defaultView || ! searchList ) return;
			const term = q.trim();
			if ( term.length < 2 ) {
				searchView.hidden  = true;
				defaultView.hidden = false;
				return;
			}
			defaultView.hidden = true;
			searchView.hidden  = false;
			if ( searchHead ) searchHead.textContent = `A pesquisar "${ term }"…`;

			const base = ( window.tvsgConfig && window.tvsgConfig.restUrl )
				? window.tvsgConfig.restUrl.replace( /\/$/, '' )
				: '/wp-json/tv-schedule/v1';

			const params = new URLSearchParams( {
				category: catSlug,
				search: term,
				page: '1',
				per_page: '20',
			} );

			fetch( `/api/noticias-do-site?${ params.toString() }` )
				.then( ( r ) => r.json() )
				.then( ( data ) => {
					const items = ( data && Array.isArray( data.items ) ) ? data.items : [];
					if ( searchHead ) {
						searchHead.textContent = `Resultados para "${ term }" (${ items.length })`;
					}
					if ( ! items.length ) {
						searchList.innerHTML = '<div class="tvsg-nc-empty"><p>Nenhuma notícia encontrada para esta pesquisa.</p></div>';
					} else {
						searchList.innerHTML = items.map( buildRowHtml ).join( '' );
					}
				} )
				.catch( () => {
					if ( searchHead ) searchHead.textContent = 'Erro ao pesquisar.';
				} );
		}

		if ( searchInput ) {
			searchInput.addEventListener( 'input', () => {
				clearTimeout( searchTimer );
				searchTimer = setTimeout( () => runSearch( searchInput.value ), 320 );
			} );
		}

		if ( clearBtn && searchInput ) {
			clearBtn.addEventListener( 'click', () => {
				searchInput.value = '';
				if ( searchView ) searchView.hidden = true;
				if ( defaultView ) defaultView.hidden = false;
				searchInput.focus();
			} );
		}
	}

	function boot() {
		document.querySelectorAll( '[data-tvsg-news-portal]' ).forEach( initPortal );
		document.querySelectorAll( '[data-tvsg-news-hero]' ).forEach( initNewsHero );
		document.querySelectorAll( '[data-tvsg-news-single]' ).forEach( initNewsSingle );
		document.querySelectorAll( '[data-tvsg-news-category]' ).forEach( initNewsCategory );
		initAdTracking();
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}

	// Re-init inside Elementor live preview when widget is added/edited.
	if ( window.elementorFrontend && window.elementorFrontend.hooks ) {
		window.elementorFrontend.hooks.addAction( 'frontend/element_ready/tvsg_news_portal.default', function ( $scope ) {
			const el = $scope && $scope[0] ? $scope[0].querySelector( '[data-tvsg-news-portal]' ) : null;
			if ( el ) initPortal( el );
		} );
		window.elementorFrontend.hooks.addAction( 'frontend/element_ready/tvsg_news_single.default', function ( $scope ) {
			const el = $scope && $scope[0] ? $scope[0].querySelector( '[data-tvsg-news-single]' ) : null;
			if ( el ) initNewsSingle( el );
		} );
		window.elementorFrontend.hooks.addAction( 'frontend/element_ready/tvsg_news_category.default', function ( $scope ) {
			const el = $scope && $scope[0] ? $scope[0].querySelector( '[data-tvsg-news-category]' ) : null;
			if ( el ) initNewsCategory( el );
		} );
	}
} )();
