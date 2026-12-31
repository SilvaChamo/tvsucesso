/* global tvsgInfoWidgetsConfig */
(function () {
	'use strict';

	const cfg = window.tvsgInfoWidgetsConfig || {};
	const TZ  = cfg.timezone || 'Africa/Maputo';

	const SEG_POLYS = [
		'4,2 32,2 27,8 9,8',
		'34,4 34,30 28,26 28,9',
		'34,34 34,60 28,55 28,38',
		'4,62 32,62 27,56 9,56',
		'2,34 8,38 8,55 2,60',
		'2,4 8,9 8,26 2,30',
		'4,32 9,28 27,28 32,32 27,36 9,36',
	];

	const DIGIT_MAP = {
		'0': [ 1, 1, 1, 1, 1, 1, 0 ],
		'1': [ 0, 1, 1, 0, 0, 0, 0 ],
		'2': [ 1, 1, 0, 1, 1, 0, 1 ],
		'3': [ 1, 1, 1, 1, 0, 0, 1 ],
		'4': [ 0, 1, 1, 0, 0, 1, 1 ],
		'5': [ 1, 0, 1, 1, 0, 1, 1 ],
		'6': [ 1, 0, 1, 1, 1, 1, 1 ],
		'7': [ 1, 1, 1, 0, 0, 0, 0 ],
		'8': [ 1, 1, 1, 1, 1, 1, 1 ],
		'9': [ 1, 1, 1, 1, 0, 1, 1 ],
	};

	const WEATHER_SVGS = {
		sun:    '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#f3b443" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.5" fill="rgba(243,180,67,0.25)"/><line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.07" y2="4.93"/></svg>',
		moon:   '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="rgba(243,180,67,0.2)" stroke="#f3b443" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
		partly: '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="9" r="3.5" stroke="#f3b443" fill="rgba(243,180,67,0.22)"/><line x1="9.5" y1="2.5" x2="9.5" y2="4" stroke="#f3b443"/><line x1="3.5" y1="9" x2="5" y2="9" stroke="#f3b443"/><line x1="5.2" y1="4.7" x2="6.3" y2="5.8" stroke="#f3b443"/><path d="M8.5 19h9a4 4 0 0 0 .5-7.97A5 5 0 0 0 8.2 12a3.5 3.5 0 0 0 .3 7Z" stroke="#e2e8f0" fill="rgba(226,232,240,0.16)"/></svg>',
		cloud:  '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="rgba(203,213,225,0.16)" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
		fog:    '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/><path d="M3 16h18"/><path d="M6 20h12"/><path d="M7 8a5 5 0 0 1 9.5-1.5"/></svg>',
		rain:   '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 14.5A4 4 0 0 0 17.5 7 5.5 5.5 0 0 0 7 8.5 3.5 3.5 0 0 0 7.5 15h10.5Z" stroke="#cbd5e1" fill="rgba(203,213,225,0.14)"/><line x1="8" y1="18" x2="7" y2="21" stroke="#38bdf8"/><line x1="12.5" y1="18" x2="11.5" y2="21" stroke="#38bdf8"/><line x1="17" y1="18" x2="16" y2="21" stroke="#38bdf8"/></svg>',
		storm:  '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 14A4 4 0 0 0 17.5 6.5 5.5 5.5 0 0 0 7 8 3.5 3.5 0 0 0 7.5 14.5H18Z" stroke="#cbd5e1" fill="rgba(203,213,225,0.14)"/><polyline points="13 14.5 10 19 13.5 19 11.5 22.5" stroke="#f3b443"/></svg>',
	};

	const WORLD_ZONES = [
		{ city: 'Maputo',      region: 'Moçambique (UTC+2)', tz: 'Africa/Maputo' },
		{ city: 'Joanesburgo', region: 'África do Sul',      tz: 'Africa/Johannesburg' },
		{ city: 'Lisboa',      region: 'Portugal',           tz: 'Europe/Lisbon' },
		{ city: 'Londres',     region: 'Reino Unido',        tz: 'Europe/London' },
		{ city: 'Brasília',    region: 'Brasil',             tz: 'America/Sao_Paulo' },
		{ city: 'Nova Iorque', region: 'Estados Unidos',     tz: 'America/New_York' },
	];

	const WEEKDAYS_PT = [ 'DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO' ];
	const MONTHS_PT   = [ 'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ' ];

	function escHtml( str ) {
		return String( str ?? '' )
			.replace( /&/g, '&amp;' )
			.replace( /</g, '&lt;' )
			.replace( />/g, '&gt;' )
			.replace( /"/g, '&quot;' );
	}

	function createDigitSvg() {
		const ns  = 'http://www.w3.org/2000/svg';
		const svg = document.createElementNS( ns, 'svg' );
		svg.setAttribute( 'viewBox', '0 0 36 64' );
		svg.setAttribute( 'class', 'tvsg-led-svg' );
		svg.setAttribute( 'aria-hidden', 'true' );
		const segs = SEG_POLYS.map( ( pts ) => {
			const poly = document.createElementNS( ns, 'polygon' );
			poly.setAttribute( 'points', pts );
			poly.setAttribute( 'class', 'tvsg-led-seg' );
			svg.appendChild( poly );
			return poly;
		} );
		return { svg, segs };
	}

	function setDigit( digitObj, ch ) {
		const mask = DIGIT_MAP[ ch ] || [ 0, 0, 0, 0, 0, 0, 0 ];
		for ( let i = 0; i < 7; i++ ) {
			digitObj.segs[ i ].classList.toggle( 'is-on', mask[ i ] === 1 );
		}
	}

	function hydrateWeatherIcons( scope ) {
		scope.querySelectorAll( '[data-iw-icon]' ).forEach( ( el ) => {
			const key = el.getAttribute( 'data-iw-icon' ) || 'partly';
			el.innerHTML = WEATHER_SVGS[ key ] || WEATHER_SVGS.partly;
		} );
	}

	function getTimeParts( tzName ) {
		const now = new Date();
		try {
			const parts = new Intl.DateTimeFormat( 'en-GB', {
				timeZone: tzName,
				year: 'numeric',
				month: 'numeric',
				day: '2-digit',
				weekday: 'short',
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
				hour12: false,
			} ).formatToParts( now );
			const map = {};
			parts.forEach( ( p ) => { map[ p.type ] = p.value; } );
			const wdMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
			let h24 = parseInt( map.hour || '0', 10 );
			if ( h24 === 24 ) h24 = 0;
			return {
				h24,
				min: String( map.minute || '00' ).padStart( 2, '0' ),
				sec: String( map.second || '00' ).padStart( 2, '0' ),
				weekday: WEEKDAYS_PT[ wdMap[ map.weekday ] ?? now.getDay() ],
				month: MONTHS_PT[ Math.max( 0, parseInt( map.month || '1', 10 ) - 1 ) ],
				day: String( map.day || '01' ).padStart( 2, '0' ),
			};
		} catch ( e ) {
			return {
				h24: now.getHours(),
				min: String( now.getMinutes() ).padStart( 2, '0' ),
				sec: String( now.getSeconds() ).padStart( 2, '0' ),
				weekday: WEEKDAYS_PT[ now.getDay() ],
				month: MONTHS_PT[ now.getMonth() ],
				day: String( now.getDate() ).padStart( 2, '0' ),
			};
		}
	}

	// Shared live state across shortcuts, pre-header carousel & detail <dialog>.
	const clocks      = [];
	const widgetRoots = [];
	const tickerRoots = [];
	const inflight    = new Map();
	let activeCity    = 'maputo';
	let lastWeather   = null;
	let lastFx        = null;
	let use12h        = false;

	try {
		use12h = localStorage.getItem( 'tvsg_clock_fmt_v2' ) === '12';
		const sc = localStorage.getItem( 'tvsg_weather_city' );
		if ( sc ) activeCity = sc;
	} catch ( e ) {}

	const dialogEl = document.getElementById( 'tvsg-iw-dialog' );

	function setupLedClockEl( clockEl ) {
		if ( ! clockEl || clockEl.dataset.ledBuilt === '1' ) return;
		const hPair = clockEl.querySelector( '[data-led-h]' );
		const mPair = clockEl.querySelector( '[data-led-m]' );
		const sPair = clockEl.querySelector( '[data-led-s]' );
		if ( ! hPair || ! mPair || ! sPair ) return;
		clockEl.dataset.ledBuilt = '1';

		const h1 = createDigitSvg(); const h2 = createDigitSvg();
		const m1 = createDigitSvg(); const m2 = createDigitSvg();
		const s1 = createDigitSvg(); const s2 = createDigitSvg();

		hPair.innerHTML = ''; hPair.appendChild( h1.svg ); hPair.appendChild( h2.svg );
		mPair.innerHTML = ''; mPair.appendChild( m1.svg ); mPair.appendChild( m2.svg );
		sPair.innerHTML = ''; sPair.appendChild( s1.svg ); sPair.appendChild( s2.svg );

		clocks.push( {
			h1, h2, m1, m2, s1, s2,
			amEl: clockEl.querySelector( '[data-led-am]' ),
			pmEl: clockEl.querySelector( '[data-led-pm]' ),
			wdEl: clockEl.querySelector( '[data-led-weekday]' ),
			moEl: clockEl.querySelector( '[data-led-month]' ),
			daEl: clockEl.querySelector( '[data-led-day]' ),
		} );
	}

	function tickAllClocks() {
		const p    = getTimeParts( TZ );
		const isPm = p.h24 >= 12;
		const hNum = use12h ? ( p.h24 % 12 || 12 ) : p.h24;
		const hStr = String( hNum ).padStart( 2, '0' );

		clocks.forEach( ( c ) => {
			setDigit( c.h1, hStr[ 0 ] );
			setDigit( c.h2, hStr[ 1 ] );
			setDigit( c.m1, p.min[ 0 ] );
			setDigit( c.m2, p.min[ 1 ] );
			setDigit( c.s1, p.sec[ 0 ] );
			setDigit( c.s2, p.sec[ 1 ] );

			if ( c.amEl && c.pmEl ) {
				if ( use12h ) {
					c.amEl.textContent = 'AM';
					c.pmEl.textContent = 'PM';
					c.amEl.classList.toggle( 'is-on', ! isPm );
					c.pmEl.classList.toggle( 'is-on', isPm );
				} else {
					c.amEl.textContent = '24H';
					c.pmEl.textContent = 'MZ';
					c.amEl.classList.add( 'is-on' );
					c.pmEl.classList.remove( 'is-on' );
				}
			}
			if ( c.wdEl ) c.wdEl.textContent = p.weekday;
			if ( c.moEl ) c.moEl.textContent = p.month;
			if ( c.daEl ) c.daEl.textContent = p.day;
		} );

		// Update pre-header ticker time pill.
		const suffix = use12h ? ( isPm ? ' PM' : ' AM' ) : '';
		tickerRoots.forEach( ( t ) => {
			const tEl = t.querySelector( '[data-tb-time]' );
			const dEl = t.querySelector( '[data-tb-date]' );
			if ( tEl ) tEl.textContent = `${ hStr }:${ p.min }:${ p.sec }${ suffix }`;
			if ( dEl ) dEl.textContent = `${ p.weekday } · ${ p.day } ${ p.month }`;
		} );

		// Update world clocks & full date only while the detail <dialog> is open.
		if ( dialogEl && dialogEl.open ) {
			const fullEl = dialogEl.querySelector( '[data-dlg-fulldate]' );
			if ( fullEl ) {
				try {
					fullEl.textContent = new Intl.DateTimeFormat( 'pt-PT', {
						timeZone: TZ,
						weekday: 'long',
						day: 'numeric',
						month: 'long',
						year: 'numeric',
					} ).format( new Date() ) + ' · Maputo (UTC +02:00)';
				} catch ( e ) {}
			}
			dialogEl.querySelectorAll( '[data-world-tz]' ).forEach( ( el ) => {
				const zp  = getTimeParts( el.getAttribute( 'data-world-tz' ) );
				const zh  = use12h ? ( zp.h24 % 12 || 12 ) : zp.h24;
				const zsf = use12h ? ( zp.h24 >= 12 ? ' PM' : ' AM' ) : '';
				el.textContent = `${ String( zh ).padStart( 2, '0' ) }:${ zp.min }:${ zp.sec }${ zsf }`;
			} );
		}
	}

	function renderWeatherCard( root, w ) {
		const body = root.querySelector( '[data-iw-weather-body]' );
		if ( ! body ) return;
		if ( ! w || ! w.ok ) {
			body.innerHTML = '<div class="tvsg-iw-loading">Previsão temporariamente indisponível.</div>';
			return;
		}
		const days3 = Array.isArray( w.forecast ) ? w.forecast.slice( 0, 3 ) : [];
		const forecastHtml = days3.length
			? `<div class="tvsg-iw-forecast-row">${ days3.map( ( d ) => `
				<div class="tvsg-iw-fday">
					<span class="tvsg-iw-fday-lbl">${ escHtml( d.label ) }</span>
					<span class="tvsg-iw-fday-ico" data-iw-icon="${ escHtml( d.icon ) }"></span>
					<span class="tvsg-iw-fday-t">${ escHtml( d.min ) }°/${ escHtml( d.max ) }°</span>
				</div>
			` ).join( '' ) }</div>`
			: '';

		body.innerHTML = `
			<div class="tvsg-iw-temp-row">
				<div class="tvsg-iw-wicon" data-iw-icon="${ escHtml( w.icon ) }"></div>
				<div class="tvsg-iw-temp-val">${ escHtml( w.temp ) }°<span>C</span></div>
				<div class="tvsg-iw-wmeta">
					<strong class="tvsg-iw-wcond">${ escHtml( w.condition ) }</strong>
					<span class="tvsg-iw-wsub">${ escHtml( w.today_min ?? '--' ) }°/${ escHtml( w.today_max ?? '--' ) }° · ${ escHtml( w.humidity ) }% hum.</span>
				</div>
			</div>
			${ forecastHtml }
		`;
		hydrateWeatherIcons( body );
	}

	function renderFxCard( root, fx ) {
		const body   = root.querySelector( '[data-iw-fx-body]' );
		const dateEl = root.querySelector( '[data-iw-fx-date]' );
		if ( ! body ) return;

		if ( dateEl && fx && fx.updated_at ) {
			dateEl.textContent = fx.updated_at;
		}
		if ( ! fx || ! fx.ok || ! Array.isArray( fx.pairs ) || ! fx.pairs.length ) {
			body.innerHTML = '<div class="tvsg-iw-loading">Taxas temporariamente indisponíveis.</div>';
			return;
		}
		const primary = fx.pairs.filter( ( p ) => p.primary );
		const list    = primary.length ? primary : fx.pairs.slice( 0, 4 );

		body.innerHTML = list.map( ( p ) => `
			<div class="tvsg-iw-fx-item">
				<span class="tvsg-iw-fx-badge">${ escHtml( p.code ) }</span>
				<strong class="tvsg-iw-fx-val">${ escHtml( p.formatted ) }</strong>
			</div>
		` ).join( '' );
	}

	function renderTickerData( ticker, w, fx ) {
		if ( w && w.ok ) {
			const wBtn = ticker.querySelector( '[data-tb-weather]' );
			const wTxt = ticker.querySelector( '[data-tb-weather-text]' );
			const wIco = ticker.querySelector( '[data-tb-weather] [data-iw-icon]' );
			if ( wTxt ) wTxt.textContent = `${ w.city_name } ${ w.temp }°C · ${ w.condition } (${ w.today_min ?? '--' }°/${ w.today_max ?? '--' }°)`;
			if ( wIco ) {
				wIco.setAttribute( 'data-iw-icon', w.icon || 'partly' );
				hydrateWeatherIcons( wBtn );
			}
		}
		if ( fx && fx.ok && Array.isArray( fx.pairs ) ) {
			const listEl = ticker.querySelector( '[data-tb-fx-list]' );
			if ( listEl ) {
				listEl.innerHTML = fx.pairs.map( ( p ) => `
					<button type="button" class="tvsg-tb-item is-fx" data-iw-open="fx">
						<span class="tvsg-tb-code">${ escHtml( p.code ) }</span>
						<strong class="tvsg-tb-val">${ escHtml( p.formatted ) }</strong>
					</button>
				` ).join( '' );
			}
		}
	}

	function renderDialogWeather( w ) {
		if ( ! dialogEl ) return;
		const body = dialogEl.querySelector( '[data-dlg-weather-body]' );
		if ( ! body ) return;
		if ( ! w || ! w.ok ) {
			body.innerHTML = '<div class="tvsg-iw-loading">Previsão temporariamente indisponível.</div>';
			return;
		}
		const rows7 = Array.isArray( w.forecast ) ? w.forecast.map( ( d ) => `
			<div class="tvsg-iw-dlg-7d-row">
				<div class="tvsg-iw-dlg-7d-day">${ escHtml( d.label ) }<small>${ escHtml( d.date || '' ) }</small></div>
				<div class="tvsg-iw-fday-ico" data-iw-icon="${ escHtml( d.icon ) }"></div>
				<div class="tvsg-iw-dlg-7d-cond">${ escHtml( d.condition || '' ) }</div>
				<div class="tvsg-iw-dlg-7d-rain">${ escHtml( d.rain_prob ?? 0 ) }%</div>
				<div class="tvsg-iw-dlg-7d-temps">${ escHtml( d.min ) }° / ${ escHtml( d.max ) }°</div>
			</div>
		` ).join( '' ) : '';

		body.innerHTML = `
			<div class="tvsg-iw-dlg-w-hero">
				<div class="tvsg-iw-temp-row">
					<div class="tvsg-iw-wicon" style="width:48px;height:48px;" data-iw-icon="${ escHtml( w.icon ) }"></div>
					<div class="tvsg-iw-temp-val" style="font-size:36px;">${ escHtml( w.temp ) }°<span>C</span></div>
					<div class="tvsg-iw-wmeta">
						<strong class="tvsg-iw-wcond" style="font-size:15px;">${ escHtml( w.city_name ) } · ${ escHtml( w.condition ) }</strong>
						<span class="tvsg-iw-wsub">Sensação térmica: ${ escHtml( w.feels_like ?? w.temp ) }°C</span>
					</div>
				</div>
				<div class="tvsg-iw-dlg-w-stats">
					<div>Mín / Máx: <strong>${ escHtml( w.today_min ?? '--' ) }° / ${ escHtml( w.today_max ?? '--' ) }°</strong></div>
					<div>Humidade: <strong>${ escHtml( w.humidity ) }%</strong></div>
					<div>Vento: <strong>${ escHtml( w.wind ) } km/h</strong></div>
					<div>Chuva hoje: <strong>${ escHtml( w.rain_prob ?? 0 ) }%</strong></div>
				</div>
			</div>
			<h2 class="tvsg-iw-dlg-subhead">Previsão dos Próximos 7 Dias</h2>
			<div class="tvsg-iw-dlg-7d">${ rows7 }</div>
		`;
		hydrateWeatherIcons( body );
	}

	function updateConverter() {
		if ( ! dialogEl || ! lastFx || ! Array.isArray( lastFx.pairs ) ) return;
		const amtInp = dialogEl.querySelector( '[data-conv-amount]' );
		const curSel = dialogEl.querySelector( '[data-conv-currency]' );
		const outEl  = dialogEl.querySelector( '[data-conv-result]' );
		const invEl  = dialogEl.querySelector( '[data-conv-inverse]' );
		if ( ! amtInp || ! curSel || ! outEl ) return;

		const amount = Math.max( 0, parseFloat( amtInp.value ) || 0 );
		const code   = curSel.value || 'USD';
		const pair   = lastFx.pairs.find( ( p ) => p.code === code );
		if ( ! pair || ! pair.rate ) {
			outEl.textContent = '-- MT';
			return;
		}
		const mzn = amount * pair.rate;
		outEl.textContent = mzn.toLocaleString( 'pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 } ) + ' MT';
		if ( invEl ) {
			const inv = 1000 / pair.rate;
			invEl.textContent = `Referência: 1 ${ code } = ${ pair.formatted }  ·  1.000 MT ≈ ${ inv.toLocaleString( 'pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 } ) } ${ code }`;
		}
	}

	function renderDialogFx( fx ) {
		if ( ! dialogEl ) return;
		const body   = dialogEl.querySelector( '[data-dlg-fx-body]' );
		const dateEl = dialogEl.querySelector( '[data-dlg-fx-date]' );
		if ( dateEl && fx && fx.updated_at ) dateEl.textContent = `Atualizado: ${ fx.updated_at }`;
		if ( ! body ) return;
		if ( ! fx || ! fx.ok || ! Array.isArray( fx.pairs ) ) {
			body.innerHTML = '<div class="tvsg-iw-loading">Taxas temporariamente indisponíveis.</div>';
			return;
		}
		body.innerHTML = fx.pairs.map( ( p ) => `
			<div class="tvsg-iw-dlg-fx-row">
				<div class="tvsg-iw-dlg-fx-left">
					<span class="tvsg-iw-dlg-fx-pill">${ escHtml( p.code ) }</span>
					<span class="tvsg-iw-dlg-fx-label">1 ${ escHtml( p.name ) }</span>
				</div>
				<strong class="tvsg-iw-dlg-fx-price">${ escHtml( p.formatted ) }</strong>
			</div>
		` ).join( '' );
		updateConverter();
	}

	function fetchCityData( cityKey ) {
		if ( ! cfg.endpoint ) return Promise.resolve( null );
		if ( inflight.has( cityKey ) ) return inflight.get( cityKey );

		const sep = cfg.endpoint.includes( '?' ) ? '&' : '?';
		const req = fetch( `${ cfg.endpoint }${ sep }city=${ encodeURIComponent( cityKey ) }`, { credentials: 'same-origin' } )
			.then( ( r ) => r.ok ? r.json() : null )
			.catch( () => null )
			.finally( () => { inflight.delete( cityKey ); } );

		inflight.set( cityKey, req );
		return req;
	}

	function syncCityAndRender( cityKey ) {
		activeCity = cityKey || 'maputo';
		try { localStorage.setItem( 'tvsg_weather_city', activeCity ); } catch ( e ) {}

		document.querySelectorAll( '[data-iw-city]' ).forEach( ( sel ) => {
			if ( sel.value !== activeCity && sel.querySelector( `option[value="${ activeCity }"]` ) ) {
				sel.value = activeCity;
			}
		} );

		fetchCityData( activeCity ).then( ( data ) => {
			if ( ! data ) return;
			lastWeather = data.weather;
			lastFx      = data.fx;
			widgetRoots.forEach( ( r ) => {
				renderWeatherCard( r, lastWeather );
				renderFxCard( r, lastFx );
			} );
			tickerRoots.forEach( ( t ) => renderTickerData( t, lastWeather, lastFx ) );
			renderDialogWeather( lastWeather );
			renderDialogFx( lastFx );
		} );
	}

	// Native <dialog> Detail Modal management (with Safari closedby="any" fallback).
	function setupDialog() {
		if ( ! dialogEl || dialogEl.dataset.dlgReady === '1' ) return;
		dialogEl.dataset.dlgReady = '1';

		setupLedClockEl( dialogEl.querySelector( '[data-iw-clock]' ) );

		const worldWrap = dialogEl.querySelector( '[data-dlg-world-clocks]' );
		if ( worldWrap ) {
			worldWrap.innerHTML = WORLD_ZONES.map( ( z ) => `
				<div class="tvsg-iw-world-card">
					<div class="tvsg-iw-world-city">
						<strong>${ escHtml( z.city ) }</strong>
						<span>${ escHtml( z.region ) }</span>
					</div>
					<span class="tvsg-iw-world-time" data-world-tz="${ escHtml( z.tz ) }">--:--:--</span>
				</div>
			` ).join( '' );
		}

		const tabs   = dialogEl.querySelectorAll( '[data-dlg-tab]' );
		const panels = dialogEl.querySelectorAll( '[data-dlg-panel]' );
		const titleEl = dialogEl.querySelector( '[data-dlg-title]' );
		const TITLES = {
			clock:   'Relógio Oficial & Hora Mundial',
			weather: 'Previsão do Tempo — Moçambique',
			fx:      'Câmbio & Conversor do Metical (MZN)',
		};

		function selectTab( name ) {
			const target = TITLES[ name ] ? name : 'clock';
			if ( titleEl ) titleEl.textContent = TITLES[ target ];
			tabs.forEach( ( t ) => {
				const on = t.getAttribute( 'data-dlg-tab' ) === target;
				t.classList.toggle( 'is-active', on );
				t.setAttribute( 'aria-selected', on ? 'true' : 'false' );
			} );
			panels.forEach( ( p ) => {
				p.hidden = p.getAttribute( 'data-dlg-panel' ) !== target;
			} );
			tickAllClocks();
			if ( ! lastWeather || ! lastFx ) {
				syncCityAndRender( activeCity );
			} else {
				renderDialogWeather( lastWeather );
				renderDialogFx( lastFx );
			}
		}

		dialogEl._openTab = ( name ) => {
			selectTab( name );
			if ( ! dialogEl.open && typeof dialogEl.showModal === 'function' ) {
				dialogEl.showModal();
			}
		};

		tabs.forEach( ( t ) => {
			t.addEventListener( 'click', () => selectTab( t.getAttribute( 'data-dlg-tab' ) ) );
		} );

		const fmtBtn = dialogEl.querySelector( '[data-dlg-toggle-fmt]' );
		if ( fmtBtn ) {
			fmtBtn.addEventListener( 'click', () => {
				use12h = ! use12h;
				try { localStorage.setItem( 'tvsg_clock_fmt_v2', use12h ? '12' : '24' ); } catch ( e ) {}
				tickAllClocks();
			} );
		}

		const dlgCity = dialogEl.querySelector( '[data-iw-city]' );
		if ( dlgCity ) {
			dlgCity.addEventListener( 'change', () => syncCityAndRender( dlgCity.value ) );
		}

		const convAmt = dialogEl.querySelector( '[data-conv-amount]' );
		const convCur = dialogEl.querySelector( '[data-conv-currency]' );
		if ( convAmt ) convAmt.addEventListener( 'input', updateConverter );
		if ( convCur ) convCur.addEventListener( 'change', updateConverter );

		// Reset returnValue on close per Modern Web Guidance.
		dialogEl.addEventListener( 'close', () => { dialogEl.returnValue = ''; } );

		// Light-dismiss fallback for browsers without native closedby="any" (e.g. Safari).
		if ( ! ( 'closedBy' in HTMLDialogElement.prototype ) ) {
			const isOutside = ( e ) => {
				const r = dialogEl.getBoundingClientRect();
				return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
			};
			let pressedOutside = false;
			dialogEl.addEventListener( 'pointerdown', ( e ) => { pressedOutside = isOutside( e ); } );
			dialogEl.addEventListener( 'pointerup', ( e ) => {
				if ( pressedOutside && isOutside( e ) ) dialogEl.close();
			} );
		}
	}

	function setupTickerCarousel( ticker ) {
		if ( ticker.dataset.tbReady === '1' ) return;
		ticker.dataset.tbReady = '1';
		tickerRoots.push( ticker );
		hydrateWeatherIcons( ticker );

		const track = ticker.querySelector( '[data-tb-track]' );
		const prev  = ticker.querySelector( '[data-tb-prev]' );
		const next  = ticker.querySelector( '[data-tb-next]' );
		if ( ! track ) return;

		let paused = false;
		const step = 210;

		if ( prev ) prev.addEventListener( 'click', () => track.scrollBy( { left: -step, behavior: 'smooth' } ) );
		if ( next ) next.addEventListener( 'click', () => {
			if ( track.scrollLeft + track.clientWidth >= track.scrollWidth - 8 ) {
				track.scrollTo( { left: 0, behavior: 'smooth' } );
			} else {
				track.scrollBy( { left: step, behavior: 'smooth' } );
			}
		} );

		ticker.addEventListener( 'mouseenter', () => { paused = true; } );
		ticker.addEventListener( 'mouseleave', () => { paused = false; } );
		ticker.addEventListener( 'focusin', () => { paused = true; } );
		ticker.addEventListener( 'focusout', () => { paused = false; } );
		ticker.addEventListener( 'touchstart', () => { paused = true; }, { passive: true } );

		const prefersReduced = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
		if ( ! prefersReduced ) {
			setInterval( () => {
				if ( paused || ( dialogEl && dialogEl.open ) ) return;
				if ( track.scrollWidth <= track.clientWidth + 6 ) return;
				if ( track.scrollLeft + track.clientWidth >= track.scrollWidth - 8 ) {
					track.scrollTo( { left: 0, behavior: 'smooth' } );
				} else {
					track.scrollBy( { left: 160, behavior: 'smooth' } );
				}
			}, 4200 );
		}
	}

	function setupWidget( root ) {
		if ( root.dataset.tvsgIwReady === '1' ) return;
		root.dataset.tvsgIwReady = '1';
		widgetRoots.push( root );

		setupLedClockEl( root.querySelector( '[data-iw-clock]' ) );
		hydrateWeatherIcons( root );

		const citySel = root.querySelector( '[data-iw-city]' );
		if ( citySel ) {
			if ( citySel.querySelector( `option[value="${ activeCity }"]` ) ) {
				citySel.value = activeCity;
			}
			// Prevent changing the city dropdown from triggering the card's modal click handler.
			citySel.addEventListener( 'click', ( e ) => e.stopPropagation() );
			citySel.addEventListener( 'keydown', ( e ) => e.stopPropagation() );
			citySel.addEventListener( 'change', ( e ) => {
				e.stopPropagation();
				syncCityAndRender( citySel.value );
			} );
		}
	}

	function boot() {
		setupDialog();
		document.querySelectorAll( '[data-tvsg-info-ticker]' ).forEach( setupTickerCarousel );
		document.querySelectorAll( '[data-tvsg-info-widgets]' ).forEach( setupWidget );

		// Delegated click & keyboard activation for all shortcut cards and pre-header carousel pills.
		document.addEventListener( 'click', ( e ) => {
			if ( e.target.closest( 'select' ) ) return;
			const trigger = e.target.closest( '[data-iw-open]' );
			if ( ! trigger || ! dialogEl || ! dialogEl._openTab ) return;
			dialogEl._openTab( trigger.getAttribute( 'data-iw-open' ) );
		} );
		document.addEventListener( 'keydown', ( e ) => {
			if ( e.key !== 'Enter' && e.key !== ' ' ) return;
			if ( e.target.closest( 'select, input, textarea, button' ) ) return;
			const trigger = e.target.closest( '[data-iw-open]' );
			if ( ! trigger || ! dialogEl || ! dialogEl._openTab ) return;
			e.preventDefault();
			dialogEl._openTab( trigger.getAttribute( 'data-iw-open' ) );
		} );

		if ( clocks.length || tickerRoots.length ) {
			tickAllClocks();
			setInterval( tickAllClocks, 1000 );
		}

		// Hydrate fresh weather & MZN exchange rates once for all widgets + pre-header carousel.
		if ( widgetRoots.length || tickerRoots.length ) {
			syncCityAndRender( activeCity );
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
})();
