/**
 * TV Schedule Grid — Frontend JavaScript (Multi-Channel)
 * Vanilla JS, no external dependencies.
 *
 * @package TV_Schedule_Grid
 */

/* global tvsgConfig */
	const LOCAIS = {"channels4_banner-1": "/original/wp-content/uploads/2024/04/channels4_banner-1.webp", "428496033_343500558710986_8689557568465378308_n-1024x576": "/original/wp-content/uploads/2024/04/428496033_343500558710986_8689557568465378308_n-1024x576.webp", "434462797_368125792915129_8230478308566859956_n": "/original/wp-content/uploads/2024/04/434462797_368125792915129_8230478308566859956_n.webp", "428469724_344402655287443_3405210971096295727_n-1024x576": "/original/wp-content/uploads/2024/04/428469724_344402655287443_3405210971096295727_n-1024x576.webp", "434023431_371403792587329_8618063818984040898_n-1024x1024": "/original/wp-content/uploads/2024/04/434023431_371403792587329_8618063818984040898_n-1024x1024.webp", "431173008_354289124298796_2411409879668914831_n-1024x576": "/original/wp-content/uploads/2024/04/431173008_354289124298796_2411409879668914831_n-1024x576.webp", "336807564_896132041502054_8736725028678111564_n": "/original/wp-content/uploads/bb_medias/2024/04/336807564_896132041502054_8736725028678111564_n.webp", "Layer-0-1-1405x1536": "/original/wp-content/uploads/2026/09/Layer-0-1-1405x1536.webp", "cropped-692079691_978024738591895_6755737602162378648_n-150x150": "/original/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n-150x150.webp", "Layer-1-10": "/original/wp-content/uploads/2026/09/Layer-1-10.webp", "745595581_1338710734519293_615350957218332717_n": "/original/wp-content/uploads/2026/09/745595581_1338710734519293_615350957218332717_n.webp", "Layer-0-1-11x12": "/original/wp-content/uploads/2026/09/Layer-0-1-11x12.webp", "Layer-0-1": "/original/wp-content/uploads/2026/09/Layer-0-1.webp", "Layer-0-1-937x1024": "/original/wp-content/uploads/2026/09/Layer-0-1-937x1024.webp", "792821004_1490384039575690_6678057911226111482_n": "/original/wp-content/uploads/2026/09/792821004_1490384039575690_6678057911226111482_n.webp", "Screenshot-2026-12-15-at-12.50.34-1024x579": "/original/wp-content/uploads/2026/09/Screenshot-2026-12-15-at-12.50.34-1024x579.webp", "Screenshot-2026-12-15-at-13.13.52-1024x579": "/original/wp-content/uploads/2026/09/Screenshot-2026-12-15-at-13.13.52-1024x579.webp", "Screenshot-2026-12-15-at-13.14.57-1024x579": "/original/wp-content/uploads/2026/09/Screenshot-2026-12-15-at-13.14.57-1024x579.webp", "Forca-de-Mulher-virada_9ae94751d74584f4893cb00daa8740797208fac4": "/original/wp-content/uploads/2026/09/Forca-de-Mulher-virada_9ae94751d74584f4893cb00daa8740797208fac4.webp", "maxresdefault": "/original/wp-content/uploads/2026/09/maxresdefault.webp", "Layer-0-1-768x839": "/original/wp-content/uploads/2026/09/Layer-0-1-768x839.webp", "Layer-0-1-274x300": "/original/wp-content/uploads/2026/09/Layer-0-1-274x300.webp", "Screenshot-2026-12-15-at-12.55.33-1024x579": "/original/wp-content/uploads/2026/09/Screenshot-2026-12-15-at-12.55.33-1024x579.webp", "images-9": "/original/wp-content/uploads/2026/09/images-9.webp", "Screenshot-2026-12-15-at-12.51.44-1024x579": "/original/wp-content/uploads/2026/09/Screenshot-2026-12-15-at-12.51.44-1024x579.webp", "Comandante-Geral-da-Policia-da-Republica-de-Mocambique-Joaquim-Sive": "/original/wp-content/uploads/2026/12/Comandante-Geral-da-Policia-da-Republica-de-Mocambique-Joaquim-Sive.webp", "fb-video-4229-768x432": "/original/wp-content/uploads/2026/12/fb-video-4229-768x432.webp", "banner_sucesso-scaled": "/original/wp-content/uploads/2026/12/banner_sucesso-scaled.webp", "fb-video-4237-768x432": "/original/wp-content/uploads/2026/12/fb-video-4237-768x432.webp", "000_Par6036727-768x432": "/original/wp-content/uploads/2026/12/000_Par6036727-768x432.webp", "images-12": "/original/wp-content/uploads/2026/12/images-12.webp", "fb-video-4231-768x432": "/original/wp-content/uploads/2026/12/fb-video-4231-768x432.webp", "Bernardino": "/original/wp-content/uploads/2026/12/Bernardino.webp", "images-11": "/original/wp-content/uploads/2026/12/images-11.webp", "fb-video-4221-768x432": "/original/wp-content/uploads/2026/12/fb-video-4221-768x432.webp", "fb-video-4233-768x432": "/original/wp-content/uploads/2026/12/fb-video-4233-768x432.webp", "fb-video-4235-768x432": "/original/wp-content/uploads/2026/12/fb-video-4235-768x432.webp", "cddc637e79037575dafe839f050df57d40999f83f52d1210d165093d9c3148ed-1024x768": "/original/wp-content/uploads/2026/12/cddc637e79037575dafe839f050df57d40999f83f52d1210d165093d9c3148ed-1024x768.webp", "images-10": "/original/wp-content/uploads/2026/12/images-10.webp", "maxresdefault-1-768x432": "/original/wp-content/uploads/2026/12/maxresdefault-1-768x432.webp", "maxresdefault-1-1024x576": "/original/wp-content/uploads/2026/12/maxresdefault-1-1024x576.webp", "469176713_881659147497756_7014752558009858936_n": "/original/wp-content/uploads/2026/12/469176713_881659147497756_7014752558009858936_n.webp", "images-8": "/original/wp-content/uploads/2026/12/images-8.webp", "000_Par6036727-1024x576": "/original/wp-content/uploads/2026/12/000_Par6036727-1024x576.webp", "1566ed99daaecc3f26cea7af529e05b5": "/original/wp-content/uploads/revslider/o/1/1566ed99daaecc3f26cea7af529e05b5.webp", "d301a08659e0308e8d16cec1cb133953": "/original/wp-content/uploads/revslider/o/1/d301a08659e0308e8d16cec1cb133953.webp", "banner_sucesso-scaled_nav_slider": "/original/wp-content/uploads/revslider/slider-1/banner_sucesso-scaled_nav_slider.webp", "banner_sucesso-scaled_sthumb": "/original/wp-content/uploads/revslider/slider-1/banner_sucesso-scaled_sthumb.webp"};
	// o cartaz que já está no projecto, leve, em vez do do site antigo
	const leve = ( u ) => LOCAIS[ String( u || '' ).split( '/' ).pop().replace( /\.\w+$/, '' ) ] || u;
