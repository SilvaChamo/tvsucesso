/* global tvsgChatConfig */
(function () {
	'use strict';

	function initChat( root ) {
		if ( root.dataset.tvsgChatReady === '1' ) return;
		root.dataset.tvsgChatReady = '1';

		const toggleBtn   = root.querySelector( '[data-chat-toggle]' );
		const closeBtn    = root.querySelector( '[data-chat-close]' );
		const backdrop    = root.querySelector( '[data-chat-backdrop]' );
		const teaser      = root.querySelector( '[data-chat-teaser]' );
		const teaserOpen  = root.querySelector( '[data-chat-open-trigger]' );
		const teaserClose = root.querySelector( '[data-chat-teaser-dismiss]' );
		const panel       = root.querySelector( '#tvsg-chat-panel' );
		const tabs        = root.querySelectorAll( '[data-chat-tab]' );
		const views       = root.querySelectorAll( '[data-chat-view]' );
		const form        = root.querySelector( '[data-chat-form]' );
		const privacyNote = root.querySelector( '[data-chat-privacy]' );
		const msgInput    = root.querySelector( '#tvsg-chat-message' );
		const charCount   = root.querySelector( '[data-chat-count]' );
		const anonCheck   = root.querySelector( '[data-chat-anon]' );
		const nameField   = root.querySelector( '[data-chat-name-field]' );
		const nameInput   = root.querySelector( '#tvsg-chat-name' );
		const provSelect  = root.querySelector( '[data-chat-province]' );
		const distSelect  = root.querySelector( '[data-chat-district]' );
		const tokenInput  = root.querySelector( '[data-chat-token]' );
		const questionEl  = root.querySelector( '[data-chat-question]' );
		const mathInput   = root.querySelector( '#tvsg-chat-math' );
		const refreshBtn  = root.querySelector( '[data-chat-refresh]' );
		const alertBox    = root.querySelector( '[data-chat-alert]' );
		const submitBtn   = root.querySelector( '[data-chat-submit]' );
		const submitText  = root.querySelector( '.tvsg-chat-submit-text' );
		const successView = root.querySelector( '[data-chat-success]' );
		const refBox      = root.querySelector( '[data-chat-ref]' );
		const resetBtn    = root.querySelector( '[data-chat-reset]' );

		const cfg = window.tvsgChatConfig || {};

		function setOpen( open ) {
			root.classList.toggle( 'is-open', open );
			toggleBtn.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
			if ( backdrop ) backdrop.hidden = ! open;
			if ( open ) {
				try { window.dispatchEvent( new CustomEvent( 'tvsg:ui-drawer-open', { detail: { source: 'chat' } } ) ); } catch ( e ) {}
				if ( teaser ) teaser.hidden = true;
				panel.hidden = false;
				const focusTarget = panel.querySelector( 'input[type="text"]:not([tabindex="-1"]), textarea' );
				if ( focusTarget ) {
					setTimeout( () => focusTarget.focus(), 60 );
				}
			} else {
				panel.hidden = true;
			}
		}

		// Dismissible subtle desktop teaser prompt after 3.5s
		if ( teaser && window.innerWidth > 560 ) {
			let dismissed = false;
			try { dismissed = sessionStorage.getItem( 'tvsg_chat_teaser_off' ) === '1'; } catch ( e ) {}
			if ( ! dismissed ) {
				setTimeout( () => {
					if ( panel.hidden ) teaser.hidden = false;
				}, 3500 );
			}
			if ( teaserOpen ) {
				teaserOpen.addEventListener( 'click', () => setOpen( true ) );
			}
			if ( teaserClose ) {
				teaserClose.addEventListener( 'click', () => {
					teaser.hidden = true;
					try { sessionStorage.setItem( 'tvsg_chat_teaser_off', '1' ); } catch ( e ) {}
				} );
			}
		}

		// Toggle confidentiality note when Denúncia topic is selected
		if ( form && privacyNote ) {
			form.querySelectorAll( 'input[name="topic"]' ).forEach( ( radio ) => {
				radio.addEventListener( 'change', () => {
					privacyNote.hidden = radio.value !== 'Denúncia';
				} );
			} );
		}

		// Live character counter on message textarea
		if ( msgInput && charCount ) {
			msgInput.addEventListener( 'input', () => {
				charCount.textContent = `${ msgInput.value.length } / 2000`;
			} );
		}

		// Cascading Província -> Distrito population
		function populateDistricts( provinceName ) {
			if ( ! distSelect ) return;
			const map  = cfg.districtsMap || {};
			const list = Array.isArray( map[ provinceName ] ) ? map[ provinceName ] : [];

			distSelect.innerHTML = '';
			const placeholder = document.createElement( 'option' );
			placeholder.value = '';
			placeholder.textContent = list.length ? 'Selecionar…' : 'Escolha a província';
			distSelect.appendChild( placeholder );

			list.forEach( ( d ) => {
				const opt = document.createElement( 'option' );
				opt.value = d;
				opt.textContent = d;
				distSelect.appendChild( opt );
			} );

			distSelect.disabled = list.length === 0;
			distSelect.classList.remove( 'is-invalid' );
			distSelect.setAttribute( 'aria-invalid', 'false' );
			const wrap = distSelect.closest( '.tvsg-chat-field' );
			if ( wrap ) wrap.classList.remove( 'has-error' );
		}

		if ( provSelect && distSelect ) {
			provSelect.addEventListener( 'change', () => {
				populateDistricts( provSelect.value );
			} );
		}

		toggleBtn.addEventListener( 'click', () => {
			setOpen( panel.hidden );
		} );

		if ( closeBtn ) {
			closeBtn.addEventListener( 'click', () => {
				setOpen( false );
				toggleBtn.focus();
			} );
		}

		if ( backdrop ) {
			backdrop.addEventListener( 'click', () => {
				setOpen( false );
				toggleBtn.focus();
			} );
		}

		document.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'Escape' && ! panel.hidden ) {
				setOpen( false );
				toggleBtn.focus();
			}
		} );

		// Auto-close chat panel if the floating Radio drawer opens (prevents overlap on mobile).
		window.addEventListener( 'tvsg:ui-drawer-open', ( e ) => {
			if ( e.detail && e.detail.source !== 'chat' && ! panel.hidden ) {
				setOpen( false );
			}
		} );

		// Switch Tabs (Enviar Mensagem | Contactos e Redes)
		tabs.forEach( ( tab ) => {
			tab.addEventListener( 'click', () => {
				const target = tab.getAttribute( 'data-chat-tab' );
				tabs.forEach( ( t ) => {
					const active = t.getAttribute( 'data-chat-tab' ) === target;
					t.classList.toggle( 'is-active', active );
					t.setAttribute( 'aria-selected', active ? 'true' : 'false' );
				} );
				views.forEach( ( v ) => {
					v.hidden = v.getAttribute( 'data-chat-view' ) !== target;
				} );
			} );
		} );

		// Anonymous toggle: name becomes optional & hidden
		if ( anonCheck && nameField && nameInput ) {
			anonCheck.addEventListener( 'change', () => {
				const isAnon = anonCheck.checked;
				nameField.hidden = isAnon;
				nameInput.required = ! isAnon;
				if ( isAnon ) {
					nameInput.classList.remove( 'is-invalid' );
					nameInput.setAttribute( 'aria-invalid', 'false' );
					nameField.classList.remove( 'has-error' );
				}
			} );
		}

		// Accessible post-interaction validation (blur/change to validate, input to clear)
		function syncFieldState( el, showIfInvalid ) {
			if ( ! el || ! el.matches( 'input, select, textarea' ) ) return true;
			const valid = el.checkValidity();
			const errorId = el.getAttribute( 'data-error' );
			const fieldWrap = el.closest( '.tvsg-chat-field' );

			if ( ! valid && showIfInvalid ) {
				el.classList.add( 'is-invalid' );
				el.setAttribute( 'aria-invalid', 'true' );
				if ( fieldWrap ) fieldWrap.classList.add( 'has-error' );
				if ( errorId ) el.setAttribute( 'aria-describedby', errorId );
			} else if ( valid ) {
				el.classList.remove( 'is-invalid' );
				el.setAttribute( 'aria-invalid', 'false' );
				if ( fieldWrap ) fieldWrap.classList.remove( 'has-error' );
				if ( errorId ) el.removeAttribute( 'aria-describedby' );
			}
			return valid;
		}

		if ( form ) {
			form.querySelectorAll( 'input[required], select[required], textarea[required]' ).forEach( ( el ) => {
				el.addEventListener( 'blur', () => {
					if ( el.value.trim() !== '' ) syncFieldState( el, true );
				} );
				el.addEventListener( 'change', () => {
					syncFieldState( el, true );
				} );
				el.addEventListener( 'input', () => {
					syncFieldState( el, false );
				} );
			} );
		}

		function showError( msg ) {
			if ( ! alertBox ) return;
			alertBox.textContent = msg;
			alertBox.hidden = false;
		}

		function clearError() {
			if ( ! alertBox ) return;
			alertBox.textContent = '';
			alertBox.hidden = true;
		}

		function applyChallenge( data ) {
			if ( ! data ) return;
			if ( data.question && questionEl ) questionEl.textContent = data.question;
			if ( data.token && tokenInput ) tokenInput.value = data.token;
			if ( mathInput ) {
				mathInput.value = '';
				mathInput.classList.remove( 'is-invalid' );
				mathInput.setAttribute( 'aria-invalid', 'false' );
			}
		}

		function fetchNewChallenge() {
			if ( ! cfg.challengeUrl ) return;
			fetch( cfg.challengeUrl, { method: 'GET', credentials: 'same-origin' } )
				.then( ( r ) => r.json() )
				.then( applyChallenge )
				.catch( () => {} );
		}

		if ( refreshBtn ) {
			refreshBtn.addEventListener( 'click', fetchNewChallenge );
		}

		// Form submission via REST API
		if ( form ) {
			form.addEventListener( 'submit', ( e ) => {
				e.preventDefault();
				clearError();

				const controls = Array.from( form.querySelectorAll( 'input[required], select[required], textarea[required]' ) );
				let firstBad = null;
				controls.forEach( ( el ) => {
					if ( el.closest( '[hidden]' ) ) return;
					const ok = syncFieldState( el, true );
					if ( ! ok && ! firstBad ) firstBad = el;
				} );

				if ( firstBad ) {
					firstBad.focus();
					return;
				}

				if ( ! cfg.sendUrl ) {
					showError( 'Serviço temporariamente indisponível.' );
					return;
				}

				submitBtn.disabled = true;
				submitBtn.classList.add( 'is-loading' );
				if ( submitText ) submitText.textContent = 'A enviar...';

				const fd = new FormData( form );
				const payload = {
					topic:            fd.get( 'topic' ) || 'Mensagem',
					province:         fd.get( 'province' ) || '',
					district:         fd.get( 'district' ) || '',
					is_anonymous:     fd.get( 'is_anonymous' ) ? 1 : 0,
					sender_name:      fd.get( 'sender_name' ) || '',
					sender_contact:   fd.get( 'sender_contact' ) || '',
					message:          fd.get( 'message' ) || '',
					website_url:      fd.get( 'website_url' ) || '',
					challenge_token:  fd.get( 'challenge_token' ) || '',
					challenge_answer: fd.get( 'challenge_answer' ) || '',
					page_url:         window.location.href,
				};

				fetch( cfg.sendUrl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/json',
						
					},
					body: JSON.stringify( payload ),
				} )
					.then( ( res ) => res.json().then( ( data ) => ( { ok: res.ok, data } ) ) )
					.then( ( { ok, data } ) => {
						submitBtn.disabled = false;
						submitBtn.classList.remove( 'is-loading' );
						if ( submitText ) submitText.textContent = 'Enviar Mensagem';

						if ( ! ok || ! data || ! data.success ) {
							const msg = ( data && data.message ) ? data.message : 'Não foi possível enviar a mensagem. Tente novamente.';
							showError( msg );
							if ( data && ( data.code === 'wrong_math' || data.code === 'expired_token' || data.code === 'invalid_token' ) ) {
								fetchNewChallenge();
							}
							return;
						}

						// Show animated checkmark success confirmation!
						if ( data.next_challenge ) {
							applyChallenge( data.next_challenge );
						}
						if ( refBox ) {
							refBox.textContent = data.ref_code ? 'Ref.: ' + data.ref_code : '';
						}
						form.hidden = true;
						const welcome = root.querySelector( '[data-chat-welcome]' );
						if ( welcome ) welcome.hidden = true;

						successView.hidden = false;
						successView.classList.remove( 'is-animating' );
						void successView.offsetWidth; // trigger CSS stroke animation
						successView.classList.add( 'is-animating' );
					} )
					.catch( () => {
						submitBtn.disabled = false;
						submitBtn.classList.remove( 'is-loading' );
						if ( submitText ) submitText.textContent = 'Enviar Mensagem';
						showError( 'Erro de ligação. Verifique a internet e tente novamente.' );
					} );
			} );
		}

		// Reset form to send another message
		if ( resetBtn ) {
			resetBtn.addEventListener( 'click', () => {
				form.reset();
				populateDistricts( '' );
				if ( nameField ) nameField.hidden = false;
				if ( nameInput ) nameInput.required = true;
				form.querySelectorAll( '.is-invalid' ).forEach( ( el ) => el.classList.remove( 'is-invalid' ) );
				form.querySelectorAll( '.has-error' ).forEach( ( el ) => el.classList.remove( 'has-error' ) );
				clearError();
				successView.hidden = true;
				successView.classList.remove( 'is-animating' );
				const welcome = root.querySelector( '[data-chat-welcome]' );
				if ( welcome ) welcome.hidden = false;
				if ( charCount ) charCount.textContent = '0 / 2000';
				if ( privacyNote ) privacyNote.hidden = false;
				form.hidden = false;
				fetchNewChallenge();
			} );
		}
	}

	function boot() {
		document.querySelectorAll( '[data-tvsg-chat]' ).forEach( initChat );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
})();
