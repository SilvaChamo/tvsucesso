/**
 * TV Sucesso — Optimized Newsletter Popup (<dialog>) & Inline Form Controller
 *
 * Guarantees the popup ONLY appears for visitors who have not subscribed yet:
 *  - Synced first-party 1-year cookie (`tvsg_nl_sub=1`) + `localStorage`
 *  - Auto-recognizes visitors arriving via newsletter email (`utm_source=newsletter`)
 *  - Cross-tab sync (`BroadcastChannel` + `storage` event)
 *  - "Já estou inscrito" permanent suppression option
 *  - rAF-throttled scroll trigger with immediate listener cleanup
 *  - Context-aware suppression (never interrupts typing, fullscreen video, Chat, or other dialogs)
 *
 * @package TV_Schedule_Grid
 */
( function () {
	'use strict';

	const CFG            = window.tvsgNewsletterConfig || {};
	const I18N           = CFG.i18n || {};
	const COOKIE_NAME    = 'tvsg_nl_sub';
	const KEY_SUBSCRIBED = 'tvsg_nl_subscribed';
	const KEY_DISMISSED  = 'tvsg_nl_dismissed_at';
	const BUS_NAME       = 'tvsg_nl_bus';

	let nlBus = null;
	try {
		if ( typeof BroadcastChannel === 'function' ) {
			nlBus = new BroadcastChannel( BUS_NAME );
		}
	} catch ( e ) {}

	/* ── Persistence (Cookie + localStorage + Cross-Tab) ───────────────── */
	function hasSubCookie() {
		return document.cookie.split( ';' ).some( ( c ) => c.trim() === `${ COOKIE_NAME }=1` );
	}

	function setSubCookie() {
		const maxAge = 365 * 86400;
		const secure = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `${ COOKIE_NAME }=1; path=/; max-age=${ maxAge }; SameSite=Lax${ secure }`;
	}

	function isAlreadySubscribed() {
		if ( hasSubCookie() ) return true;
		try {
			if ( localStorage.getItem( KEY_SUBSCRIBED ) === '1' ) {
				setSubCookie(); // Keep server cookie in sync so next page loads 0 KB!
				return true;
			}
		} catch ( e ) {}
		return false;
	}

	function markSubscribed( broadcast ) {
		setSubCookie();
		try {
			localStorage.setItem( KEY_SUBSCRIBED, '1' );
			localStorage.removeItem( KEY_DISMISSED );
		} catch ( e ) {}
		if ( broadcast !== false && nlBus ) {
			try { nlBus.postMessage( { type: 'subscribed' } ); } catch ( e ) {}
		}
	}

	function markDismissed() {
		if ( isAlreadySubscribed() ) return;
		try { localStorage.setItem( KEY_DISMISSED, String( Date.now() ) ); } catch ( e ) {}
	}

	function isSuppressed() {
		if ( isAlreadySubscribed() ) return true;
		try {
			const last = parseInt( localStorage.getItem( KEY_DISMISSED ) || '0', 10 );
			if ( last > 0 ) {
				const cooldownMs = ( CFG.cooldownDays || 7 ) * 86400 * 1000;
				if ( Date.now() - last < cooldownMs ) return true;
			}
		} catch ( e ) {}
		return false;
	}

	// Auto-detect visitors arriving from a newsletter email link on any device.
	try {
		const params = new URLSearchParams( window.location.search );
		if ( params.get( 'utm_source' ) === 'newsletter' ) {
			markSubscribed( true );
		}
	} catch ( e ) {}

	/* ── Top-layer discrete display transition detection ───────────────── */
	let supportsDisplayTransition;
	function canTransitionDisplay() {
		if ( supportsDisplayTransition !== undefined ) return supportsDisplayTransition;
		if ( ! window.CSS || ! CSS.supports || ! CSS.supports( 'transition-behavior', 'allow-discrete' ) || ! document.body ) {
			return false;
		}
		const probe = document.createElement( 'div' );
		probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
		document.body.appendChild( probe );
		getComputedStyle( probe ).display;
		probe.style.display = 'none';
		supportsDisplayTransition = getComputedStyle( probe ).display === 'block';
		probe.remove();
		return supportsDisplayTransition;
	}

	function supportsTopLayerExit() {
		return Boolean( window.CSS && CSS.supports && CSS.supports( 'overlay', 'auto' ) && canTransitionDisplay() );
	}

	async function closeTopLayer( dialog ) {
		if ( ! dialog || ! dialog.open ) return;
		if ( ! supportsTopLayerExit() ) {
			dialog.setAttribute( 'data-closing', '' );
			const animations = typeof dialog.getAnimations === 'function' ? dialog.getAnimations( { subtree: true } ) : [];
			if ( animations.length > 0 ) {
				await Promise.race( [
					Promise.allSettled( animations.map( ( a ) => a.finished ) ),
					new Promise( ( r ) => setTimeout( r, 800 ) ),
				] );
			}
			if ( ! dialog.hasAttribute( 'data-closing' ) ) return;
			dialog.removeAttribute( 'data-closing' );
		}
		dialog.close();
	}

	/* ── Accessible post-interaction validation & ARIA sync ────────────── */
	const supportsUserInvalid = Boolean( window.CSS && CSS.supports && CSS.supports( 'selector(:user-invalid)' ) );
	const dirtyState = new WeakMap();
	let announcer = null;
	let announceTimer = null;

	function ensureAnnouncer() {
		if ( announcer ) return announcer;
		announcer = document.createElement( 'div' );
		announcer.setAttribute( 'aria-live', 'polite' );
		announcer.className = 'tvsg-nl-sr';
		document.body.appendChild( announcer );
		return announcer;
	}

	function linkError( input, shown ) {
		const errId = input.dataset.error;
		if ( ! errId ) return;
		const ids = ( input.getAttribute( 'aria-describedby' ) || '' ).split( /\s+/ ).filter( ( id ) => id && id !== errId );
		if ( shown ) ids.push( errId );
		if ( ids.length ) input.setAttribute( 'aria-describedby', ids.join( ' ' ) );
		else input.removeAttribute( 'aria-describedby' );
	}

	function syncInputValidation( input, announce ) {
		if ( ! input || ! input.checkValidity ) return;
		const invalid = supportsUserInvalid
			? input.matches( ':user-invalid' )
			: input.classList.contains( 'user-invalid-fallback' );

		input.setAttribute( 'aria-invalid', invalid ? 'true' : 'false' );
		linkError( input, invalid );

		if ( invalid && announce && input.dataset.error ) {
			const errEl = document.getElementById( input.dataset.error );
			if ( errEl ) {
				const live = ensureAnnouncer();
				clearTimeout( announceTimer );
				live.textContent = '';
				announceTimer = setTimeout( () => {
					live.textContent = errEl.textContent.replace( /\s+/g, ' ' ).trim();
				}, 350 );
			}
		}
	}

	function bindFormValidation( form ) {
		form.querySelectorAll( 'input' ).forEach( ( input ) => {
			if ( ! input.hasAttribute( 'aria-invalid' ) ) {
				input.setAttribute( 'aria-invalid', 'false' );
			}

			input.addEventListener( 'input', () => {
				const st = dirtyState.get( input ) || { interacted: false, blurred: false };
				st.interacted = true;
				dirtyState.set( input, st );
				if ( ! supportsUserInvalid && st.blurred ) {
					const ok = input.validity.valid;
					input.classList.toggle( 'user-invalid-fallback', ! ok );
					input.classList.toggle( 'user-valid-fallback', ok );
				}
				syncInputValidation( input, false );
			} );

			input.addEventListener( 'blur', () => {
				const st = dirtyState.get( input ) || { interacted: false, blurred: false };
				st.blurred = true;
				dirtyState.set( input, st );
				if ( ! supportsUserInvalid && st.interacted ) {
					const ok = input.validity.valid;
					input.classList.toggle( 'user-invalid-fallback', ! ok );
					input.classList.toggle( 'user-valid-fallback', ok );
				}
				syncInputValidation( input, true );
			} );
		} );
	}

	/* ── Form Submission Handler (Popup + Inline) ──────────────────────── */
	let onSubscribedCallback = null;

	function bindFormSubmit( form ) {
		if ( form.dataset.nlBound === '1' ) return;
		form.dataset.nlBound = '1';
		bindFormValidation( form );

		const wrapper     = form.closest( '.tvsg-nl-card, .tvsg-nl-inline' );
		const parentDlg   = form.closest( '[data-tvsg-nl-dialog]' );
		const submitBtn   = form.querySelector( '[data-nl-submit]' );
		const submitText  = form.querySelector( '.tvsg-nl-submit-text' );
		const alertBox    = form.querySelector( '[data-nl-alert]' );
		const successBox  = wrapper ? wrapper.querySelector( '[data-nl-success]' ) : null;
		const successTit  = wrapper ? wrapper.querySelector( '[data-nl-success-title]' ) : null;
		const successMsg  = wrapper ? wrapper.querySelector( '[data-nl-success-msg]' ) : null;
		const origBtnText = submitText ? submitText.textContent : '';

		const showAlert = ( msg ) => {
			if ( ! alertBox ) return;
			alertBox.textContent = msg;
			alertBox.hidden = false;
		};
		const hideAlert = () => {
			if ( alertBox ) {
				alertBox.hidden = true;
				alertBox.textContent = '';
			}
		};

		form.addEventListener( 'submit', async ( e ) => {
			e.preventDefault();
			hideAlert();

			const emailInput = form.querySelector( 'input[name="email"]' );
			const nameInput  = form.querySelector( 'input[name="name"]' );
			const hpInput    = form.querySelector( 'input[name="website_hp"]' );
			const emailVal   = emailInput ? emailInput.value.trim() : '';

			const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test( emailVal );
			if ( ! validEmail ) {
				if ( emailInput ) {
					emailInput.classList.add( 'user-invalid-fallback' );
					emailInput.setAttribute( 'aria-invalid', 'true' );
					linkError( emailInput, true );
					emailInput.focus();
				}
				showAlert( I18N.invalidEmail || 'Introduza um endereço de e-mail válido.' );
				return;
			}

			if ( submitBtn ) {
				submitBtn.disabled = true;
				submitBtn.classList.add( 'is-loading' );
			}
			if ( submitText ) {
				submitText.textContent = I18N.submitting || 'A subscrever…';
			}

			try {
				const resp = await fetch( CFG.subscribeUrl || '/wp-json/tv-schedule/v1/newsletter/subscribe', {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/json',
						
					},
					body: JSON.stringify( {
						name:       nameInput ? nameInput.value.trim() : '',
						email:      emailVal,
						website_hp: hpInput ? hpInput.value : '',
						source:     form.dataset.nlSource || 'popup',
						page_url:   window.location.href,
					} ),
				} );

				const data = await resp.json().catch( () => ( {} ) );
				if ( ! resp.ok || ! data.success ) {
					showAlert( data.message || I18N.genericError || 'Erro ao subscrever. Tente novamente.' );
					return;
				}

				markSubscribed( true );
				if ( typeof onSubscribedCallback === 'function' ) {
					onSubscribedCallback( Boolean( parentDlg ) );
				}

				form.hidden = true;
				if ( successBox ) {
					if ( successTit ) successTit.textContent = I18N.successTitle || 'Subscrição confirmada!';
					if ( successMsg ) successMsg.textContent = data.message || I18N.successMsg || '';
					successBox.hidden = false;
				}

				// Smoothly auto-close popup 4.5s after confirmation.
				if ( parentDlg ) {
					const autoClose = setTimeout( () => closeTopLayer( parentDlg ), 4500 );
					parentDlg.addEventListener( 'close', () => clearTimeout( autoClose ), { once: true } );
				}
			} catch ( err ) {
				showAlert( I18N.genericError || 'Falha de ligação. Tente novamente.' );
			} finally {
				if ( submitBtn ) {
					submitBtn.disabled = false;
					submitBtn.classList.remove( 'is-loading' );
				}
				if ( submitText ) {
					submitText.textContent = origBtnText;
				}
			}
		} );
	}

	/* ── Popup Dialog Lifecycle & Smart Triggers ───────────────────────── */
	function initPopup() {
		const dialog = document.querySelector( '[data-tvsg-nl-dialog]' );
		if ( ! dialog || typeof dialog.showModal !== 'function' ) return;

		let hasOpened       = false;
		let delayTimer      = null;
		let exitArmTimer    = null;
		let scrollRaf       = 0;
		let onScrollHandler = null;
		let onExitHandler   = null;

		function cleanupTriggers() {
			if ( delayTimer ) { clearTimeout( delayTimer ); delayTimer = null; }
			if ( exitArmTimer ) { clearTimeout( exitArmTimer ); exitArmTimer = null; }
			if ( scrollRaf ) { cancelAnimationFrame( scrollRaf ); scrollRaf = 0; }
			if ( onScrollHandler ) {
				window.removeEventListener( 'scroll', onScrollHandler );
				onScrollHandler = null;
			}
			if ( onExitHandler ) {
				document.removeEventListener( 'mouseout', onExitHandler );
				onExitHandler = null;
			}
		}

		// Sync when subscribed via inline form on this page or another browser tab.
		onSubscribedCallback = ( fromPopup ) => {
			cleanupTriggers();
			if ( ! fromPopup && dialog.open ) {
				closeTopLayer( dialog );
			}
		};

		if ( nlBus ) {
			nlBus.addEventListener( 'message', ( ev ) => {
				if ( ev.data && ev.data.type === 'subscribed' ) {
					markSubscribed( false );
					cleanupTriggers();
					if ( dialog.open ) closeTopLayer( dialog );
				}
			} );
		}

		window.addEventListener( 'storage', ( ev ) => {
			if ( ev.key === KEY_SUBSCRIBED && ev.newValue === '1' ) {
				setSubCookie();
				cleanupTriggers();
				if ( dialog.open ) closeTopLayer( dialog );
			}
		} );

		function isUserBusy() {
			if ( document.hidden ) return true;
			if ( document.fullscreenElement ) return true;
			if ( document.querySelector( 'dialog[open]' ) ) return true;
			const chatPanel = document.getElementById( 'tvsg-chat-panel' );
			if ( chatPanel && ! chatPanel.hidden ) return true;
			const active = document.activeElement;
			if ( active && ( active.matches( 'input, textarea, select' ) || active.isContentEditable ) ) {
				return true;
			}
			return false;
		}

		function canAutoOpen() {
			if ( hasOpened || dialog.open || isSuppressed() || isUserBusy() ) return false;
			return true;
		}

		function openPopup( force ) {
			if ( dialog.open ) return;
			if ( ! force && ! canAutoOpen() ) return;
			if ( force && isAlreadySubscribed() ) return;
			hasOpened = true;
			cleanupTriggers();
			dialog.removeAttribute( 'data-closing' );
			try {
				dialog.showModal();
			} catch ( e ) {}
		}

		// Close buttons ("×", "Agora não", "Continuar a ler").
		dialog.querySelectorAll( '[data-nl-close]' ).forEach( ( btn ) => {
			btn.addEventListener( 'click', () => {
				markDismissed();
				closeTopLayer( dialog );
			} );
		} );

		// "Já estou inscrito" -> permanently suppress popup on this browser/device.
		dialog.querySelectorAll( '[data-nl-already]' ).forEach( ( btn ) => {
			btn.addEventListener( 'click', () => {
				markSubscribed( true );
				cleanupTriggers();
				closeTopLayer( dialog );
			} );
		} );

		// Route Esc / light-dismiss cancel event through animated exit helper.
		dialog.addEventListener( 'cancel', ( e ) => {
			e.preventDefault();
			markDismissed();
			closeTopLayer( dialog );
		} );

		dialog.addEventListener( 'close', () => {
			markDismissed();
		} );

		// Safari fallback for closedby="any" light dismiss.
		if ( ! ( 'closedBy' in HTMLDialogElement.prototype ) ) {
			dialog.addEventListener( 'click', ( event ) => {
				if ( event.target !== dialog ) return;
				const rect = dialog.getBoundingClientRect();
				const inside = (
					rect.top <= event.clientY &&
					event.clientY <= rect.top + rect.height &&
					rect.left <= event.clientX &&
					event.clientX <= rect.left + rect.width
				);
				if ( inside ) return;
				markDismissed();
				closeTopLayer( dialog );
			} );
		}

		// Manual trigger buttons anywhere on the site: data-tvsg-open-newsletter (only for non-subscribers).
		document.addEventListener( 'click', ( e ) => {
			const trigger = e.target.closest( '[data-tvsg-open-newsletter]' );
			if ( trigger ) {
				e.preventDefault();
				openPopup( true );
			}
		} );

		// Arm automatic non-intrusive triggers ONLY if not already subscribed or in cooldown.
		if ( CFG.popupEnabled && ! isSuppressed() ) {
			const delaySec  = typeof CFG.delaySeconds === 'number' ? CFG.delaySeconds : 12;
			const scrollPct = typeof CFG.scrollPct === 'number' ? CFG.scrollPct : 35;

			if ( delaySec > 0 ) {
				delayTimer = setTimeout( () => openPopup( false ), delaySec * 1000 );
			}

			if ( scrollPct > 0 ) {
				onScrollHandler = () => {
					if ( scrollRaf ) return;
					scrollRaf = requestAnimationFrame( () => {
						scrollRaf = 0;
						const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
						if ( maxScroll <= 0 ) return;
						const pct = ( window.scrollY / maxScroll ) * 100;
						if ( pct >= scrollPct ) {
							openPopup( false );
						}
					} );
				};
				window.addEventListener( 'scroll', onScrollHandler, { passive: true } );
			}

			if ( CFG.exitIntent && window.matchMedia && window.matchMedia( '(pointer: fine)' ).matches ) {
				onExitHandler = ( e ) => {
					if ( ! e.relatedTarget && e.clientY <= 4 ) {
						openPopup( false );
					}
				};
				exitArmTimer = setTimeout( () => {
					if ( ! hasOpened && ! isSuppressed() && onExitHandler ) {
						document.addEventListener( 'mouseout', onExitHandler );
					}
				}, 4000 );
			}
		}
	}

	function boot() {
		document.querySelectorAll( '[data-tvsg-nl-form]' ).forEach( bindFormSubmit );
		initPopup();
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