( function () {
	'use strict';

	// ─────────────────────────────────────────────────────────────
	// Config & state
	// ─────────────────────────────────────────────────────────────
	const CFG = window.tvsgConfig || {};
	const REST   = CFG.restBase || '/wp-json/tv-schedule/v1';
	const NONCE  = CFG.nonce || '';
	const I18N   = CFG.i18n || {};
	const PX_MIN       = parseInt( CFG.pxPerMin, 10 ) || 3;
	const INTERVAL_MIN = parseInt( CFG.timelineInterval, 10 ) || 30;

	const GRID_DEFAULT_START = 6 * 60; // minutes

	let state = {
		currentDate   : CFG.today || todayDate(),
		channels      : [], // The fetched channels
		allChannels   : [], // Unfiltered copy
		gridStartMin  : GRID_DEFAULT_START,
		gridEndMin    : 24 * 60,
		pollingTimer  : null,
		nowLineTimer  : null,
		dragging      : false,
		dragStartX    : 0,
		dragScrollLeft: 0,
		theme         : localStorage.getItem( 'tvsg_theme' ) || 'dark',
	};

	// ─────────────────────────────────────────────────────────────
	// Entry point
	// ─────────────────────────────────────────────────────────────
	function bootAll() {
		document
			.querySelectorAll( '[data-tvsg-grid]' )
			.forEach( initGrid );

		document
			.querySelectorAll( '[data-tvsg-programs]' )
			.forEach( initProgramsCatalog );

		document
			.querySelectorAll( '[data-tvsg-fb-gallery]' )
			.forEach( initFbGallery );

		document
			.querySelectorAll( '[data-tvsg-yt-gallery]' )
			.forEach( initYtGallery );

		document
			.querySelectorAll( '[data-tvsg-live-player]' )
			.forEach( initLivePlayer );

		document
			.querySelectorAll( '.tvsg-widget-now-next' )
			.forEach( initWidget );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', bootAll );
	} else {
		bootAll();
	}

	// ─────────────────────────────────────────────────────────────
	// Grid initialisation
	// ─────────────────────────────────────────────────────────────
	function initGrid( root ) {
		applyTheme( root, state.theme );
		buildSkeleton( root );
		loadDays( root );
		loadDay( root, state.currentDate );
		setupModal( root );
		setupSearch( root );
		startPolling( root );
	}

	function buildSkeleton( root ) {
		root.innerHTML = `
			<div class="tvsg-header">
				<div class="tvsg-channel-info">
					<span class="tvsg-channel-name">${ escHtml( I18N.schedule || 'Grelha de TV' ) }</span>
				</div>
				<div class="tvsg-header-controls">
					<div class="tvsg-search-wrap">
						<input type="search" class="tvsg-search-input" placeholder="${ escHtml( I18N.search || 'Pesquisar…' ) }" aria-label="${ escHtml( I18N.search || 'Pesquisar programas' ) }" />
						<select class="tvsg-genre-filter" aria-label="${ escHtml( I18N.genre || 'Filtrar por género' ) }">
							<option value="">${ escHtml( I18N.allGenres || 'Todos os géneros' ) }</option>
						</select>
					</div>
					<button class="tvsg-theme-toggle" aria-label="${ escHtml( I18N.darkMode || 'Alternar tema' ) }" title="${ escHtml( I18N.darkMode || 'Alternar tema' ) }">
						<svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg>
					</button>
				</div>
			</div>
			<div class="tvsg-day-tabs-wrap">
				<div class="tvsg-day-tabs" role="tablist"></div>
			</div>
			
			<div class="tvsg-grid-container" role="region" aria-label="${ escHtml( I18N.timeline || 'Cronologia de Programação' ) }">
				<div class="tvsg-channels-column">
					<div class="tvsg-channels-header"></div>
					<div class="tvsg-channels-list"></div>
				</div>
				<div class="tvsg-grid-scroll" tabindex="0" aria-label="Program timeline" role="region">
					<div class="tvsg-grid-inner">
						<div class="tv-time-ruler" role="presentation"></div>
						<div class="tvsg-programs-rows-container"></div>
					</div>
				</div>
			</div>
			<div class="tvsg-mobile-list" role="region" aria-label="${ escHtml( I18N.timeline || 'Programação do Dia' ) }"></div>
			<div class="tvsg-modal-overlay" style="display:none" role="dialog" aria-modal="true" aria-labelledby="tvsg-modal-title"></div>
		`;

		// Theme toggle
		root.querySelector( '.tvsg-theme-toggle' ).addEventListener( 'click', () => toggleTheme( root ) );

		// Mouse drag-scroll (with drag threshold so dragging doesn't trigger modal click)
		const scroller = root.querySelector( '.tvsg-grid-scroll' );
		if ( scroller ) {
			scroller.addEventListener( 'mousedown', ( e ) => {
				state.dragging = true;
				state.dragMoved = false;
				state.dragStartX = e.pageX - scroller.offsetLeft;
				state.dragScrollLeft = scroller.scrollLeft;
				scroller.style.cursor = 'grabbing';
			} );
			document.addEventListener( 'mouseup', () => {
				state.dragging = false;
				if ( scroller ) scroller.style.cursor = 'grab';
			} );
			scroller.addEventListener( 'mousemove', ( e ) => {
				if ( ! state.dragging ) return;
				e.preventDefault();
				const x    = e.pageX - scroller.offsetLeft;
				if ( Math.abs( x - state.dragStartX ) > 6 ) {
					state.dragMoved = true;
				}
				const walk = ( x - state.dragStartX ) * 1.2;
				scroller.scrollLeft = state.dragScrollLeft - walk;
			} );
		}
	}

	// ─────────────────────────────────────────────────────────────
	// Day Tabs
	// ─────────────────────────────────────────────────────────────
	function loadDays( root ) {
		fetch( REST + '/days', { headers: { } } )
			.then( r => r.json() )
			.then( days => renderDayTabs( root, days ) )
			.catch( () => {} );
	}

	function renderDayTabs( root, days ) {
		const tabsEl = root.querySelector( '.tvsg-day-tabs' );
		if ( ! tabsEl ) return;

		tabsEl.innerHTML = '';
		days.forEach( ( day ) => {
			const btn = document.createElement( 'button' );
			btn.className = 'tvsg-day-tab' +
				( day.is_today ? ' is-today' : '' ) +
				( day.date === state.currentDate ? ' is-active' : '' ) +
				( day.is_past ? ' is-past' : '' );
			btn.setAttribute( 'role', 'tab' );
			btn.setAttribute( 'aria-selected', day.date === state.currentDate ? 'true' : 'false' );
			btn.setAttribute( 'data-date', day.date );
			
			let topText = '';
			let bottomText = '';
			
			// Parse the date (YYYY-MM-DD)
			const parts = day.date.split('-');
			const d = new Date(parts[0], parts[1] - 1, parts[2]);
			
			const monthNames = ["jan.","fev.","mar.","abr.","mai.","jun.","jul.","ago.","set.","out.","nov.","dez."];
			const dayNames = ["dom.","seg.","ter.","qua.","qui.","sex.","sáb."];
			
			bottomText = d.getDate() + ' de ' + monthNames[d.getMonth()];
			
			if (day.is_today) {
				topText = 'hoje';
			} else {
				topText = dayNames[d.getDay()];
			}

			btn.innerHTML = `<span class="tvsg-tab-label">${ escHtml( topText ) }<strong>${ escHtml( bottomText ) }</strong></span>`;

			btn.addEventListener( 'click', () => {
				root.querySelectorAll( '.tvsg-day-tab' ).forEach( t => {
					t.classList.remove( 'is-active' );
					t.setAttribute( 'aria-selected', 'false' );
				} );
				btn.classList.add( 'is-active' );
				btn.setAttribute( 'aria-selected', 'true' );
				state.currentDate = day.date;
				loadDay( root, day.date );
			} );

			tabsEl.appendChild( btn );
		} );

		const active = tabsEl.querySelector( '.is-active' );
		if ( active ) active.scrollIntoView( { inline: 'center', block: 'nearest', behavior: 'smooth' } );
	}

	// ─────────────────────────────────────────────────────────────
	// Load Day Programs (REST API)
	// ─────────────────────────────────────────────────────────────
	function loadDay( root, date ) {
		showLoading( root );

		const channelParam = root.dataset.channelId ? `&channel_id=${ encodeURIComponent( root.dataset.channelId ) }` : '';
		fetch( `${ REST }/programs?date=${ encodeURIComponent( date ) }${ channelParam }`, { headers: { } } )
			.then( r => r.json() )
			.then( data => {
				if ( ! data.channels ) data.channels = [];
				state.channels    = data.channels;
				state.allChannels = data.channels;
				if ( data.settings ) state.settings = data.settings;
				// populateGenreFilter( root, state.allChannels ); // Hidden in UI
				renderAll( root, data );
				hideLoading( root );
			} )
			.catch( () => {
				hideLoading( root );
				showEmpty( root );
			} );
	}

	// ─────────────────────────────────────────────────────────────
	// Render (both grid and list)
	// ─────────────────────────────────────────────────────────────
	function renderAll( root, data ) {
		const channels = state.channels;

		if ( ! channels || channels.length === 0 ) {
			showEmpty( root );
			return;
		}

		let allPrograms = [];
		channels.forEach( c => {
			if (c.programs) allPrograms = allPrograms.concat(c.programs);
		} );

		if (allPrograms.length === 0) {
			showEmpty( root );
			return;
		}

		const times = allPrograms.map( p => timeToMin( p.start ) );
		const earliest = Math.min( ...times );
		state.gridStartMin = Math.min( GRID_DEFAULT_START, earliest );
		const ends = allPrograms.map( p => {
			let e = timeToMin( p.end );
			if ( e <= timeToMin( p.start ) ) e += 1440;
			return e;
		} );
		state.gridEndMin = Math.max( 24 * 60, ...ends );

		const totalMins  = state.gridEndMin - state.gridStartMin;
		const gridWidth  = totalMins * PX_MIN;

		renderTimeline( root, gridWidth );
		renderGrid( root, channels, gridWidth );
		renderMobileList( root, channels );
		positionNowLine( root, gridWidth );

		if ( isToday( data.date || state.currentDate ) ) {
			autoScrollToNow( root );
			autoScrollMobileToLive( root );
		}

		if ( state.nowLineTimer ) clearInterval( state.nowLineTimer );
		state.nowLineTimer = setInterval( () => {
			positionNowLine( root, gridWidth );
			updateCurrentTimeHighlight(root);
		}, 60000 );
	}

	// ─────────────────────────────────────────────────────────────
	// Timeline Ruler
	// ─────────────────────────────────────────────────────────────
	function renderTimeline( root, gridWidth ) {
		const ruler  = root.querySelector( '.tv-time-ruler' );
		const inner  = root.querySelector( '.tvsg-grid-inner' );
		
		if ( ! ruler || ! inner ) return;

		ruler.style.width  = gridWidth + 'px';
		inner.style.width  = gridWidth + 'px';
		ruler.innerHTML    = '';

		const nowMin = nowMinutes();

		for ( let m = state.gridStartMin; m <= state.gridEndMin; m += INTERVAL_MIN ) {
			const left     = ( m - state.gridStartMin ) * PX_MIN;
			const mark     = document.createElement( 'span' );
			const isCurrent = Math.abs( m - nowMin ) < INTERVAL_MIN / 2;
			mark.className = 'tvsg-time-mark' + ( isCurrent ? ' is-current-time' : '' ) + ( m === state.gridStartMin ? ' is-first' : '' );
			mark.style.left  = left + 'px';
			mark.textContent = minToTime( m % 1440 );
			mark.dataset.min = m; // for updating highlight
			ruler.appendChild( mark );
		}
	}
	
	function updateCurrentTimeHighlight(root) {
		const nowMin = nowMinutes();
		root.querySelectorAll('.tvsg-time-mark').forEach(mark => {
			const m = parseInt(mark.dataset.min, 10);
			if (Math.abs( m - nowMin ) < INTERVAL_MIN / 2) {
				mark.classList.add('is-current-time');
			} else {
				mark.classList.remove('is-current-time');
			}
		});
	}

	// ─────────────────────────────────────────────────────────────
	// Grid (Desktop/Tablet)
	// ─────────────────────────────────────────────────────────────
	function renderGrid( root, channels, gridWidth ) {
		const rowsContainer = root.querySelector( '.tvsg-programs-rows-container' );
		const channelsList  = root.querySelector( '.tvsg-channels-list' );
		if ( ! rowsContainer || ! channelsList ) return;

		rowsContainer.innerHTML = '';
		channelsList.innerHTML = '';

		channels.forEach( channel => {

			// Sidebar Channel Info
			const chanEl = document.createElement( 'div' );
			chanEl.className = 'tvsg-channel-item';
			chanEl.innerHTML = `
				${ channel.logo ? `<img src="${escAttr(channel.logo)}" class="tvsg-channel-logo" alt="">` : '' }
				<div class="tvsg-channel-info-text">
					<span class="tvsg-channel-title">Canal</span>
					<span class="tvsg-channel-number">${escHtml(channel.id)}</span>
				</div>
			`;
			channelsList.appendChild( chanEl );

			// Programs Row
			const rowEl = document.createElement( 'div' );
			rowEl.className = 'tvsg-programs-row';
			rowEl.style.width = gridWidth + 'px';

			// Add programs
			if ( channel.programs ) {
				channel.programs.forEach( prog => {
					const block = createProgramBlock( prog );
					rowEl.appendChild( block );
					block.addEventListener( 'click', () => {
						if ( state.dragMoved ) {
							state.dragMoved = false;
							return;
						}
						openModal( root, prog );
					} );
					block.addEventListener( 'keydown', ( e ) => {
						if ( e.key === 'Enter' || e.key === ' ' ) {
							e.preventDefault();
							openModal( root, prog );
						}
					} );
				} );
			}
			rowsContainer.appendChild( rowEl );
		} );
	}

	/**
	 * Render responsive vertical schedule list for mobile viewports (<= 640px).
	 */
	function renderMobileList( root, channels ) {
		const listEl = root.querySelector( '.tvsg-mobile-list' );
		if ( ! listEl ) return;

		listEl.innerHTML = '';

		channels.forEach( channel => {
			if ( ! channel.programs || channel.programs.length === 0 ) return;

			if ( channels.length > 1 ) {
				const chHeader = document.createElement( 'div' );
				chHeader.className = 'tvsg-mobile-channel-header';
				chHeader.innerHTML = `
					${ channel.logo ? `<img src="${ escAttr( channel.logo ) }" alt="" class="tvsg-channel-logo" />` : '' }
					<span>${ escHtml( channel.name || ( 'Canal ' + channel.id ) ) }</span>
				`;
				listEl.appendChild( chHeader );
			}

			channel.programs.forEach( prog => {
				const isLive   = prog.status === 'live';
				const progress = isLive ? calcProgress( prog.start, prog.end ) : 0;

				const item = document.createElement( 'div' );
				item.className = `tvsg-mobile-item status-${ escHtml( prog.status ) }`;
				item.setAttribute( 'role', 'button' );
				item.setAttribute( 'tabindex', '0' );
				item.dataset.id = prog.id;
				if ( prog.agendamento_id ) {
					item.dataset.agendamentoId = prog.agendamento_id;
				}

				item.innerHTML = `
					<div class="tvsg-mobile-time-col">
						<span class="tvsg-mobile-start">${ escHtml( prog.start ) }</span>
						${ prog.end ? `<span class="tvsg-mobile-end">${ escHtml( prog.end ) }</span>` : '' }
					</div>
					<div class="tvsg-mobile-info">
						<div class="tvsg-mobile-title-row">
							${ isLive ? `<span class="tvsg-badge tvsg-badge-live"><span class="tvsg-live-dot" aria-hidden="true"></span>${ escHtml( I18N.live || 'NO AR AGORA' ) }</span>` : '' }
							<span class="tvsg-mobile-title">${ escHtml( prog.title ) }</span>
						</div>
						${ prog.genres && prog.genres.length ? `<div class="tvsg-mobile-meta">${ escHtml( prog.genres.join( ' · ' ) ) }</div>` : '' }
						${ isLive ? `<div class="tvsg-mobile-progress" aria-hidden="true"><span class="tvsg-live-progress-bar" style="width:${ progress.toFixed( 1 ) }%"></span></div>` : '' }
					</div>
					${ prog.poster ? `<img class="tvsg-mobile-thumb" src="${ escAttr( leve( prog.poster ) ) }" alt="" loading="lazy" />` : '' }
				`;

				item.addEventListener( 'click', () => openModal( root, prog ) );
				item.addEventListener( 'keydown', ( e ) => {
					if ( e.key === 'Enter' || e.key === ' ' ) {
						e.preventDefault();
						openModal( root, prog );
					}
				} );

				listEl.appendChild( item );
			} );
		} );
	}

	function createProgramBlock( prog ) {
		const startMin = timeToMin( prog.start );
		let   endMin   = timeToMin( prog.end );
		if ( endMin <= startMin ) endMin += 1440;

		const left   = ( startMin - state.gridStartMin ) * PX_MIN;
		const width  = Math.max( ( endMin - startMin ) * PX_MIN, 1 ); // contiguous

		const block = document.createElement( 'div' );
		block.className = `tvsg-program-block status-${ escHtml( prog.status ) }`;
		block.style.left  = left + 'px';
		block.style.width = width + 'px';
		block.setAttribute( 'role', 'button' );
		block.setAttribute( 'tabindex', '0' );
		block.dataset.id = prog.id;
		if ( prog.agendamento_id ) {
			block.dataset.agendamentoId = prog.agendamento_id;
		}

		const isLive   = prog.status === 'live';
		const progress = isLive ? calcProgress( prog.start, prog.end ) : 0;

		block.innerHTML = `
			<div class="tvsg-prog-content">
				<div class="tvsg-prog-inner">
					<div class="tvsg-prog-title-wrap">
						${ isLive ? `<span class="tvsg-badge tvsg-badge-live"><span class="tvsg-live-dot" aria-hidden="true"></span>${ escHtml( I18N.live || 'NO AR AGORA' ) }</span>` : '' }
						<span class="tvsg-prog-title">${ escHtml( prog.title ) }</span>
						<svg class="tvsg-prog-info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
					</div>
					<div class="tvsg-prog-time">${ escHtml( prog.start ) }${ prog.end ? ' – ' + escHtml( prog.end ) : '' }</div>
				</div>
				${ prog.poster ? `<img class="tvsg-prog-poster" src="${ escAttr( leve( prog.poster ) ) }" alt="" loading="lazy" />` : '' }
			</div>
			${ isLive ? `<div class="tvsg-live-progress" aria-hidden="true"><span class="tvsg-live-progress-bar" style="width:${ progress.toFixed( 1 ) }%"></span></div>` : '' }
		`;

		// Inject Schema.org JSON-LD
		if ( prog.date && prog.start && prog.end ) {
			const startIso = `${prog.date}T${prog.start}:00`;
			const endIso   = `${prog.date}T${prog.end}:00`;
			const script   = document.createElement('script');
			script.type    = 'application/ld+json';
			script.text    = JSON.stringify({
				"@context": "https://schema.org",
				"@type": "BroadcastEvent",
				"name": prog.title,
				"description": (prog.description || '').replace(/<[^>]+>/g, '').substring(0, 160),
				"startDate": startIso,
				"endDate": endIso,
				"isLiveBroadcast": prog.status === 'live',
				"videoFormat": "HD"
			});
			block.appendChild(script);
		}

		return block;
	}

	// ─────────────────────────────────────────────────────────────

	// ─────────────────────────────────────────────────────────────
	// Now Line
	// ─────────────────────────────────────────────────────────────
	function positionNowLine( root, gridWidth ) {
		if ( ! isToday( state.currentDate ) ) {
			const line = root.querySelector( '.tvsg-now-line' );
			if ( line ) line.remove();
			return;
		}

		const inner = root.querySelector( '.tvsg-grid-inner' );
		if ( ! inner ) return;

		let line = root.querySelector( '.tvsg-now-line' );
		if ( ! line ) {
			line = document.createElement( 'div' );
			line.className = 'tvsg-now-line';
			line.setAttribute( 'aria-hidden', 'true' );
			inner.appendChild( line );
		}

		const nowMin = nowMinutes();
		const left   = ( nowMin - state.gridStartMin ) * PX_MIN;

		if ( left < 0 || left > gridWidth ) {
			line.style.display = 'none';
		} else {
			line.style.display = 'block';
			line.style.left    = left + 'px';
		}
	}

	function autoScrollToNow( root ) {
		const scroller = root.querySelector( '.tvsg-grid-scroll' );
		if ( ! scroller ) return;
		const liveBlock = root.querySelector( '.tvsg-program-block.status-live' );
		if ( liveBlock && window.innerWidth <= 640 ) {
			const offset = Math.max( 0, liveBlock.offsetLeft - 16 );
			scroller.scrollTo( { left: offset, behavior: 'smooth' } );
			return;
		}
		const nowMin = nowMinutes();
		const left   = ( nowMin - state.gridStartMin ) * PX_MIN;
		const offset = Math.max( 0, left - scroller.clientWidth * 0.3 );
		scroller.scrollTo( { left: offset, behavior: 'smooth' } );
	}

	function autoScrollMobileToLive( root ) {
		const listEl = root.querySelector( '.tvsg-mobile-list' );
		if ( ! listEl ) return;
		const target = listEl.querySelector( '.tvsg-mobile-item.status-live' )
			|| listEl.querySelector( '.tvsg-mobile-item.status-upcoming' );
		if ( ! target ) return;
		const top = Math.max( 0, target.offsetTop - listEl.offsetTop - 16 );
		listEl.scrollTo( { top, behavior: 'smooth' } );
	}

	// ─────────────────────────────────────────────────────────────
	// Modal
	// ─────────────────────────────────────────────────────────────
	function getModalOverlay( root ) {
		if ( root._tvsgModalOverlay ) return root._tvsgModalOverlay;
		const overlay = root.querySelector( '.tvsg-modal-overlay' );
		if ( overlay ) {
			root._tvsgModalOverlay = overlay;
		}
		return overlay;
	}

	function setupModal( root ) {
		const overlay = getModalOverlay( root );
		if ( ! overlay ) return;

		// Portal overlay to document.body so ancestor overflow/transform/stacking contexts
		// (e.g. Elementor sections) never clip or overlap the fixed modal.
		if ( overlay.parentNode !== document.body ) {
			document.body.appendChild( overlay );
		}

		overlay.addEventListener( 'click', e => {
			if ( e.target === overlay ) closeModal( root );
		} );

		document.addEventListener( 'keydown', e => {
			if ( e.key === 'Escape' ) closeModal( root );
		} );
	}

	function openModal( root, prog ) {
		// Record click stat (fire and forget).
		if ( prog.id ) {
			fetch( `${ REST }/programs/${ prog.id }/click`, {
				method: 'POST',
				headers: { },
			} ).catch( () => {} );
		}

		const overlay = getModalOverlay( root );
		if ( ! overlay ) return;

		if ( overlay.parentNode !== document.body ) {
			document.body.appendChild( overlay );
		}

		const isLive     = prog.status === 'live' || !! prog.is_live;
		const watchUrl   = ( state.settings && state.settings.watch_now_url ) || CFG.watchNowUrl || '';
		const genres     = Array.isArray( prog.genres ) ? prog.genres.filter( Boolean ) : [];
		const ratingText = prog.rating === 'livre' || ! prog.rating ? 'L' : `${ prog.rating }+`;

		let dateStr = '';
		if ( prog.date ) {
			const dateObj = new Date( prog.date + 'T00:00:00' );
			if ( ! isNaN( dateObj.getTime() ) ) {
				dateStr = dateObj.toLocaleDateString( I18N.locale || 'pt-PT', {
					weekday: 'short',
					day: 'numeric',
					month: 'short',
				} );
			}
		}

		const tags = [];
		if ( dateStr ) tags.push( `<span class="tvsg-modal-tag">${ escHtml( dateStr ) }</span>` );
		if ( prog.start ) {
			const timeRange = prog.end ? `${ prog.start } – ${ prog.end }` : prog.start;
			tags.push( `<span class="tvsg-modal-tag">${ escHtml( timeRange ) }</span>` );
		}
		if ( prog.duration && parseInt( prog.duration, 10 ) > 0 ) {
			tags.push( `<span class="tvsg-modal-tag">${ escHtml( prog.duration ) } ${ escHtml( I18N.duration || 'min' ) }</span>` );
		}
		tags.push( `<span class="tvsg-modal-tag tvsg-modal-tag-rating">${ escHtml( ratingText ) }</span>` );
		tags.push( `<span class="tvsg-modal-tag">HD</span>` );
		if ( prog.is_premiere ) {
			tags.push( `<span class="tvsg-modal-tag tvsg-modal-tag-premiere">${ escHtml( I18N.premiere || 'ESTREIA' ) }</span>` );
		}
		genres.forEach( g => {
			tags.push( `<span class="tvsg-modal-tag">${ escHtml( g ) }</span>` );
		} );

		const heroBgStyle = prog.poster
			? `style="background-image: url('${ escAttr( leve( prog.poster ) ) }');"`
			: '';

		overlay.innerHTML = `
			<div class="tvsg-modal tvsg-modal-netflix" role="document">
				<div class="tvsg-modal-hero${ prog.poster ? ' has-poster' : '' }" ${ heroBgStyle }>
					<div class="tvsg-modal-hero-gradient" aria-hidden="true"></div>
					${ isLive ? `
						<span class="tvsg-modal-live-pill">
							<span class="tvsg-live-dot" aria-hidden="true"></span>
							${ escHtml( I18N.live || 'NO AR AGORA' ) }
						</span>
					` : '' }
					<button type="button" class="tvsg-modal-close" aria-label="${ escHtml( I18N.close || 'Fechar' ) }">
						<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
					</button>
					<div class="tvsg-modal-hero-content">
						<h2 class="tvsg-modal-title" id="tvsg-modal-title">${ escHtml( prog.title ) }</h2>
					</div>
				</div>
				<div class="tvsg-modal-body">
					<div class="tvsg-modal-tags">${ tags.join( '' ) }</div>
					${ prog.description ? `<div class="tvsg-modal-description">${ sanitizeDescription( prog.description ) }</div>` : '' }
					${ watchUrl ? `
					<div class="tvsg-modal-actions">
						<a class="tvsg-btn-watch" href="${ escAttr( watchUrl ) }" target="_blank" rel="noopener noreferrer">
							<span>${ escHtml( I18N.watchNow || 'Assistir Agora' ) }</span>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
						</a>
					</div>
					` : '' }
				</div>
			</div>
		`;

		overlay.style.display = 'flex';
		document.body.style.overflow = 'hidden';

		// Focus management.
		const closeBtn = overlay.querySelector( '.tvsg-modal-close' );
		closeBtn.addEventListener( 'click', () => closeModal( root ) );
		trapFocus( overlay );
		closeBtn.focus();
	}

	function closeModal( root ) {
		const overlay = getModalOverlay( root );
		if ( ! overlay ) return;
		overlay.style.display = 'none';
		overlay.innerHTML     = '';
		document.body.style.overflow = '';
	}

	function trapFocus( el ) {
		const focusable = el.querySelectorAll( 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])' );
		const first     = focusable[0];
		const last      = focusable[focusable.length - 1];
		el.addEventListener( 'keydown', function handler( e ) {
			if ( e.key !== 'Tab' ) return;
			if ( e.shiftKey ) {
				if ( document.activeElement === first ) { e.preventDefault(); last.focus(); }
			} else {
				if ( document.activeElement === last ) { e.preventDefault(); first.focus(); }
			}
			if ( el.style.display === 'none' ) el.removeEventListener( 'keydown', handler );
		} );
	}

	// ─────────────────────────────────────────────────────────────
	// Search & Genre Filter
	// ─────────────────────────────────────────────────────────────
	function setupSearch( root ) {
		const searchInput = root.querySelector( '.tvsg-search-input' );
		const genreSelect = root.querySelector( '.tvsg-genre-filter' );

		if ( searchInput ) {
			searchInput.addEventListener( 'input', () => applyFilters( root, searchInput, genreSelect ) );
		}
		if ( genreSelect ) {
			genreSelect.addEventListener( 'change', () => applyFilters( root, searchInput, genreSelect ) );
		}
	}

	function applyFilters( root, searchInput, genreSelect ) {
		const q     = searchInput ? searchInput.value.toLowerCase().trim() : '';
		const genre = genreSelect ? genreSelect.value.toLowerCase().trim() : '';

		state.channels = JSON.parse(JSON.stringify(state.allChannels)); // Deep copy to filter programs inside channels

		state.channels.forEach(channel => {
			if (channel.programs) {
				channel.programs = channel.programs.filter( prog => {
					const matchQ     = ! q || prog.title.toLowerCase().includes( q );
					const matchGenre = ! genre || ( prog.genres || [] ).some( g => g.toLowerCase() === genre );
					return matchQ && matchGenre;
				} );
			}
		});

		const totalMins = state.gridEndMin - state.gridStartMin;
		const gridWidth = totalMins * PX_MIN;
		renderGrid( root, state.channels, gridWidth );
		renderMobileList( root, state.channels );
	}

	function populateGenreFilter( root, channels ) {
		const select = root.querySelector( '.tvsg-genre-filter' );
		if ( ! select ) return;

		const genres = new Set();
		channels.forEach( c => {
			if (c.programs) {
				c.programs.forEach( p => ( p.genres || [] ).forEach( g => genres.add( g ) ) );
			}
		} );

		// Keep first "All genres" option.
		const firstOpt = select.options[0];
		select.innerHTML = '';
		select.appendChild( firstOpt );

		genres.forEach( genre => {
			const opt = document.createElement( 'option' );
			opt.value = genre.toLowerCase();
			opt.textContent = genre;
			select.appendChild( opt );
		} );
	}

	// ─────────────────────────────────────────────────────────────
	// Polling (update live status every 60s)
	// ─────────────────────────────────────────────────────────────
	function startPolling( root ) {
		if ( state.pollingTimer ) clearInterval( state.pollingTimer );
		state.pollingTimer = setInterval( () => {
			if ( ! isToday( state.currentDate ) ) return;
			const channelParam = root.dataset.channelId ? `&channel_id=${ encodeURIComponent( root.dataset.channelId ) }` : '';
			fetch( `${ REST }/programs?date=${ encodeURIComponent( state.currentDate ) }${ channelParam }`, { headers: { } } )
				.then( r => r.json() )
				.then( data => {
					if ( ! data.channels ) return;
					// Update statuses in place
					data.channels.forEach( channel => {
						if (!channel.programs) return;
						channel.programs.forEach( prog => {
							const selector = prog.agendamento_id
								? `[data-agendamento-id="${ prog.agendamento_id }"]`
								: `[data-id="${ prog.id }"]`;
							const block = root.querySelector( selector );
							if ( block ) {
								block.className = block.className
									.replace( /status-(past|live|upcoming)/g, `status-${ prog.status }` );
							}
						} );
					});
					state.allChannels = data.channels;
					state.channels    = data.channels;
					positionNowLine( root, ( state.gridEndMin - state.gridStartMin ) * PX_MIN );
				} )
				.catch( () => {} );
		}, 60000 );
	}

	// ─────────────────────────────────────────────────────────────
	// Reusable Continuous Infinite Streaming Carousel
	// (Smooth auto-glide + seamless loop + pause on hover/touch + arrows + drag)
	// ─────────────────────────────────────────────────────────────
	function setupCarousel( root, trackSel, prevSel, nextSel, onCloneCard ) {
		const track = root.querySelector( trackSel );
		if ( ! track ) return { wasDragged: () => false };

		const wrap     = track.parentElement;
		const prevBtns = root.querySelectorAll( prevSel );
		const nextBtns = root.querySelectorAll( nextSel );
		const footer   = root.querySelector( '.tvsg-carousel-footer' );

		// Hide redundant dots bar in continuous streaming mode.
		if ( footer ) footer.style.display = 'none';

		let isDown       = false;
		let startX       = 0;
		let startLeft    = 0;
		let dragged      = false;
		let isHovered    = false;
		let touchPaused  = false;
		let touchTimer   = null;
		let isInfinite   = false;
		let loopWidth    = 0;
		let scrollFloat  = 0;
		let animPaused   = false;
		let lastTime     = 0;

		const prefersReduced = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
		const SPEED_PX_SEC   = 32; // Smooth, cinematic glide speed.

		function initInfiniteLoop() {
			if ( isInfinite ) return;
			const origCards = Array.from( track.children );
			if ( origCards.length < 2 ) return;

			// Duplicate cards once (or twice if few items) so the track always overflows cleanly.
			const copies = track.scrollWidth <= track.clientWidth * 1.2 ? 2 : 1;
			const frag   = document.createDocumentFragment();
			for ( let c = 0; c < copies; c++ ) {
				origCards.forEach( ( card ) => {
					const clone = card.cloneNode( true );
					clone.classList.add( 'is-carousel-clone' );
					clone.setAttribute( 'aria-hidden', 'true' );
					clone.setAttribute( 'tabindex', '-1' );
					if ( typeof onCloneCard === 'function' ) {
						onCloneCard( clone );
					}
					frag.appendChild( clone );
				} );
			}
			track.appendChild( frag );
			track.classList.add( 'tvsg-carousel-infinite' );
			isInfinite  = true;
			loopWidth   = track.scrollWidth / ( copies + 1 );
			scrollFloat = track.scrollLeft;

			// Arrows are always active in infinite loop mode.
			prevBtns.forEach( ( b ) => { b.disabled = false; } );
			nextBtns.forEach( ( b ) => { b.disabled = false; } );
		}

		function recalcLoopWidth() {
			if ( ! isInfinite ) return;
			const totalChildren = track.children.length;
			const origCount     = track.querySelectorAll( ':scope > :not(.is-carousel-clone)' ).length;
			if ( origCount > 0 && totalChildren > origCount ) {
				const multiplier = totalChildren / origCount;
				loopWidth = track.scrollWidth / multiplier;
			}
		}

		function wrapPosition() {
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
			if ( ! lastTime ) lastTime = ts;
			const dt = Math.min( 0.05, ( ts - lastTime ) / 1000 );
			lastTime = ts;

			const modalOpen = document.body.style.overflow === 'hidden';
			if ( isInfinite && ! prefersReduced && ! isHovered && ! isDown && ! touchPaused && ! animPaused && ! modalOpen && ! document.hidden && loopWidth > 0 ) {
				scrollFloat += SPEED_PX_SEC * dt;
				if ( scrollFloat >= loopWidth ) {
					scrollFloat -= loopWidth;
				}
				track.scrollLeft = scrollFloat;
			} else {
				scrollFloat = track.scrollLeft;
			}

			requestAnimationFrame( tick );
		}

		function smoothNudge( dir ) {
			if ( ! isInfinite ) {
				const step = Math.max( 240, track.clientWidth * 0.75 );
				track.scrollBy( { left: dir * step, behavior: 'smooth' } );
				return;
			}
			// Temporarily pause rAF glide while animating nudge.
			animPaused = true;
			const firstCard = track.firstElementChild;
			const cardStep  = firstCard ? ( firstCard.getBoundingClientRect().width + 16 ) * 2 : 320;
			let target      = track.scrollLeft + dir * cardStep;
			if ( target < 0 ) {
				track.scrollLeft += loopWidth;
				target += loopWidth;
			} else if ( target >= loopWidth * 1.5 ) {
				track.scrollLeft -= loopWidth;
				target -= loopWidth;
			}
			track.scrollTo( { left: target, behavior: 'smooth' } );
			setTimeout( () => {
				wrapPosition();
				scrollFloat = track.scrollLeft;
				animPaused  = false;
			}, 480 );
		}

		prevBtns.forEach( ( b ) => b.addEventListener( 'click', () => smoothNudge( -1 ) ) );
		nextBtns.forEach( ( b ) => b.addEventListener( 'click', () => smoothNudge( 1 ) ) );

		if ( wrap ) {
			wrap.addEventListener( 'mouseenter', () => { isHovered = true; } );
			wrap.addEventListener( 'mouseleave', () => { isHovered = false; } );
		}

		// Touch pause & seamless wrap
		track.addEventListener( 'touchstart', () => {
			touchPaused = true;
			clearTimeout( touchTimer );
		}, { passive: true } );
		track.addEventListener( 'touchend', () => {
			clearTimeout( touchTimer );
			touchTimer = setTimeout( () => {
				wrapPosition();
				scrollFloat = track.scrollLeft;
				touchPaused = false;
			}, 2200 );
		}, { passive: true } );

		// Desktop mouse drag-to-scroll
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
			wrapPosition();
			scrollFloat = track.scrollLeft;
			if ( dragged ) {
				setTimeout( () => { dragged = false; }, 40 );
			}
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

		window.addEventListener( 'resize', recalcLoopWidth );

		// Initialize loop & start smooth glide
		initInfiniteLoop();
		setTimeout( recalcLoopWidth, 300 );
		requestAnimationFrame( tick );

		return { wasDragged: () => dragged };
	}

	// ─────────────────────────────────────────────────────────────
	// Programs Catalog Shortcode ([tv_schedule_programs] & carousel)
	// ─────────────────────────────────────────────────────────────
	function initProgramsCatalog( root ) {
		setupModal( root );

		let carouselCtrl = { wasDragged: () => false };

		function bindProgramCard( card ) {
			function activate() {
				if ( carouselCtrl.wasDragged() ) return;
				const raw = card.getAttribute( 'data-tvsg-program' );
				if ( ! raw ) return;
				try {
					const prog = JSON.parse( raw );
					openModal( root, prog );
				} catch ( e ) {
					// Ignore malformed JSON.
				}
			}
			card.addEventListener( 'click', activate );
			card.addEventListener( 'keydown', ( e ) => {
				if ( e.key === 'Enter' || e.key === ' ' ) {
					e.preventDefault();
					activate();
				}
			} );
		}

		root.querySelectorAll( '.tvsg-program-card' ).forEach( bindProgramCard );
		carouselCtrl = setupCarousel( root, '.tvsg-programs-carousel-track', '.tvsg-prog-nav-prev', '.tvsg-prog-nav-next', bindProgramCard );

		const fila = root.querySelector( '.tvsg-programs-carousel-track' );
		if ( fila ) {
			fetch( `${ REST }/programs?date=${ new Date().toLocaleDateString( 'en-CA', { timeZone: 'Africa/Maputo' } ) }` )
				.then( r => r.json() )
				.then( d => {
					const hoje = d.channels[0].programs.filter( p => p.status !== 'past' ).map( p => ( { ...p, poster: leve( p.poster ) } ) );
					if ( ! hoje.length ) return;
					fila.innerHTML = '';
					hoje.forEach( ( p ) => {
						const prog = { ...p, is_live: p.status === 'live' };
					const card = document.createElement( 'article' );
					card.className = 'tvsg-program-card' + ( prog.is_live ? ' is-live' : '' );
					card.setAttribute( 'role', 'button' );
					card.setAttribute( 'tabindex', '0' );
					card.dataset.programId     = prog.id;
					card.dataset.agendamentoId = prog.agendamento_id || '';
					card.setAttribute( 'data-tvsg-program', JSON.stringify( prog ) );

					const genre     = prog.genres && prog.genres[0] ? prog.genres[0] : '';
					const rawTime   = prog.time_label || ( ( prog.start && prog.end ) ? `${ prog.start } – ${ prog.end }` : ( prog.start || '' ) );
					const timeRange = String( rawTime ).replace( /#!trpst#[\s\S]*?#!trpen#/g, '' ).trim();
					card.innerHTML = `
						<div class="tvsg-card-media">
							${ prog.poster
								? `<img class="tvsg-card-img" src="${ escAttr( leve( prog.poster ) ) }" alt="${ escAttr( prog.title ) }" loading="lazy" decoding="async" />`
								: `<div class="tvsg-card-placeholder" aria-hidden="true"><span>${ escHtml( ( prog.title || '' ).substring( 0, 2 ) ) }</span></div>` }
						</div>
						${ prog.is_live ? `<span class="tvsg-card-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>${ escHtml( I18N.live || 'NO AR AGORA' ) }</span>` : '' }
						${ timeRange ? `<span class="tvsg-card-time">${ escHtml( timeRange ) }</span>` : '' }
						<div class="tvsg-card-overlay">
							${ genre ? `<span class="tvsg-card-category">${ escHtml( genre ) }</span>` : '' }
							<h3 class="tvsg-card-title">${ escHtml( prog.title ) }</h3>
						</div>
					`;
					fila.appendChild( card );
						bindProgramCard( card );
					} );
				} )
				.catch( () => {} );
		}

		// Progressive Load More + Auto Infinite Scroll for [tv_schedule_programs]
		const loadWrap = root.querySelector( '[data-tvsg-prog-loadmore]' );
		const gridEl   = root.querySelector( '.tvsg-programs-grid' );

		if ( loadWrap && gridEl ) {
			let remaining = [];
			const b64 = loadWrap.getAttribute( 'data-remaining-b64' ) || '';
			if ( b64 ) {
				try {
					const bin   = atob( b64 );
					const bytes = new Uint8Array( bin.length );
					for ( let i = 0; i < bin.length; i++ ) {
						bytes[ i ] = bin.charCodeAt( i );
					}
					const decoded = typeof TextDecoder !== 'undefined'
						? new TextDecoder( 'utf-8' ).decode( bytes )
						: decodeURIComponent( escape( bin ) );
					const parsed = JSON.parse( decoded );
					if ( Array.isArray( parsed ) ) {
						remaining = parsed;
					}
				} catch ( e ) {}
			} else {
				const remScript = root.querySelector( '.tvsg-programs-remaining' );
				if ( remScript ) {
					try { remaining = JSON.parse( remScript.textContent || '[]' ); } catch ( e ) {}
				}
			}

			const perPage  = parseInt( root.dataset.perPage, 10 ) || 12;
			let total      = parseInt( root.dataset.total, 10 ) || ( gridEl.children.length + remaining.length );
			const countEl  = loadWrap.querySelector( '.tvsg-load-more-count' );
			const btnEl    = loadWrap.querySelector( '.tvsg-load-more-btn' );

			function appendNextBatch() {
				if ( ! remaining.length ) {
					loadWrap.style.display = 'none';
					return;
				}
				const batch = remaining.splice( 0, perPage );
				batch.forEach( ( prog ) => {
					const card = document.createElement( 'article' );
					card.className = 'tvsg-program-card' + ( prog.is_live ? ' is-live' : '' );
					card.setAttribute( 'role', 'button' );
					card.setAttribute( 'tabindex', '0' );
					card.dataset.programId     = prog.id;
					card.dataset.agendamentoId = prog.agendamento_id || '';
					card.setAttribute( 'data-tvsg-program', JSON.stringify( prog ) );

					const genre     = prog.genres && prog.genres[0] ? prog.genres[0] : '';
					const rawTime   = prog.time_label || ( ( prog.start && prog.end ) ? `${ prog.start } – ${ prog.end }` : ( prog.start || '' ) );
					const timeRange = String( rawTime ).replace( /#!trpst#[\s\S]*?#!trpen#/g, '' ).trim();
					card.innerHTML = `
						<div class="tvsg-card-media">
							${ prog.poster
								? `<img class="tvsg-card-img" src="${ escAttr( leve( prog.poster ) ) }" alt="${ escAttr( prog.title ) }" loading="lazy" decoding="async" />`
								: `<div class="tvsg-card-placeholder" aria-hidden="true"><span>${ escHtml( ( prog.title || '' ).substring( 0, 2 ) ) }</span></div>` }
						</div>
						${ prog.is_live ? `<span class="tvsg-card-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>${ escHtml( I18N.live || 'NO AR AGORA' ) }</span>` : '' }
						${ timeRange ? `<span class="tvsg-card-time">${ escHtml( timeRange ) }</span>` : '' }
						<div class="tvsg-card-overlay">
							${ genre ? `<span class="tvsg-card-category">${ escHtml( genre ) }</span>` : '' }
							<h3 class="tvsg-card-title">${ escHtml( prog.title ) }</h3>
						</div>
					`;
					gridEl.appendChild( card );
					bindProgramCard( card );
				} );

				const shown = gridEl.querySelectorAll( '.tvsg-program-card' ).length;
				if ( countEl ) countEl.textContent = `A mostrar ${ shown } de ${ total } programas`;
				if ( ! remaining.length ) {
					loadWrap.style.display = 'none';
				}
			}

			fetch( `${ REST }/programs?date=${ new Date().toLocaleDateString( 'en-CA', { timeZone: 'Africa/Maputo' } ) }` )
				.then( r => r.json() )
				.then( d => {
					const hoje = d.channels[0].programs.filter( p => p.status !== 'past' ).map( p => ( { ...p, poster: leve( p.poster ) } ) );
					if ( ! hoje.length ) return;
					total = hoje.length;
					remaining = hoje.map( p => ( { ...p, is_live: p.status === 'live' } ) );
					gridEl.innerHTML = '';
					loadWrap.style.display = '';
					appendNextBatch();
				} )
				.catch( () => {} );

			if ( btnEl ) {
				btnEl.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					appendNextBatch();
				} );
			}
		}

		// Periodically refresh which card has the live badge (every 60s).
		function refreshLiveCard() {
			fetch( `${ REST }/programs/now`, { headers: { } } )
				.then( r => r.json() )
				.then( data => {
					const liveProg  = data && data.current ? data.current : null;
					const liveAgId  = liveProg && liveProg.agendamento_id ? String( liveProg.agendamento_id ) : '';
					const liveId    = liveProg ? String( liveProg.id ) : '';

					root.querySelectorAll( '.tvsg-program-card' ).forEach( card => {
						const cardAgId  = card.dataset.agendamentoId || '';
						const isNowLive = liveAgId !== '' && cardAgId !== ''
							? cardAgId === liveAgId
							: ( liveId !== '' && card.dataset.programId === liveId );
						card.classList.toggle( 'is-live', isNowLive );

						const existingBadge = card.querySelector( '.tvsg-card-live-badge' );

						if ( isNowLive ) {
							if ( ! existingBadge ) {
								const badge = document.createElement( 'span' );
								badge.className = 'tvsg-card-live-badge';
								badge.innerHTML = `<span class="tvsg-live-dot" aria-hidden="true"></span>${ escHtml( I18N.live || 'NO AR AGORA' ) }`;
								card.appendChild( badge );
							}
							// Keep the live program card first in the grid when the broadcast switches.
							if ( gridEl && card.parentElement === gridEl && gridEl.firstElementChild !== card ) {
								gridEl.prepend( card );
							}
							try {
								const prog = JSON.parse( card.getAttribute( 'data-tvsg-program' ) || '{}' );
								prog.status   = 'live';
								prog.is_live  = true;
								prog.date     = liveProg.date || prog.date;
								prog.start    = liveProg.start || prog.start;
								prog.end      = liveProg.end || prog.end;
								prog.duration = liveProg.duration || prog.duration;
								card.setAttribute( 'data-tvsg-program', JSON.stringify( prog ) );
							} catch ( e ) {}
						} else {
							if ( existingBadge ) existingBadge.remove();
							try {
								const prog = JSON.parse( card.getAttribute( 'data-tvsg-program' ) || '{}' );
								if ( prog.is_live ) {
									prog.status  = 'past';
									prog.is_live = false;
									card.setAttribute( 'data-tvsg-program', JSON.stringify( prog ) );
									// Remove the just-finished broadcast from the grid when another show is now live.
									if ( gridEl && card.parentElement === gridEl && liveProg && gridEl.children.length > 1 ) {
										card.remove();
									}
								}
							} catch ( e ) {}
						}
					} );
				} )
				.catch( () => {} );
		}

		setInterval( refreshLiveCard, 60000 );
	}

	// ─────────────────────────────────────────────────────────────
	// Facebook Videos & Reels Gallery + Lazy Lightbox (Horizontal + Prev/Next)
	// ─────────────────────────────────────────────────────────────
	function notifyGlobalVideoPlay() {
		const payload = { type: 'tv-play', sender: 'vid_' + Math.random().toString( 36 ).slice( 2, 8 ), ts: Date.now() };
		try { window.dispatchEvent( new CustomEvent( 'tvsg:media-bus', { detail: payload } ) ); } catch ( e ) {}
		if ( typeof BroadcastChannel !== 'undefined' ) {
			try {
				const ch = new BroadcastChannel( 'tvsg_media_bus' );
				ch.postMessage( payload );
				ch.close();
			} catch ( e ) {}
		}
		try { localStorage.setItem( 'tvsg_media_signal', JSON.stringify( payload ) ); } catch ( e ) {}
	}

	function initFbGallery( root ) {
		const lightbox = root.querySelector( '.tvsg-fb-lightbox' );
		if ( ! lightbox ) return;

		// Portal to document.body so content-visibility/Elementor containment never clips the lightbox.
		if ( lightbox.parentNode !== document.body ) {
			document.body.appendChild( lightbox );
		}

		let currentVideos = [];
		let currentIndex  = -1;

		function getVisibleVideos() {
			const list = [];
			root.querySelectorAll( '.tvsg-fb-card:not(.is-carousel-clone)' ).forEach( ( card ) => {
				if ( card.style.display === 'none' ) return;
				const raw = card.getAttribute( 'data-tvsg-fb-video' );
				if ( ! raw ) return;
				try {
					list.push( { card, data: JSON.parse( raw ) } );
				} catch ( e ) {}
			} );
			return list;
		}

		function closeLightbox() {
			lightbox.style.display = 'none';
			lightbox.innerHTML     = '';
			document.body.style.overflow = '';
			currentIndex = -1;
		}

		function renderLightboxIndex( idx ) {
			if ( ! currentVideos.length ) return;
			currentIndex = ( idx + currentVideos.length ) % currentVideos.length;
			const vid    = currentVideos[ currentIndex ].data;
			if ( ! vid || ! vid.url ) return;
			notifyGlobalVideoPlay();

			const embedUrl = `https://www.facebook.com/plugins/video.php?href=${ encodeURIComponent( vid.url ) }&show_text=false&autoplay=true`;
			const hasMulti = currentVideos.length > 1;
			const counter  = hasMulti ? `<span class="tvsg-fb-lightbox-counter">${ currentIndex + 1 } / ${ currentVideos.length }</span>` : '';

			lightbox.innerHTML = `
				${ hasMulti ? `
				<button type="button" class="tvsg-fb-lb-arrow tvsg-fb-lb-prev" aria-label="Vídeo anterior">
					<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
				</button>
				` : '' }
				<div class="tvsg-fb-lightbox-dialog is-landscape" role="document">
					<div class="tvsg-fb-lightbox-bar">
						<div class="tvsg-fb-lightbox-title-wrap">
							${ counter }
							<span class="tvsg-fb-lightbox-title">${ escHtml( vid.title || '' ) }</span>
						</div>
						<div class="tvsg-fb-lightbox-actions">
							<a class="tvsg-fb-ext-link" href="${ escAttr( vid.url ) }" target="_blank" rel="noopener noreferrer">Facebook ↗</a>
							<button type="button" class="tvsg-fb-lightbox-close" aria-label="${ escHtml( I18N.close || 'Fechar' ) }">
								<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
							</button>
						</div>
					</div>
					<div class="tvsg-fb-iframe-wrap">
						<iframe
							src="${ escAttr( embedUrl ) }"
							allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
							allowfullscreen="true"
							frameborder="0"
							scrolling="no"
							loading="eager"
							title="${ escAttr( vid.title || 'Facebook Video' ) }"></iframe>
					</div>
					${ hasMulti ? `
					<div class="tvsg-fb-lb-mobile-nav">
						<button type="button" class="tvsg-fb-lb-mbtn tvsg-fb-lb-prev">‹ Anterior</button>
						<button type="button" class="tvsg-fb-lb-mbtn tvsg-fb-lb-next">Próximo ›</button>
					</div>
					` : '' }
				</div>
				${ hasMulti ? `
				<button type="button" class="tvsg-fb-lb-arrow tvsg-fb-lb-next" aria-label="Próximo vídeo">
					<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
				</button>
				` : '' }
			`;

			lightbox.style.display = 'flex';
			document.body.style.overflow = 'hidden';

			const closeBtn = lightbox.querySelector( '.tvsg-fb-lightbox-close' );
			if ( closeBtn ) {
				closeBtn.addEventListener( 'click', closeLightbox );
				closeBtn.focus();
			}
			lightbox.querySelectorAll( '.tvsg-fb-lb-prev' ).forEach( ( b ) =>
				b.addEventListener( 'click', ( e ) => { e.stopPropagation(); renderLightboxIndex( currentIndex - 1 ); } )
			);
			lightbox.querySelectorAll( '.tvsg-fb-lb-next' ).forEach( ( b ) =>
				b.addEventListener( 'click', ( e ) => { e.stopPropagation(); renderLightboxIndex( currentIndex + 1 ); } )
			);
			trapFocus( lightbox );
		}

		lightbox.addEventListener( 'click', ( e ) => {
			if ( e.target === lightbox ) closeLightbox();
		} );

		document.addEventListener( 'keydown', ( e ) => {
			if ( lightbox.style.display !== 'flex' ) return;
			if ( e.key === 'Escape' ) {
				closeLightbox();
			} else if ( e.key === 'ArrowRight' && currentVideos.length > 1 ) {
				renderLightboxIndex( currentIndex + 1 );
			} else if ( e.key === 'ArrowLeft' && currentVideos.length > 1 ) {
				renderLightboxIndex( currentIndex - 1 );
			}
		} );

		let fbCarouselCtrl = { wasDragged: () => false };

		function bindFbCard( card ) {
			function activate() {
				if ( fbCarouselCtrl.wasDragged() ) return;
				currentVideos = getVisibleVideos();
				let idx       = currentVideos.findIndex( ( item ) => item.card === card );
				if ( idx < 0 ) {
					const raw = card.getAttribute( 'data-tvsg-fb-video' );
					if ( raw ) {
						try {
							const clicked = JSON.parse( raw );
							idx = currentVideos.findIndex( ( item ) => item.data && item.data.url === clicked.url );
						} catch ( e ) {}
					}
				}
				if ( idx >= 0 ) {
					renderLightboxIndex( idx );
				}
			}
			card.addEventListener( 'click', activate );
			card.addEventListener( 'keydown', ( e ) => {
				if ( e.key === 'Enter' || e.key === ' ' ) {
					e.preventDefault();
					activate();
				}
			} );
		}

		root.querySelectorAll( '.tvsg-fb-card' ).forEach( bindFbCard );
		fbCarouselCtrl = setupCarousel( root, '.tvsg-fb-carousel-track', '.tvsg-fb-nav-prev', '.tvsg-fb-nav-next', bindFbCard );

		// Grid filters + REST API Pagination / Infinite Scroll
		const gridEl      = root.querySelector( '.tvsg-fb-grid' );
		const searchInput = root.querySelector( '.tvsg-fb-search-input' );
		const progSelect  = root.querySelector( '.tvsg-fb-program-select' );
		const catSelect   = root.querySelector( '.tvsg-fb-category-select' );
		const pillBtns    = root.querySelectorAll( '[data-program-pill]' );
		const emptyMsg    = root.querySelector( '.tvsg-fb-filter-empty' );
		const loadWrap    = root.querySelector( '[data-tvsg-fb-loadmore]' );

		const perPage      = parseInt( root.dataset.perPage, 10 ) || 12;
		const formatAttr   = root.dataset.format || 'all';
		const initCategory = root.dataset.initCategory || '';
		let currentPage    = 1;
		let hasMore        = root.dataset.hasMore === '1';
		let isLoading      = false;
		let searchTimer    = null;

		function buildFbCardElement( vid ) {
			const isReel   = vid.format === 'vertical';
			const catAttr  = ( vid.cat_slugs || [] ).join( ',' );
			const progKey  = ( vid.subtitle || '' ).trim().toLowerCase();
			const searchTx = `${ vid.title || '' } ${ vid.subtitle || '' } ${ ( vid.cat_names || [] ).join( ' ' ) }`.toLowerCase();

			const card = document.createElement( 'article' );
			card.className = `tvsg-fb-card ${ isReel ? 'is-reel' : 'is-video' }`;
			card.setAttribute( 'role', 'button' );
			card.setAttribute( 'tabindex', '0' );
			card.dataset.categories = catAttr;
			card.dataset.program    = progKey;
			card.dataset.search     = searchTx;
			card.setAttribute( 'data-tvsg-fb-video', JSON.stringify( { title: vid.title, url: vid.url, format: vid.format } ) );
			card.setAttribute( 'aria-label', `Reproduzir: ${ vid.title }` );

			const subtitleText = vid.subtitle
				? vid.subtitle
				: ( vid.cat_names && vid.cat_names.length ? vid.cat_names.join( ' · ' ) : ( vid.date_rel ? `há ${ vid.date_rel }` : '' ) );

			const statsParts = [];
			if ( vid.likes ) {
				statsParts.push( `<span class="tvsg-fb-stat" title="Likes / Reações"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg><span>${ escHtml( vid.likes ) }</span></span>` );
			}
			if ( vid.comments ) {
				statsParts.push( `<span class="tvsg-fb-stat" title="Comentários"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg><span>${ escHtml( vid.comments ) }</span></span>` );
			}
			if ( vid.shares ) {
				statsParts.push( `<span class="tvsg-fb-stat" title="Partilhas"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg><span>${ escHtml( vid.shares ) }</span></span>` );
			}

			card.innerHTML = `
				<div class="tvsg-fb-thumb-wrap">
					${ vid.poster
						? `<img class="tvsg-fb-thumb" src="${ escAttr( vid.poster ) }" alt="${ escAttr( vid.title ) }" loading="lazy" decoding="async" />`
						: `<div class="tvsg-fb-thumb-placeholder" aria-hidden="true"><svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/></svg></div>` }
					<span class="tvsg-fb-play-btn" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>
					${ vid.duration ? `<span class="tvsg-fb-duration">${ escHtml( vid.duration ) }</span>` : '' }
				</div>
				<div class="tvsg-fb-meta">
					<h3 class="tvsg-fb-title">${ escHtml( vid.title ) }</h3>
					${ subtitleText ? `<div class="tvsg-fb-subtitle">${ escHtml( subtitleText ) }</div>` : '' }
					${ statsParts.length ? `<div class="tvsg-fb-stats">${ statsParts.join( '' ) }</div>` : '' }
				</div>
			`;
			bindFbCard( card );
			return card;
		}

		function fetchFbVideosPage( page, replace ) {
			if ( ! gridEl || isLoading ) return;
			isLoading = true;

			const btnEl   = loadWrap ? loadWrap.querySelector( '.tvsg-load-more-btn' ) : null;
			const countEl = loadWrap ? loadWrap.querySelector( '.tvsg-load-more-count' ) : null;
			if ( btnEl ) {
				btnEl.disabled    = true;
				btnEl.textContent = 'A carregar…';
			}

			const q    = searchInput ? searchInput.value.trim() : '';
			const prog = progSelect ? progSelect.value : 'all';
			const cat  = catSelect ? catSelect.value : ( initCategory || 'all' );

			const params = new URLSearchParams( {
				page: String( page ),
				per_page: String( perPage ),
				format: formatAttr,
				category: cat === 'all' ? '' : cat,
				program: prog === 'all' ? '' : prog,
				search: q,
			} );

			fetch( `${ REST }/fb-videos?${ params.toString() }`, { headers: { } } )
				.then( ( r ) => r.json() )
				.then( ( data ) => {
					isLoading = false;
					if ( replace ) gridEl.innerHTML = '';

					const items = Array.isArray( data.items ) ? data.items : [];
					items.forEach( ( vid ) => gridEl.appendChild( buildFbCardElement( vid ) ) );

					currentPage = data.page || page;
					hasMore     = !! data.has_more;

					const shown = gridEl.querySelectorAll( '.tvsg-fb-card' ).length;
					const total = data.total || shown;

					if ( emptyMsg ) {
						emptyMsg.style.display = shown === 0 ? 'block' : 'none';
					}
					if ( loadWrap ) {
						loadWrap.style.display = hasMore ? '' : 'none';
						if ( countEl ) countEl.textContent = `A mostrar ${ shown } de ${ total } vídeos`;
						if ( btnEl ) {
							btnEl.disabled    = false;
							btnEl.textContent = 'Carregar mais vídeos';
						}
					}
				} )
				.catch( () => {
					isLoading = false;
					if ( btnEl ) {
						btnEl.disabled    = false;
						btnEl.textContent = 'Carregar mais vídeos';
					}
				} );
		}

		function applyFbFilters() {
			// If more videos exist on server (or we already paginated), query REST for full-catalog accuracy.
			const totalVideos = parseInt( root.dataset.total, 10 ) || 0;
			if ( gridEl && totalVideos > perPage ) {
				fetchFbVideosPage( 1, true );
				return;
			}

			const q    = searchInput ? searchInput.value.toLowerCase().trim() : '';
			const prog = progSelect ? progSelect.value : 'all';
			const cat  = catSelect ? catSelect.value : 'all';

			let visibleCount = 0;
			root.querySelectorAll( '.tvsg-fb-card' ).forEach( ( card ) => {
				const text  = card.dataset.search || '';
				const cProg = card.dataset.program || '';
				const cCats = ( card.dataset.categories || '' ).split( ',' ).filter( Boolean );

				const matchQ    = ! q || text.includes( q );
				const matchProg = prog === 'all' || cProg === prog;
				const matchCat  = cat === 'all' || cCats.includes( cat );

				const show = matchQ && matchProg && matchCat;
				card.style.display = show ? '' : 'none';
				if ( show ) visibleCount++;
			} );

			if ( emptyMsg ) {
				emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
			}
		}

		function syncProgramPills( val ) {
			pillBtns.forEach( ( b ) => {
				const active = ( b.dataset.programPill || 'all' ) === val;
				b.classList.toggle( 'is-active', active );
				b.setAttribute( 'aria-selected', active ? 'true' : 'false' );
			} );
		}

		if ( searchInput ) {
			searchInput.addEventListener( 'input', () => {
				clearTimeout( searchTimer );
				searchTimer = setTimeout( applyFbFilters, 220 );
			} );
		}
		if ( progSelect ) {
			progSelect.addEventListener( 'change', () => {
				syncProgramPills( progSelect.value );
				applyFbFilters();
			} );
		}
		if ( catSelect ) catSelect.addEventListener( 'change', applyFbFilters );
		if ( pillBtns.length ) {
			pillBtns.forEach( ( btn ) => {
				btn.addEventListener( 'click', () => {
					const val = btn.dataset.programPill || 'all';
					if ( progSelect ) progSelect.value = val;
					syncProgramPills( val );
					applyFbFilters();
				} );
			} );
		}

		if ( loadWrap && gridEl ) {
			const loadBtn = loadWrap.querySelector( '.tvsg-load-more-btn' );
			if ( loadBtn ) {
				loadBtn.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					if ( hasMore && ! isLoading ) fetchFbVideosPage( currentPage + 1, false );
				} );
			}
		}
	}

	// ─────────────────────────────────────────────────────────────
	// YouTube Channel Videos Gallery ([tv_youtube_grid] & carousel) + Lazy Lightbox
	// ─────────────────────────────────────────────────────────────
	function initYtGallery( root ) {
		const lightbox = root.querySelector( '.tvsg-yt-lightbox' );
		if ( ! lightbox ) return;

		// Portal to document.body so Elementor sections never clip or overlap the lightbox.
		if ( lightbox.parentNode !== document.body ) {
			document.body.appendChild( lightbox );
		}

		let currentVideos = [];
		let currentIndex  = -1;

		function getVisibleVideos() {
			const list = [];
			root.querySelectorAll( '.tvsg-yt-card:not(.is-carousel-clone)' ).forEach( ( card ) => {
				if ( card.style.display === 'none' ) return;
				const raw = card.getAttribute( 'data-tvsg-yt-video' );
				if ( ! raw ) return;
				try {
					list.push( { card, data: JSON.parse( raw ) } );
				} catch ( e ) {}
			} );
			return list;
		}

		function closeLightbox() {
			lightbox.style.display = 'none';
			lightbox.innerHTML     = '';
			document.body.style.overflow = '';
			currentIndex = -1;
		}

		function renderLightboxIndex( idx ) {
			if ( ! currentVideos.length ) return;
			currentIndex = ( idx + currentVideos.length ) % currentVideos.length;
			const vid    = currentVideos[ currentIndex ].data;
			if ( ! vid || ! vid.id ) return;
			notifyGlobalVideoPlay();

			const embedBase = vid.embed_url || `https://www.youtube-nocookie.com/embed/${ encodeURIComponent( vid.id ) }`;
			const embedUrl  = `${ embedBase }?autoplay=1&rel=0&modestbranding=1`;
			const watchUrl  = vid.url || `https://www.youtube.com/watch?v=${ encodeURIComponent( vid.id ) }`;
			const hasMulti  = currentVideos.length > 1;
			const counter   = hasMulti ? `<span class="tvsg-fb-lightbox-counter">${ currentIndex + 1 } / ${ currentVideos.length }</span>` : '';

			lightbox.innerHTML = `
				${ hasMulti ? `
				<button type="button" class="tvsg-fb-lb-arrow tvsg-yt-lb-arrow tvsg-yt-lb-prev" aria-label="Vídeo anterior">
					<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
				</button>
				` : '' }
				<div class="tvsg-fb-lightbox-dialog is-landscape" role="document">
					<div class="tvsg-fb-lightbox-bar">
						<div class="tvsg-fb-lightbox-title-wrap">
							${ counter }
							<span class="tvsg-fb-lightbox-title">${ escHtml( vid.title || '' ) }</span>
						</div>
						<div class="tvsg-fb-lightbox-actions">
							<a class="tvsg-fb-ext-link tvsg-yt-ext-link" href="${ escAttr( watchUrl ) }" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
							<button type="button" class="tvsg-fb-lightbox-close" aria-label="${ escHtml( I18N.close || 'Fechar' ) }">
								<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
							</button>
						</div>
					</div>
					<div class="tvsg-fb-iframe-wrap">
						<iframe
							src="${ escAttr( embedUrl ) }"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
							allowfullscreen="true"
							referrerpolicy="strict-origin-when-cross-origin"
							frameborder="0"
							loading="eager"
							title="${ escAttr( vid.title || 'YouTube Video' ) }"></iframe>
					</div>
					${ hasMulti ? `
					<div class="tvsg-fb-lb-mobile-nav">
						<button type="button" class="tvsg-fb-lb-mbtn tvsg-yt-lb-mbtn tvsg-yt-lb-prev">‹ Anterior</button>
						<button type="button" class="tvsg-fb-lb-mbtn tvsg-yt-lb-mbtn tvsg-yt-lb-next">Próximo ›</button>
					</div>
					` : '' }
				</div>
				${ hasMulti ? `
				<button type="button" class="tvsg-fb-lb-arrow tvsg-yt-lb-arrow tvsg-yt-lb-next" aria-label="Próximo vídeo">
					<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
				</button>
				` : '' }
			`;

			lightbox.style.display = 'flex';
			document.body.style.overflow = 'hidden';

			const closeBtn = lightbox.querySelector( '.tvsg-fb-lightbox-close' );
			if ( closeBtn ) {
				closeBtn.addEventListener( 'click', closeLightbox );
				closeBtn.focus();
			}
			lightbox.querySelectorAll( '.tvsg-yt-lb-prev' ).forEach( ( b ) =>
				b.addEventListener( 'click', ( e ) => { e.stopPropagation(); renderLightboxIndex( currentIndex - 1 ); } )
			);
			lightbox.querySelectorAll( '.tvsg-yt-lb-next' ).forEach( ( b ) =>
				b.addEventListener( 'click', ( e ) => { e.stopPropagation(); renderLightboxIndex( currentIndex + 1 ); } )
			);
			trapFocus( lightbox );
		}

		lightbox.addEventListener( 'click', ( e ) => {
			if ( e.target === lightbox ) closeLightbox();
		} );

		document.addEventListener( 'keydown', ( e ) => {
			if ( lightbox.style.display !== 'flex' ) return;
			if ( e.key === 'Escape' ) {
				closeLightbox();
			} else if ( e.key === 'ArrowRight' && currentVideos.length > 1 ) {
				renderLightboxIndex( currentIndex + 1 );
			} else if ( e.key === 'ArrowLeft' && currentVideos.length > 1 ) {
				renderLightboxIndex( currentIndex - 1 );
			}
		} );

		let ytCarouselCtrl = { wasDragged: () => false };

		function attachThumbFallback( container ) {
			container.querySelectorAll( 'img[data-fallback-src]' ).forEach( ( img ) => {
				img.addEventListener( 'error', function onErr() {
					const fb = img.getAttribute( 'data-fallback-src' );
					if ( fb && img.src !== fb ) {
						img.removeEventListener( 'error', onErr );
						img.src = fb;
					}
				} );
			} );
		}

		function bindYtCard( card ) {
			function activate( e ) {
				if ( e && e.target && e.target.closest( 'a' ) ) return;
				if ( ytCarouselCtrl.wasDragged() ) return;
				currentVideos = getVisibleVideos();
				let idx       = currentVideos.findIndex( ( item ) => item.card === card );
				if ( idx < 0 ) {
					const raw = card.getAttribute( 'data-tvsg-yt-video' );
					if ( raw ) {
						try {
							const clicked = JSON.parse( raw );
							idx = currentVideos.findIndex( ( item ) => item.data && item.data.id === clicked.id );
						} catch ( err ) {}
					}
				}
				if ( idx >= 0 ) {
					renderLightboxIndex( idx );
				}
			}
			card.addEventListener( 'click', activate );
			card.addEventListener( 'keydown', ( e ) => {
				if ( e.key === 'Enter' || e.key === ' ' ) {
					if ( e.target && e.target.closest( 'a' ) ) return;
					e.preventDefault();
					activate( e );
				}
			} );
		}

		attachThumbFallback( root );
		root.querySelectorAll( '.tvsg-yt-card' ).forEach( bindYtCard );
		ytCarouselCtrl = setupCarousel( root, '.tvsg-yt-carousel-track', '.tvsg-yt-nav-prev', '.tvsg-yt-nav-next', bindYtCard );

		// Shared state for Grid & Real-Time Polling
		const gridEl        = root.querySelector( '.tvsg-yt-grid' );
		const featuredSlot  = root.querySelector( '[data-tvsg-yt-featured-slot]' );
		const newBanner     = root.querySelector( '[data-tvsg-yt-new-banner]' );
		const totalPill     = root.querySelector( '[data-tvsg-yt-total-pill]' );
		const searchInput   = root.querySelector( '.tvsg-yt-search-input' );
		const tabBtns       = root.querySelectorAll( '[data-yt-source]' );
		const emptyMsg      = root.querySelector( '.tvsg-yt-filter-empty' );
		const loadWrap      = root.querySelector( '[data-tvsg-yt-loadmore]' );

		const channelId     = root.dataset.channelId || '';
		let channelTitle    = root.dataset.channelTitle || 'TV Sucesso';
		const layoutMode    = root.dataset.layout || 'grid';
		const useFeatured   = root.dataset.featured === '1' && layoutMode === 'grid';
		const pollInterval  = parseInt( root.dataset.pollInterval, 10 ) || 0;
		const perPage       = parseInt( root.dataset.perPage, 10 ) || 13;
		let activeSource    = root.dataset.source || 'all';
		let latestId        = root.dataset.latestId || '';
		let currentPage     = 1;
		let hasMore         = root.dataset.hasMore === '1';
		let isLoading       = false;
		let searchTimer     = null;
		let reqSeq          = 0;
		let bannerTimer     = null;

		function serializeVideo( vid ) {
			return JSON.stringify( {
				id: vid.id,
				title: vid.title,
				url: vid.url,
				embed_url: vid.embed_url,
				thumbnail: vid.thumbnail,
				thumbnail_hd: vid.thumbnail_hd || vid.thumbnail,
				duration: vid.duration || '',
				views: vid.views || '',
				published_rel: vid.published_rel || '',
				is_live: !! vid.is_live,
			} );
		}

		function buildYtCardElement( vid, isFresh ) {
			const card = document.createElement( 'article' );
			card.className = 'tvsg-yt-card' + ( vid.is_live ? ' is-live' : '' ) + ( isFresh ? ' is-fresh-arrival' : '' );
			card.setAttribute( 'role', 'button' );
			card.setAttribute( 'tabindex', '0' );
			card.dataset.videoId = vid.id || '';
			card.setAttribute( 'data-tvsg-yt-video', serializeVideo( vid ) );
			card.setAttribute( 'aria-label', `Reproduzir: ${ vid.title }` );

			const metaParts = [ vid.views, vid.published_rel ].filter( ( s ) => s && String( s ).trim() !== '' );
			const badgeHtml = vid.is_live
				? `<span class="tvsg-yt-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>EM DIRETO</span>`
				: ( vid.duration ? `<span class="tvsg-yt-duration">${ escHtml( vid.duration ) }</span>` : '' );

			card.innerHTML = `
				<div class="tvsg-yt-thumb-wrap">
					<img class="tvsg-yt-thumb" src="${ escAttr( vid.thumbnail ) }" alt="${ escAttr( vid.title ) }" loading="lazy" decoding="async" />
					<span class="tvsg-yt-play-btn" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>
					${ badgeHtml }
				</div>
				<div class="tvsg-yt-meta">
					<h3 class="tvsg-yt-title">${ escHtml( vid.title ) }</h3>
					${ metaParts.length ? `<div class="tvsg-yt-subtitle">${ escHtml( metaParts.join( ' · ' ) ) }</div>` : '' }
				</div>
			`;
			bindYtCard( card );
			return card;
		}

		function buildYtFeaturedElement( vid, isFresh ) {
			const card = document.createElement( 'article' );
			card.className = 'tvsg-yt-card tvsg-yt-featured-card' + ( vid.is_live ? ' is-live' : '' ) + ( isFresh ? ' is-fresh-arrival' : '' );
			card.setAttribute( 'role', 'button' );
			card.setAttribute( 'tabindex', '0' );
			card.dataset.videoId = vid.id || '';
			card.setAttribute( 'data-tvsg-yt-video', serializeVideo( vid ) );
			card.setAttribute( 'aria-label', `Vídeo mais recente — Reproduzir: ${ vid.title }` );

			const metaParts = [ vid.views, vid.published_rel ].filter( ( s ) => s && String( s ).trim() !== '' );
			const thumbSrc  = vid.thumbnail_hd || vid.thumbnail;
			const mediaBadge = vid.is_live
				? `<span class="tvsg-yt-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>EM DIRETO</span>`
				: ( vid.duration ? `<span class="tvsg-yt-duration">${ escHtml( vid.duration ) }</span>` : '' );
			const kickerBadge = vid.is_live
				? `<span class="tvsg-yt-featured-badge is-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>EM DIRETO AGORA</span>`
				: `<span class="tvsg-yt-featured-badge">${ isFresh ? 'NOVO VÍDEO · MAIS RECENTE' : 'MAIS RECENTE' }</span>`;

			card.innerHTML = `
				<div class="tvsg-yt-featured-media">
					<img class="tvsg-yt-thumb" src="${ escAttr( thumbSrc ) }" data-fallback-src="${ escAttr( vid.thumbnail ) }" alt="${ escAttr( vid.title ) }" loading="eager" decoding="async" />
					<span class="tvsg-yt-play-btn tvsg-yt-featured-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>
					${ mediaBadge }
				</div>
				<div class="tvsg-yt-featured-body">
					<div class="tvsg-yt-featured-kicker">
						${ kickerBadge }
						<span class="tvsg-yt-featured-channel">${ escHtml( channelTitle ) }</span>
					</div>
					<h2 class="tvsg-yt-featured-title">${ escHtml( vid.title ) }</h2>
					${ metaParts.length ? `<div class="tvsg-yt-featured-meta">${ escHtml( metaParts.join( ' · ' ) ) }</div>` : '' }
					<div class="tvsg-yt-featured-actions">
						<span class="tvsg-yt-featured-cta">
							<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
							Assistir Agora
						</span>
						<a class="tvsg-yt-featured-ext" href="${ escAttr( vid.url ) }" target="_blank" rel="noopener noreferrer">Ver no YouTube ↗</a>
					</div>
				</div>
			`;
			attachThumbFallback( card );
			bindYtCard( card );
			return card;
		}

		function formatCountPT( num ) {
			try {
				return Number( num ).toLocaleString( 'pt-PT' );
			} catch ( e ) {
				return String( num );
			}
		}

		function showNewVideoBanner( newCount, latestVid ) {
			if ( ! newBanner || ! latestVid ) return;
			const msg = newCount > 1
				? `${ newCount } novos vídeos publicados agora no canal!`
				: `Novo vídeo publicado agora: ${ latestVid.title }`;
			newBanner.innerHTML = `
				<span class="tvsg-yt-new-banner-text">
					<span class="tvsg-live-dot" aria-hidden="true"></span>
					<span>${ escHtml( msg ) }</span>
				</span>
				<button type="button" class="tvsg-yt-new-banner-play">Assistir</button>
			`;
			newBanner.style.display = 'flex';
			const playNow = newBanner.querySelector( '.tvsg-yt-new-banner-play' );
			if ( playNow ) {
				playNow.addEventListener( 'click', () => {
					currentVideos = getVisibleVideos();
					if ( currentVideos.length ) renderLightboxIndex( 0 );
				} );
			}
			clearTimeout( bannerTimer );
			bannerTimer = setTimeout( () => {
				newBanner.style.display = 'none';
			}, 12000 );
		}

		function getDisplayedCount() {
			return root.querySelectorAll( '.tvsg-yt-card:not(.is-carousel-clone)' ).length;
		}

		function updateCounters( total, loadedTotal ) {
			const shown = getDisplayedCount();
			if ( totalPill && total > 0 ) {
				totalPill.textContent = `${ formatCountPT( total ) } vídeos`;
			}
			if ( loadWrap ) {
				const countEl = loadWrap.querySelector( '.tvsg-load-more-count' );
				if ( countEl ) {
					const knownTotal = total && ( ! loadedTotal || total > loadedTotal ) && total > shown;
					countEl.textContent = knownTotal
						? `A mostrar ${ formatCountPT( shown ) } de ${ formatCountPT( total ) } vídeos`
						: `A mostrar ${ formatCountPT( shown ) } vídeos`;
				}
			}
		}

		function fetchYtPage( page, replace ) {
			if ( ! gridEl ) return;
			if ( ! replace && isLoading ) return;
			isLoading = true;
			const mySeq = ++reqSeq;

			const btnEl = loadWrap ? loadWrap.querySelector( '.tvsg-load-more-btn' ) : null;

			if ( replace ) {
				gridEl.classList.add( 'is-loading' );
				if ( featuredSlot ) featuredSlot.classList.add( 'is-loading' );
			}
			if ( btnEl ) {
				btnEl.disabled    = true;
				btnEl.textContent = 'A carregar…';
			}

			const q = searchInput ? searchInput.value.trim() : '';
			const params = new URLSearchParams( {
				channel_id: channelId,
				source: activeSource,
				search: q,
				page: String( page ),
				per_page: String( perPage ),
			} );

			fetch( `${ REST }/youtube-videos?${ params.toString() }`, { headers: { } } )
				.then( ( r ) => r.json() )
				.then( ( data ) => {
					if ( mySeq !== reqSeq ) return;
					isLoading = false;
					gridEl.classList.remove( 'is-loading' );
					if ( featuredSlot ) featuredSlot.classList.remove( 'is-loading' );

					if ( data.channel_title ) channelTitle = data.channel_title;
					const items = Array.isArray( data.items ) ? data.items : [];

					if ( replace ) {
						gridEl.innerHTML = '';
						if ( q === '' && items.length && items[0].id ) {
							latestId = items[0].id;
							root.dataset.latestId = latestId;
						}

						if ( featuredSlot && useFeatured && q === '' && items.length > 0 ) {
							featuredSlot.innerHTML = '';
							featuredSlot.appendChild( buildYtFeaturedElement( items[0], false ) );
							featuredSlot.style.display = '';
							items.slice( 1 ).forEach( ( vid ) => gridEl.appendChild( buildYtCardElement( vid, false ) ) );
						} else {
							if ( featuredSlot ) {
								featuredSlot.innerHTML     = '';
								featuredSlot.style.display = 'none';
							}
							items.forEach( ( vid ) => gridEl.appendChild( buildYtCardElement( vid, false ) ) );
						}
					} else {
						const existingIds = new Set();
						root.querySelectorAll( '.tvsg-yt-card:not(.is-carousel-clone)' ).forEach( ( c ) => {
							if ( c.dataset.videoId ) existingIds.add( c.dataset.videoId );
						} );
						items.forEach( ( vid ) => {
							if ( vid.id && ! existingIds.has( vid.id ) ) {
								gridEl.appendChild( buildYtCardElement( vid, false ) );
							}
						} );
					}

					currentPage = data.page || page;
					hasMore     = !! data.has_more;

					const shown = getDisplayedCount();
					const total = data.total || shown;

					if ( emptyMsg ) {
						emptyMsg.style.display = shown === 0 ? 'block' : 'none';
					}
					if ( loadWrap ) {
						loadWrap.style.display = hasMore ? '' : 'none';
						if ( btnEl ) {
							btnEl.disabled    = false;
							btnEl.textContent = 'Carregar mais vídeos';
						}
					}
					updateCounters( total, data.loaded_total || 0 );
				} )
				.catch( () => {
					if ( mySeq !== reqSeq ) return;
					isLoading = false;
					gridEl.classList.remove( 'is-loading' );
					if ( featuredSlot ) featuredSlot.classList.remove( 'is-loading' );
					if ( btnEl ) {
						btnEl.disabled    = false;
						btnEl.textContent = 'Carregar mais vídeos';
					}
				} );
		}

		// Real-Time Polling for Newly Published Channel Videos
		function applyRealtimeGridUpdate( data ) {
			const freshItems = Array.isArray( data.items ) ? data.items : [];
			if ( ! freshItems.length || ! gridEl ) return;

			if ( data.channel_title ) channelTitle = data.channel_title;
			latestId = data.latest_id || freshItems[0].id || latestId;
			root.dataset.latestId = latestId;

			// Read existing featured card data (if any) before replacing it.
			let prevFeaturedData = null;
			if ( featuredSlot ) {
				const prevFeatCard = featuredSlot.querySelector( '.tvsg-yt-featured-card' );
				if ( prevFeatCard ) {
					try {
						prevFeaturedData = JSON.parse( prevFeatCard.getAttribute( 'data-tvsg-yt-video' ) || 'null' );
					} catch ( e ) {}
				}
			}

			// Collect IDs already in the grid so we never duplicate cards.
			const gridIds = new Set();
			gridEl.querySelectorAll( '.tvsg-yt-card' ).forEach( ( c ) => {
				if ( c.dataset.videoId ) gridIds.add( c.dataset.videoId );
			} );

			if ( featuredSlot && useFeatured ) {
				const newest = freshItems[0];
				// If newest was somehow already in the grid, remove it from grid first.
				const dupInGrid = gridEl.querySelector( `.tvsg-yt-card[data-video-id="${ CSS.escape( newest.id ) }"]` );
				if ( dupInGrid ) dupInGrid.remove();

				featuredSlot.innerHTML = '';
				featuredSlot.appendChild( buildYtFeaturedElement( newest, true ) );
				featuredSlot.style.display = '';

				// Prepend any other new items + demoted previous featured video to top of grid in chronological order.
				const toPrepend = [];
				for ( let i = 1; i < freshItems.length; i++ ) {
					const item = freshItems[ i ];
					if ( gridIds.has( item.id ) ) break;
					toPrepend.push( { vid: item, fresh: ! prevFeaturedData || item.id !== prevFeaturedData.id } );
				}
				if ( prevFeaturedData && prevFeaturedData.id !== newest.id && ! gridIds.has( prevFeaturedData.id ) && ! toPrepend.some( ( x ) => x.vid.id === prevFeaturedData.id ) ) {
					toPrepend.push( { vid: prevFeaturedData, fresh: false } );
				}

				for ( let j = toPrepend.length - 1; j >= 0; j-- ) {
					gridEl.prepend( buildYtCardElement( toPrepend[ j ].vid, toPrepend[ j ].fresh ) );
				}
			} else {
				const toPrepend = [];
				for ( let i = 0; i < freshItems.length; i++ ) {
					if ( gridIds.has( freshItems[ i ].id ) ) break;
					toPrepend.push( freshItems[ i ] );
				}
				for ( let j = toPrepend.length - 1; j >= 0; j-- ) {
					gridEl.prepend( buildYtCardElement( toPrepend[ j ], true ) );
				}
			}

			const total = data.total || getDisplayedCount();
			updateCounters( total );
			showNewVideoBanner( data.new_count || 1, freshItems[0] );
		}

		function applyRealtimeCarouselUpdate( data ) {
			const freshItems = Array.isArray( data.items ) ? data.items : [];
			const track = root.querySelector( '.tvsg-yt-carousel-track' );
			if ( ! freshItems.length || ! track ) return;

			latestId = data.latest_id || freshItems[0].id || latestId;
			root.dataset.latestId = latestId;

			// Replace track items with fresh latest videos and re-init infinite carousel cleanly.
			track.classList.remove( 'tvsg-carousel-infinite' );
			track.innerHTML = '';
			freshItems.forEach( ( vid, idx ) => {
				track.appendChild( buildYtCardElement( vid, idx === 0 ) );
			} );
			ytCarouselCtrl = setupCarousel( root, '.tvsg-yt-carousel-track', '.tvsg-yt-nav-prev', '.tvsg-yt-nav-next', bindYtCard );
			if ( data.total ) updateCounters( data.total );
			showNewVideoBanner( data.new_count || 1, freshItems[0] );
		}

		let pollInFlight = false;
		let lastPollTime = Date.now();

		function pollRealtimeUpdates() {
			if ( pollInFlight || document.hidden || ! channelId ) return;
			// Do not disrupt an active search query.
			if ( searchInput && searchInput.value.trim() !== '' ) return;

			pollInFlight = true;
			lastPollTime = Date.now();

			const params = new URLSearchParams( {
				channel_id: channelId,
				source: activeSource,
				known_id: latestId,
				per_page: String( perPage ),
			} );

			fetch( `${ REST }/youtube-videos/latest?${ params.toString() }`, { headers: { } } )
				.then( ( r ) => r.json() )
				.then( ( data ) => {
					pollInFlight = false;
					if ( ! data || ! data.updated || ! Array.isArray( data.items ) || ! data.items.length ) {
						if ( data && data.total ) updateCounters( data.total );
						return;
					}
					if ( layoutMode === 'carousel' ) {
						applyRealtimeCarouselUpdate( data );
					} else {
						applyRealtimeGridUpdate( data );
					}
				} )
				.catch( () => {
					pollInFlight = false;
				} );
		}

		if ( pollInterval > 0 ) {
			const intervalMs = Math.max( 15000, pollInterval * 1000 );
			setInterval( pollRealtimeUpdates, intervalMs );
			document.addEventListener( 'visibilitychange', () => {
				if ( ! document.hidden && Date.now() - lastPollTime >= 15000 ) {
					pollRealtimeUpdates();
				}
			} );
		}

		if ( ! gridEl ) return;

		if ( searchInput ) {
			searchInput.addEventListener( 'input', () => {
				clearTimeout( searchTimer );
				searchTimer = setTimeout( () => fetchYtPage( 1, true ), 380 );
			} );
		}

		if ( tabBtns.length ) {
			tabBtns.forEach( ( btn ) => {
				btn.addEventListener( 'click', () => {
					const src = btn.dataset.ytSource || 'all';
					if ( src === activeSource && ( ! searchInput || ! searchInput.value.trim() ) ) return;
					activeSource = src;
					if ( searchInput && searchInput.value.trim() ) {
						searchInput.value = '';
					}
					tabBtns.forEach( ( b ) => {
						const active = ( b.dataset.ytSource || 'all' ) === activeSource;
						b.classList.toggle( 'is-active', active );
						b.setAttribute( 'aria-selected', active ? 'true' : 'false' );
					} );
					fetchYtPage( 1, true );
				} );
			} );
		}

		if ( loadWrap ) {
			const loadBtn = loadWrap.querySelector( '.tvsg-load-more-btn' );
			if ( loadBtn ) {
				loadBtn.addEventListener( 'click', ( e ) => {
					e.preventDefault();
					if ( hasMore && ! isLoading ) fetchYtPage( currentPage + 1, false );
				} );
			}
		}
	}

	// ─────────────────────────────────────────────────────────────
	// Hybrid Live Broadcast Player ([tv_live_player] — Kick + Custom HLS.js)
	// ─────────────────────────────────────────────────────────────
	function initLivePlayer( root ) {
		const mode      = root.dataset.mode || 'kick';
		const hlsUrl    = root.dataset.hlsUrl || '';
		const kickUrl   = root.dataset.kickUrl || '';
		const showEpg   = root.dataset.showEpg === '1';

		const stage         = root.querySelector( '.tvsg-live-stage' );
		const topMuteBtn    = root.querySelector( '.tvsg-live-mute' );
		const reloadBtn     = root.querySelector( '.tvsg-live-reload' );
		const theaterBtn    = root.querySelector( '.tvsg-live-theater' );
		const shareBtn      = root.querySelector( '.tvsg-live-share' );
		const pausedOverlay = root.querySelector( '[data-tvsg-tv-paused]' );
		const resumeTvBtn   = root.querySelector( '[data-tvsg-tv-resume]' );

		const isCoarseTouch = Boolean( window.matchMedia && window.matchMedia( '(pointer: coarse)' ).matches );
		let kickMuted       = isCoarseTouch && root.dataset.autoplay === '1';

		function setTopMuteUi( isMuted ) {
			if ( ! topMuteBtn ) return;
			topMuteBtn.classList.toggle( 'is-muted', isMuted );
			topMuteBtn.setAttribute( 'aria-pressed', isMuted ? 'true' : 'false' );
			const txt = isMuted ? 'Ativar som' : 'Silenciar';
			topMuteBtn.setAttribute( 'title', txt );
			topMuteBtn.setAttribute( 'aria-label', txt );
			const lbl = topMuteBtn.querySelector( '.tvsg-live-btn-label' );
			if ( lbl ) lbl.textContent = isMuted ? 'Sem som' : 'Som';
		}

		function buildKickSrc( mutedState ) {
			if ( ! kickUrl ) return '';
			try {
				const u = new URL( kickUrl, window.location.href );
				u.searchParams.set( 'autoplay', 'true' );
				u.searchParams.set( 'muted', mutedState ? 'true' : 'false' );
				return u.toString();
			} catch ( e ) {
				const sep = kickUrl.indexOf( '?' ) !== -1 ? '&' : '?';
				return kickUrl + sep + 'muted=' + ( mutedState ? 'true' : 'false' );
			}
		}

		// ── Mutual Exclusion Bus (Live TV vs Live Radio) ──────────
		const tvSenderId = 'tv_' + Math.random().toString( 36 ).slice( 2, 10 );
		const mediaBus   = ( typeof BroadcastChannel !== 'undefined' )
			? new BroadcastChannel( 'tvsg_media_bus' )
			: null;

		function notifyTvPlay() {
			const payload = { type: 'tv-play', sender: tvSenderId, ts: Date.now() };
			try {
				window.dispatchEvent( new CustomEvent( 'tvsg:media-bus', { detail: payload } ) );
			} catch ( e ) {}
			if ( mediaBus ) {
				try { mediaBus.postMessage( payload ); } catch ( e ) {}
			}
			try {
				localStorage.setItem( 'tvsg_media_signal', JSON.stringify( payload ) );
			} catch ( e ) {}
		}

		function pauseTvForRadio() {
			if ( pausedOverlay ) pausedOverlay.hidden = false;
			if ( mode === 'hls' ) {
				const v = root.querySelector( '.tvsg-hls-video' );
				if ( v && ! v.paused ) v.pause();
			} else {
				const iframe = root.querySelector( '.tvsg-kick-iframe' );
				if ( iframe && iframe.src !== 'about:blank' ) {
					iframe.src = 'about:blank';
				}
			}
		}

		function resumeTvFromRadio() {
			notifyTvPlay();
			if ( pausedOverlay ) pausedOverlay.hidden = true;
			if ( mode === 'hls' ) {
				const v = root.querySelector( '.tvsg-hls-video' );
				if ( v ) v.play().catch( () => {} );
			} else {
				const iframe = root.querySelector( '.tvsg-kick-iframe' );
				if ( iframe && kickUrl ) {
					const nextSrc = buildKickSrc( kickMuted );
					iframe.src = 'about:blank';
					setTimeout( () => { iframe.src = nextSrc; }, 100 );
				}
			}
		}

		function onMediaSignal( payload ) {
			if ( ! payload || payload.sender === tvSenderId ) return;
			if ( payload.type === 'radio-play' ) {
				pauseTvForRadio();
			}
		}

		window.addEventListener( 'tvsg:media-bus', ( e ) => onMediaSignal( e.detail ) );
		if ( mediaBus ) {
			mediaBus.addEventListener( 'message', ( e ) => onMediaSignal( e.data ) );
		}
		window.addEventListener( 'storage', ( e ) => {
			if ( e.key !== 'tvsg_media_signal' || ! e.newValue ) return;
			try { onMediaSignal( JSON.parse( e.newValue ) ); } catch ( err ) {}
		} );

		if ( resumeTvBtn ) {
			resumeTvBtn.addEventListener( 'click', resumeTvFromRadio );
		}

		// Detect interaction with Kick iframe (clicking play/unmute inside cross-origin iframe)
		// and stop any active Radio stream immediately.
		if ( mode === 'kick' ) {
			const kickIframe = root.querySelector( '.tvsg-kick-iframe' );
			let pointerOnStage = false;
			if ( stage ) {
				stage.addEventListener( 'mouseenter', () => { pointerOnStage = true; } );
				stage.addEventListener( 'mouseleave', () => { pointerOnStage = false; } );
				stage.addEventListener( 'touchstart', () => { pointerOnStage = true; }, { passive: true } );
			}
			window.addEventListener( 'blur', () => {
				if ( kickIframe && ( document.activeElement === kickIframe || pointerOnStage ) ) {
					if ( pausedOverlay && ! pausedOverlay.hidden ) return;
					notifyTvPlay();
				}
			} );
			// If Kick autoplays on page entry, ensure any background Radio pop-out stops.
			if ( root.dataset.autoplay === '1' ) {
				notifyTvPlay();
			}
		}

		// ── Theater Mode ──────────────────────────────────────────
		function setTheater( on ) {
			root.classList.toggle( 'is-theater', on );
			document.body.classList.toggle( 'tvsg-theater-active', on );
			if ( theaterBtn ) theaterBtn.classList.toggle( 'is-active', on );
		}

		if ( theaterBtn ) {
			theaterBtn.addEventListener( 'click', () => {
				setTheater( ! root.classList.contains( 'is-theater' ) );
			} );
		}

		document.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'Escape' && root.classList.contains( 'is-theater' ) ) {
				setTheater( false );
			}
		} );

		// ── Share Button (Web Share API / Clipboard + HTTP Fallback) ──
		if ( shareBtn ) {
			shareBtn.addEventListener( 'click', () => {
				const shareUrl   = window.location.href;
				const shareTitle = document.title || 'TV Sucesso — Ao Vivo';
				const confirmCopy = () => {
					const lbl = shareBtn.querySelector( '.tvsg-live-btn-label' );
					if ( lbl ) {
						const orig = lbl.dataset.origLabel || lbl.textContent;
						lbl.dataset.origLabel = orig;
						lbl.textContent = 'Link copiado!';
						setTimeout( () => { lbl.textContent = orig; }, 2000 );
					}
				};
				const copyFallback = () => {
					const ta = document.createElement( 'textarea' );
					ta.value = shareUrl;
					ta.setAttribute( 'readonly', '' );
					ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
					document.body.appendChild( ta );
					try { ta.focus( { preventScroll: true } ); } catch ( e ) { ta.focus(); }
					ta.select();
					ta.setSelectionRange( 0, 99999 );
					try { document.execCommand( 'copy' ); } catch ( e ) {}
					document.body.removeChild( ta );
					confirmCopy();
				};
				const copyUrl = () => {
					if ( navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext ) {
						navigator.clipboard.writeText( shareUrl ).then( confirmCopy ).catch( copyFallback );
					} else {
						copyFallback();
					}
				};
				if ( navigator.share ) {
					navigator.share( { title: shareTitle, url: shareUrl } ).catch( ( err ) => {
						if ( ! err || err.name !== 'AbortError' ) copyUrl();
					} );
				} else {
					copyUrl();
				}
			} );
		}

		// ── Kick Mode Reload & Topbar Sound Toggle ────────────────
		if ( mode === 'kick' ) {
			setTopMuteUi( kickMuted );

			if ( topMuteBtn ) {
				topMuteBtn.addEventListener( 'click', () => {
					kickMuted = ! kickMuted;
					setTopMuteUi( kickMuted );
					if ( ! kickMuted ) {
						notifyTvPlay();
						if ( pausedOverlay ) pausedOverlay.hidden = true;
					}
					const iframe = root.querySelector( '.tvsg-kick-iframe' );
					if ( iframe && kickUrl ) {
						const nextSrc = buildKickSrc( kickMuted );
						iframe.src = 'about:blank';
						setTimeout( () => { iframe.src = nextSrc; }, 80 );
					}
				} );
			}

			if ( reloadBtn ) {
				reloadBtn.addEventListener( 'click', () => {
					resumeTvFromRadio();
				} );
			}
		}

		// ── 100% Custom HLS.js Player Mode ────────────────────────
		if ( mode === 'hls' && hlsUrl ) {
			const video      = root.querySelector( '.tvsg-hls-video' );
			const centerPlay = root.querySelector( '.tvsg-hls-center-play' );
			const unmutePill = root.querySelector( '.tvsg-hls-unmute-pill' );
			const banner     = root.querySelector( '.tvsg-hls-status-banner' );
			const playBtn    = root.querySelector( '.tvsg-hls-playpause' );
			const muteBtn    = root.querySelector( '.tvsg-hls-mute' );
			const volRange   = root.querySelector( '.tvsg-hls-volume' );
			const liveEdgeBtn= root.querySelector( '.tvsg-hls-live-edge' );
			const qualSel    = root.querySelector( '.tvsg-hls-quality' );
			const pipBtn     = root.querySelector( '.tvsg-hls-pip' );
			const fsBtn      = root.querySelector( '.tvsg-hls-fullscreen' );

			let hls = null;
			let hideTimer = null;

			function showStatus( msg ) {
				if ( ! banner ) return;
				banner.textContent   = msg;
				banner.style.display = msg ? 'block' : 'none';
			}

			function syncPlayIcons() {
				if ( ! video ) return;
				const paused = video.paused;
				root.classList.toggle( 'is-playing', ! paused );
				if ( centerPlay ) centerPlay.style.display = paused ? 'flex' : 'none';
				if ( playBtn ) {
					const iPlay  = playBtn.querySelector( '.icon-play' );
					const iPause = playBtn.querySelector( '.icon-pause' );
					if ( iPlay )  iPlay.style.display  = paused ? '' : 'none';
					if ( iPause ) iPause.style.display = paused ? 'none' : '';
				}
				syncMuteIcons();
			}

			function syncMuteIcons() {
				if ( ! video ) return;
				const muted = video.muted || video.volume === 0;
				setTopMuteUi( muted );
				if ( unmutePill ) {
					unmutePill.hidden = ! muted || video.paused;
				}
				if ( muteBtn ) {
					const iOn  = muteBtn.querySelector( '.icon-vol-on' );
					const iOff = muteBtn.querySelector( '.icon-vol-off' );
					if ( iOn )  iOn.style.display  = muted ? 'none' : '';
					if ( iOff ) iOff.style.display = muted ? '' : 'none';
				}
				if ( volRange ) volRange.value = muted ? 0 : video.volume;
			}

			function toggleHlsMute() {
				if ( ! video ) return;
				video.muted = ! video.muted;
				if ( ! video.muted && video.volume === 0 ) video.volume = 0.8;
				if ( ! video.muted && video.paused ) {
					video.play().catch( () => {} );
				}
				syncMuteIcons();
				bumpControls();
			}

			function bumpControls() {
				root.classList.add( 'controls-visible' );
				clearTimeout( hideTimer );
				hideTimer = setTimeout( () => {
					if ( video && ! video.paused ) {
						root.classList.remove( 'controls-visible' );
					}
				}, 3000 );
			}

			function loadHlsStream() {
				if ( ! video ) return;
				showStatus( '' );
				if ( hls ) {
					hls.destroy();
					hls = null;
				}
				if ( window.Hls && window.Hls.isSupported() ) {
					hls = new window.Hls( {
						lowLatencyMode: true,
						backBufferLength: 30,
					} );
					hls.loadSource( hlsUrl );
					hls.attachMedia( video );
					hls.on( window.Hls.Events.MANIFEST_PARSED, ( _, data ) => {
						if ( qualSel && data.levels && data.levels.length ) {
							qualSel.innerHTML = '<option value="-1">Auto</option>';
							data.levels.forEach( ( lvl, idx ) => {
								const opt = document.createElement( 'option' );
								opt.value = String( idx );
								opt.textContent = lvl.height ? `${ lvl.height }p` : `Nível ${ idx + 1 }`;
								qualSel.appendChild( opt );
							} );
						}
						if ( root.dataset.autoplay === '1' ) {
							video.play().catch( () => {} );
						}
					} );
					hls.on( window.Hls.Events.ERROR, ( _, err ) => {
						if ( err.fatal ) {
							if ( err.type === window.Hls.ErrorTypes.NETWORK_ERROR ) {
								showStatus( 'A reconectar à emissão…' );
								setTimeout( () => hls && hls.startLoad(), 2500 );
							} else if ( err.type === window.Hls.ErrorTypes.MEDIA_ERROR ) {
								hls.recoverMediaError();
							} else {
								showStatus( 'Emissão momentaneamente offline.' );
							}
						}
					} );
				} else if ( video.canPlayType( 'application/vnd.apple.mpegurl' ) ) {
					// Native HLS (iOS Safari)
					video.src = hlsUrl;
					if ( root.dataset.autoplay === '1' ) {
						video.play().catch( () => {} );
					}
				} else {
					showStatus( 'O seu browser não suporta transmissão HLS.' );
				}
			}

			function togglePlay() {
				if ( ! video ) return;
				if ( video.paused ) {
					video.play().catch( () => {} );
				} else {
					video.pause();
				}
				bumpControls();
			}

			if ( video ) {
				video.addEventListener( 'play', () => {
					if ( pausedOverlay ) pausedOverlay.hidden = true;
					notifyTvPlay();
					showStatus( '' );
					syncPlayIcons();
					bumpControls();
				} );
				video.addEventListener( 'pause', syncPlayIcons );
				video.addEventListener( 'volumechange', syncMuteIcons );
				video.addEventListener( 'click', () => {
					// On touch screens, first tap reveals controls instead of pausing the live stream.
					if ( isCoarseTouch && ! video.paused && ! root.classList.contains( 'controls-visible' ) ) {
						bumpControls();
						return;
					}
					togglePlay();
				} );
			}
			if ( centerPlay ) centerPlay.addEventListener( 'click', togglePlay );
			if ( playBtn )    playBtn.addEventListener( 'click', togglePlay );

			if ( topMuteBtn ) topMuteBtn.addEventListener( 'click', toggleHlsMute );
			if ( muteBtn )    muteBtn.addEventListener( 'click', toggleHlsMute );
			if ( unmutePill && video ) {
				unmutePill.addEventListener( 'click', ( e ) => {
					e.stopPropagation();
					video.muted = false;
					if ( video.volume === 0 ) video.volume = 0.8;
					if ( video.paused ) video.play().catch( () => {} );
					syncMuteIcons();
					bumpControls();
				} );
			}
			if ( volRange && video ) {
				volRange.addEventListener( 'input', () => {
					const v = parseFloat( volRange.value );
					video.volume = v;
					video.muted  = v === 0;
					syncMuteIcons();
				} );
			}
			if ( liveEdgeBtn && video ) {
				liveEdgeBtn.addEventListener( 'click', () => {
					if ( hls && hls.liveSyncPosition ) {
						video.currentTime = hls.liveSyncPosition;
					} else if ( video.seekable && video.seekable.length ) {
						video.currentTime = video.seekable.end( video.seekable.length - 1 );
					}
					video.play().catch( () => {} );
				} );
			}
			if ( qualSel ) {
				qualSel.addEventListener( 'change', () => {
					if ( hls ) hls.currentLevel = parseInt( qualSel.value, 10 );
				} );
			}
			if ( pipBtn && video ) {
				if ( ! document.pictureInPictureEnabled ) {
					pipBtn.style.display = 'none';
				} else {
					pipBtn.addEventListener( 'click', () => {
						if ( document.pictureInPictureElement ) {
							document.exitPictureInPicture().catch( () => {} );
						} else {
							video.requestPictureInPicture().catch( () => {} );
						}
					} );
				}
			}
			if ( fsBtn && stage ) {
				fsBtn.addEventListener( 'click', () => {
					if ( document.fullscreenElement ) {
						document.exitFullscreen().catch( () => {} );
					} else if ( stage.requestFullscreen ) {
						stage.requestFullscreen().catch( () => {} );
					} else if ( video && video.webkitEnterFullscreen ) {
						video.webkitEnterFullscreen();
					}
				} );
			}
			if ( stage ) {
				stage.addEventListener( 'mousemove', bumpControls );
				stage.addEventListener( 'touchstart', bumpControls, { passive: true } );
			}
			if ( reloadBtn ) {
				reloadBtn.addEventListener( 'click', loadHlsStream );
			}

			syncPlayIcons();
			syncMuteIcons();
			loadHlsStream();
		}

		// ── Live EPG Sync ("NO AR AGORA" + "A SEGUIR") ────────────
		if ( showEpg ) {
			const nowEl  = root.querySelector( '.tvsg-live-epg-now' );
			const nextEl = root.querySelector( '.tvsg-live-epg-next' );

			function refreshLiveEpg() {
				fetch( `${ REST }/programs/now`, { headers: { } } )
					.then( ( r ) => r.json() )
					.then( ( data ) => {
						const cur  = data && data.current ? data.current : null;
						const next = data && data.next ? data.next : null;

						if ( nowEl ) {
							if ( cur ) {
								const pct = calcProgress( cur.start, cur.end );
								nowEl.innerHTML = `
									${ cur.poster ? `<img class="tvsg-live-epg-thumb" src="${ escAttr( leve( cur.poster ) ) }" alt="${ escAttr( cur.title ) }" />` : '' }
									<div class="tvsg-live-epg-info">
										<div class="tvsg-live-epg-kicker">
											<span class="tvsg-badge tvsg-badge-live"><span class="tvsg-live-dot" aria-hidden="true"></span>NO AR AGORA</span>
											<span class="tvsg-live-epg-time">${ escHtml( cur.start ) } – ${ escHtml( cur.end ) }</span>
										</div>
										<div class="tvsg-live-epg-title">${ escHtml( cur.title ) }</div>
										<div class="tvsg-live-epg-progress" aria-hidden="true"><span class="tvsg-live-progress-bar" style="width:${ pct.toFixed( 1 ) }%"></span></div>
									</div>
								`;
							} else {
								nowEl.innerHTML = `<div class="tvsg-live-epg-info"><div class="tvsg-live-epg-title">Emissão TV Sucesso</div></div>`;
							}
						}

						if ( nextEl ) {
							if ( next ) {
								nextEl.innerHTML = `
									<span class="tvsg-live-epg-next-label">A SEGUIR · ${ escHtml( next.start ) }</span>
									<span class="tvsg-live-epg-next-title">${ escHtml( next.title ) }</span>
								`;
								nextEl.style.display = '';
							} else {
								nextEl.style.display = 'none';
							}
						}
					} )
					.catch( () => {} );
			}

			refreshLiveEpg();
			setInterval( refreshLiveEpg, 60000 );
		}
	}

	// ─────────────────────────────────────────────────────────────
	// Now & Next Widget
	// ─────────────────────────────────────────────────────────────
	function initWidget( el ) {
		const url = el.dataset.restUrl;
		if ( ! url ) return;

		function refresh() {
			fetch( url, { headers: { } } )
				.then( r => r.json() )
				.then( data => renderWidget( el, data ) )
				.catch( () => {} );
		}

		refresh();
		setInterval( refresh, 60000 );
	}

	function renderWidget( el, data ) {
		const { current, next } = data;
		el.innerHTML = '';

		if ( current ) {
			el.appendChild( buildWidgetCard( current, true ) );
		}
		if ( next ) {
			el.appendChild( buildWidgetCard( next, false ) );
		}
		if ( ! current && ! next ) {
			el.innerHTML = `<p style="color:#6b7280;font-size:13px">No program info.</p>`;
		}
	}

	function buildWidgetCard( prog, isLive ) {
		const card = document.createElement( 'div' );
		card.className = `tvsg-widget-program-card${ isLive ? ' is-live' : '' }`;
		card.innerHTML = `
			<div class="tvsg-widget-prog-label${ isLive ? ' live' : '' }">${ isLive ? escHtml( I18N.live || 'NO AR' ) : escHtml( I18N.next || 'A SEGUIR' ) }</div>
			<div class="tvsg-widget-prog-title">${ escHtml( prog.title ) }</div>
			<div class="tvsg-widget-prog-time">${ escHtml( prog.start ) }–${ escHtml( prog.end ) }</div>
		`;
		return card;
	}

	// ─────────────────────────────────────────────────────────────
	// Theme
	// ─────────────────────────────────────────────────────────────
	function applyTheme( root, theme ) {
		root.classList.remove( 'tvsg-theme-dark', 'tvsg-theme-light' );
		root.classList.add( `tvsg-theme-${ theme }` );
	}

	function toggleTheme( root ) {
		state.theme = state.theme === 'dark' ? 'light' : 'dark';
		localStorage.setItem( 'tvsg_theme', state.theme );
		applyTheme( root, state.theme );
	}

	// ─────────────────────────────────────────────────────────────
	// Calendar helpers
	// ─────────────────────────────────────────────────────────────
	function buildCalendarUrl( prog ) {
		const fmt  = ( d, t ) => d.replace( /-/g, '' ) + 'T' + t.replace( ':', '' ) + '00Z';
		const start = fmt( prog.date, prog.start );
		const end   = fmt( prog.date, prog.end );
		return `https://www.google.com/calendar/render?action=TEMPLATE&text=${ encodeURIComponent( prog.title ) }&dates=${ start }/${ end }&details=${ encodeURIComponent( prog.description || '' ) }`;
	}

	function buildIcsUrl( prog ) {
		const fmt  = ( d, t ) => d.replace( /-/g, '' ) + 'T' + t.replace( ':', '' ) + '00Z';
		const start = fmt( prog.date, prog.start );
		const end   = fmt( prog.date, prog.end );
		const ics  = [
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			'BEGIN:VEVENT',
			`DTSTART:${ start }`,
			`DTEND:${ end }`,
			`SUMMARY:${ prog.title }`,
			`DESCRIPTION:${ ( prog.description || '' ).replace( /<[^>]+>/g, '' ).substring( 0, 200 ) }`,
			'END:VEVENT',
			'END:VCALENDAR',
		].join( '\r\n' );
		return 'data:text/calendar;charset=utf-8,' + encodeURIComponent( ics );
	}

	// ─────────────────────────────────────────────────────────────
	// UI Helpers
	// ─────────────────────────────────────────────────────────────
	function showLoading( root ) {
		const ov = root.querySelector( '.tvsg-loading-overlay' );
		if ( ov ) ov.style.display = 'flex';
	}

	function hideLoading( root ) {
		const ov = root.querySelector( '.tvsg-loading-overlay' );
		if ( ov ) ov.style.display = 'none';
	}

	function showEmpty( root ) {
		const row  = root.querySelector( '.tvsg-programs-rows-container' );
		const list = root.querySelector( '.tvsg-mobile-list' );
		const emptyHtml = `<div class="tvsg-empty-state"><p>${ escHtml( I18N.noPrograms || 'Não há programas agendados para este dia.' ) }</p></div>`;
		if ( row ) row.innerHTML = emptyHtml;
		if ( list ) list.innerHTML = emptyHtml;
	}

	// ─────────────────────────────────────────────────────────────
	// Time Math
	// ─────────────────────────────────────────────────────────────
	function timeToMin( time ) {
		if ( ! time ) return 0;
		const parts = time.split( ':' );
		return parseInt( parts[0], 10 ) * 60 + parseInt( parts[1], 10 );
	}

	function minToTime( min ) {
		const h = Math.floor( min / 60 ) % 24;
		const m = min % 60;
		return `${ String( h ).padStart( 2, '0' ) }:${ String( m ).padStart( 2, '0' ) }`;
	}

	function nowMinutes() {
		const now = new Date();
		return now.getHours() * 60 + now.getMinutes();
	}

	function calcProgress( start, end ) {
		const s   = timeToMin( start );
		let   e   = timeToMin( end );
		if ( e <= s ) e += 1440;
		const now = nowMinutes();
		const pct = ( ( now - s ) / ( e - s ) ) * 100;
		return Math.min( 100, Math.max( 0, pct ) );
	}

	function todayDate() {
		const d = new Date();
		return `${ d.getFullYear() }-${ String( d.getMonth() + 1 ).padStart( 2, '0' ) }-${ String( d.getDate() ).padStart( 2, '0' ) }`;
	}

	function isToday( date ) {
		return date === todayDate();
	}

	// ─────────────────────────────────────────────────────────────
	// Security helpers
	// ─────────────────────────────────────────────────────────────
	function escHtml( str ) {
		return String( str )
			.replace( /&/g, '&amp;' )
			.replace( /</g, '&lt;' )
			.replace( />/g, '&gt;' )
			.replace( /"/g, '&quot;' )
			.replace( /'/g, '&#39;' );
	}

	function escAttr( str ) {
		return escHtml( str );
	}

	function sanitizeDescription( html ) {
		// Allow basic formatting tags only.
		const allowed = /<\/?(p|br|strong|em|b|i|ul|ol|li|a)[^>]*>/gi;
		const tmp = document.createElement( 'div' );
		tmp.innerHTML = html;
		// Remove script/style/etc.
		tmp.querySelectorAll( 'script, style, iframe, object, embed' ).forEach( el => el.remove() );
		return tmp.innerHTML;
	}

	// ─────────────────────────────────────────────────────────────
	// Inline SVG Icons
	// ─────────────────────────────────────────────────────────────
	function clockIcon() {
		return '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>';
	}
	function tagIcon() {
		return '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/></svg>';
	}
	function calIcon() {
		return '<svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>';
	}

} )();
