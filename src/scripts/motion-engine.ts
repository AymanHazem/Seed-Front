// Client interaction & lazy-loaded motion engine for Spring Seed.
// Cleans up cleanly across Astro View Transitions (astro:before-swap / astro:page-load).

let activeCleanup: (() => void)[] = [];

function registerCleanup(fn: () => void) {
	activeCleanup.push(fn);
}

export function cleanupMotionEngine() {
	for (const fn of activeCleanup) {
		try {
			fn();
		} catch {
			// ignore teardown errors
		}
	}
	activeCleanup = [];
}

function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isAmbientPaused(): boolean {
	return document.documentElement.dataset.motionPaused === 'true';
}

/* ============================================================================
 * 1. Core Interactive Controls (Immediate, zero heavy dependencies)
 * ========================================================================== */

function initMobileMenu() {
	const btn = document.querySelector<HTMLButtonElement>('[data-mobile-menu-btn]');
	const drawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
	if (!btn || !drawer) return;

	const setOpen = (open: boolean) => {
		btn.setAttribute('aria-expanded', String(open));
		btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
		drawer.hidden = !open;
	};

	const onClick = () => setOpen(btn.getAttribute('aria-expanded') !== 'true');
	const onKey = (e: KeyboardEvent) => {
		if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
			setOpen(false);
			btn.focus();
		}
	};

	const navWrap = document.querySelector<HTMLElement>('[data-site-nav]');
	const onNavScroll = () => {
		if (navWrap) {
			navWrap.dataset.scrolled = window.scrollY > 24 ? 'true' : 'false';
		}
	};
	onNavScroll();
	window.addEventListener('scroll', onNavScroll, { passive: true });

	btn.addEventListener('click', onClick);
	document.addEventListener('keydown', onKey);
	drawer.querySelectorAll('a').forEach((link) => {
		link.addEventListener('click', () => setOpen(false));
	});

	registerCleanup(() => {
		window.removeEventListener('scroll', onNavScroll);
		btn.removeEventListener('click', onClick);
		document.removeEventListener('keydown', onKey);
	});
}

function initCopyButtons() {
	const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy]');
	buttons.forEach((btn) => {
		let timer: number | undefined;
		const labelSpan = btn.querySelector<HTMLElement>('span');
		const originalLabel = labelSpan?.textContent || 'Copy';

		const onClick = async () => {
			const text = btn.dataset.copy || '';
			try {
				if (navigator.clipboard?.writeText) {
					await navigator.clipboard.writeText(text);
				} else {
					const ta = document.createElement('textarea');
					ta.value = text;
					ta.style.position = 'fixed';
					ta.style.opacity = '0';
					document.body.appendChild(ta);
					ta.select();
					document.execCommand('copy');
					ta.remove();
				}
				btn.dataset.copied = 'true';
				if (labelSpan) labelSpan.textContent = 'Copied';

				// Spring micro-feedback via Motion when available
				if (!prefersReducedMotion()) {
					import('motion').then(({ animate }) => {
						animate(btn, { scale: [0.96, 1.03, 1] }, { duration: 0.32, easing: [0.22, 1.28, 0.36, 1] } as any);
					}).catch(() => {});
				}

				window.clearTimeout(timer);
				timer = window.setTimeout(() => {
					btn.dataset.copied = 'false';
					if (labelSpan) labelSpan.textContent = originalLabel;
				}, 1800);
			} catch {
				if (labelSpan) labelSpan.textContent = 'Copy failed';
				window.clearTimeout(timer);
				timer = window.setTimeout(() => {
					if (labelSpan) labelSpan.textContent = originalLabel;
				}, 1800);
			}
		};

		btn.addEventListener('click', onClick);
		registerCleanup(() => {
			btn.removeEventListener('click', onClick);
			window.clearTimeout(timer);
		});
	});
}

function initTabs() {
	const groups = document.querySelectorAll<HTMLElement>('[data-tabs-group]');
	groups.forEach((group) => {
		const tablist = group.querySelector<HTMLElement>('[data-tablist]');
		const tabs = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
		const panels = Array.from(group.querySelectorAll<HTMLElement>('[data-tab-panel]'));
		const indicator = group.querySelector<HTMLElement>('[data-tab-indicator]');
		if (!tablist || tabs.length === 0) return;

		const moveIndicator = (activeTab: HTMLButtonElement) => {
			if (!indicator) return;
			const listRect = tablist.getBoundingClientRect();
			const tabRect = activeTab.getBoundingClientRect();
			const left = tabRect.left - listRect.left + tablist.scrollLeft;
			indicator.style.inlineSize = `${tabRect.width}px`;
			indicator.style.transform = `translateX(${left}px)`;
			tablist.dataset.indicatorReady = 'true';
		};

		const selectTab = (targetTab: HTMLButtonElement, animateLines = true) => {
			const panelId = targetTab.dataset.tabTarget;
			tabs.forEach((tab) => {
				const selected = tab === targetTab;
				tab.setAttribute('aria-selected', String(selected));
				tab.tabIndex = selected ? 0 : -1;
			});

			panels.forEach((panel) => {
				const isMatch = panel.id === panelId;
				if (isMatch) {
					panel.removeAttribute('hidden');
					if (animateLines && !prefersReducedMotion()) {
						panel.dataset.justOpened = 'false';
						void panel.offsetWidth;
						panel.dataset.justOpened = 'true';
					}
				} else {
					panel.setAttribute('hidden', 'until-found');
					panel.dataset.justOpened = 'false';
				}
			});

			moveIndicator(targetTab);
			targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		};

		tabs.forEach((tab, idx) => {
			tab.addEventListener('click', () => selectTab(tab, true));
			tab.addEventListener('keydown', (e: KeyboardEvent) => {
				let nextIdx = idx;
				if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
				else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
				else if (e.key === 'Home') nextIdx = 0;
				else if (e.key === 'End') nextIdx = tabs.length - 1;
				else return;

				e.preventDefault();
				tabs[nextIdx].focus();
				selectTab(tabs[nextIdx], true);
			});
		});

		// Sync find-in-page beforematch events
		panels.forEach((panel) => {
			panel.addEventListener('beforematch', () => {
				const matchingTab = tabs.find((t) => t.dataset.tabTarget === panel.id);
				if (matchingTab) selectTab(matchingTab, false);
			});
		});

		const onResize = () => {
			const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
			moveIndicator(current);
		};

		window.addEventListener('resize', onResize, { passive: true });
		requestAnimationFrame(() => moveIndicator(tabs[0]));
		registerCleanup(() => window.removeEventListener('resize', onResize));
	});
}

function createWizardController() {
	const section = document.querySelector<HTMLElement>('[data-wizard-section]');
	if (!section) return null;

	const buttons = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-wizard-step]'));
	const panels = Array.from(section.querySelectorAll<HTMLElement>('[data-wizard-panel]'));
	const counter = section.querySelector<HTMLElement>('[data-wizard-counter]');
	const progress = section.querySelector<HTMLElement>('[data-wizard-progress]');

	let currentIndex = 0;

	const setStep = (idx: number) => {
		const clamped = Math.max(0, Math.min(buttons.length - 1, idx));
		if (clamped === currentIndex && buttons[clamped]?.getAttribute('aria-current') === 'step') return;
		currentIndex = clamped;

		buttons.forEach((btn, i) => {
			if (i === clamped) btn.setAttribute('aria-current', 'step');
			else btn.removeAttribute('aria-current');
		});

		panels.forEach((panel, i) => {
			const active = i === clamped;
			panel.hidden = !active;
			panel.dataset.active = String(active);
		});

		if (counter) counter.textContent = `Step ${clamped + 1} of ${buttons.length}`;
		if (progress) {
			const ratio = (clamped + 1) / buttons.length;
			progress.style.transform = `scaleY(${ratio.toFixed(4)})`;
		}
	};

	buttons.forEach((btn, i) => {
		btn.addEventListener('click', () => setStep(i));
	});

	return { section, setStep, total: buttons.length };
}

function initDemoFallback() {
	const video = document.querySelector<HTMLVideoElement>('[data-demo-video]');
	const fallback = document.querySelector<HTMLElement>('[data-demo-fallback]');
	const retry = document.querySelector<HTMLButtonElement>('[data-demo-retry]');
	if (!video || !fallback) return;

	const showFallback = () => {
		fallback.hidden = false;
	};

	const onError = () => showFallback();
	video.addEventListener('error', onError);
	video.querySelector('source')?.addEventListener('error', onError);

	const onRetry = () => {
		fallback.hidden = true;
		video.load();
	};
	retry?.addEventListener('click', onRetry);

	registerCleanup(() => {
		video.removeEventListener('error', onError);
		retry?.removeEventListener('click', onRetry);
	});
}

function initAmbientMotionToggle() {
	const toggle = document.querySelector<HTMLButtonElement>('[data-ambient-toggle]');
	if (!toggle) return;

	const syncLabel = () => {
		const paused = isAmbientPaused();
		toggle.setAttribute('aria-pressed', String(paused));
		toggle.textContent = paused ? 'Resume ambient motion' : 'Pause ambient motion';
	};

	const onClick = () => {
		const next = !isAmbientPaused();
		document.documentElement.dataset.motionPaused = String(next);
		syncLabel();
		window.dispatchEvent(new CustomEvent('seed:motion-toggle', { detail: { paused: next } }));
	};

	syncLabel();
	toggle.addEventListener('click', onClick);
	registerCleanup(() => toggle.removeEventListener('click', onClick));
}

function initOfflineNotice() {
	const banner = document.querySelector<HTMLElement>('[data-offline-banner]');
	if (!banner) return;

	const sync = () => {
		banner.hidden = navigator.onLine;
	};

	sync();
	window.addEventListener('online', sync);
	window.addEventListener('offline', sync);
	registerCleanup(() => {
		window.removeEventListener('online', sync);
		window.removeEventListener('offline', sync);
	});
}

function initBentoPointerGlow() {
	if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	const cards = document.querySelectorAll<HTMLElement>('[data-bento-card]');
	cards.forEach((card) => {
		const onMove = (e: MouseEvent) => {
			const rect = card.getBoundingClientRect();
			card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
			card.style.setProperty('--my', `${e.clientY - rect.top}px`);
		};
		card.addEventListener('mousemove', onMove, { passive: true });
		registerCleanup(() => card.removeEventListener('mousemove', onMove));
	});
}

/* ============================================================================
 * 2. Canvas 2D Bioluminescent Atmosphere (Lazy-loaded after first paint)
 * ========================================================================== */

function initAtmosphereCanvas() {
	const canvas = document.getElementById('seed-atmosphere-canvas') as HTMLCanvasElement | null;
	if (!canvas) return;
	const ctx = canvas.getContext('2d');
	if (!ctx) return;

	const reduced = prefersReducedMotion();
	let width = 0;
	let height = 0;
	let docHeight = 0;
	const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
	let rafId = 0;
	let running = true;

	let pointerX = -9999;
	let pointerY = -9999;
	let pointerActive = false;
	let smoothPx = 0;
	let smoothPy = 0;
	let growthCursorY = 0;

	interface Leaf {
		x: number;
		y: number;
		angle: number;
		len: number;
		wid: number;
		side: number;
		phase: number;
		sway: number;
		glow: number;
	}

	interface Tendril {
		x0: number;
		y0: number;
		cx1: number;
		cy1: number;
		cx2: number;
		cy2: number;
		x1: number;
		y1: number;
		anchorEl: HTMLElement;
		leaves: Leaf[];
		pulse: number;
		glow: number;
	}

	interface Spine {
		side: -1 | 1;
		points: { x: number; y: number }[];
		leaves: Leaf[];
	}

	interface PulsePacket {
		tendril: Tendril;
		t: number;
		speed: number;
	}

	let spines: Spine[] = [];
	let tendrils: Tendril[] = [];
	const pulses: PulsePacket[] = [];

	// Pre-rendered film-grain tile (zero per-frame allocations)
	const grainTile = document.createElement('canvas');
	grainTile.width = 112;
	grainTile.height = 112;
	const gCtx = grainTile.getContext('2d');
	let grainPattern: CanvasPattern | null = null;
	if (gCtx) {
		const img = gCtx.createImageData(112, 112);
		for (let i = 0; i < img.data.length; i += 4) {
			const v = 185 + Math.floor(Math.random() * 50);
			img.data[i] = v;
			img.data[i + 1] = v;
			img.data[i + 2] = Math.floor(v * 0.88);
			img.data[i + 3] = Math.floor(Math.random() * 13);
		}
		gCtx.putImageData(img, 0, 0);
		grainPattern = ctx.createPattern(grainTile, 'repeat');
	}

	const cubicAt = (p0: number, p1: number, p2: number, p3: number, t: number) => {
		const mt = 1 - t;
		return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
	};

	const cubicTangent = (p0: number, p1: number, p2: number, p3: number, t: number) => {
		const mt = 1 - t;
		return 3 * mt * mt * (p1 - p0) + 6 * mt * t * (p2 - p1) + 3 * t * t * (p3 - p2);
	};

	const buildBotanicalNetwork = () => {
		width = window.innerWidth;
		height = window.innerHeight;
		docHeight = Math.max(document.documentElement.scrollHeight, height * 2);
		canvas.width = Math.floor(width * dpr);
		canvas.height = Math.floor(height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

		const isNarrow = width < 768;
		const marginBase = isNarrow ? 5 : Math.min(width * 0.052, 74);
		const stepY = isNarrow ? 175 : 120;

		spines = ([-1, 1] as const).map((side) => {
			const pts: { x: number; y: number }[] = [];
			const leaves: Leaf[] = [];
			const baseX = side === -1 ? marginBase : width - marginBase;
			const count = Math.ceil(docHeight / stepY) + 2;

			for (let i = 0; i <= count; i++) {
				const y = i * stepY;
				const meander =
					Math.sin(i * 0.62 + (side === 1 ? 1.8 : 0)) * (isNarrow ? 3 : 24) +
					Math.cos(i * 0.27 + side) * (isNarrow ? 1.5 : 12);
				const x = baseX + meander;
				pts.push({ x, y });

				if (i > 0) {
					const prev = pts[i - 1];
					const segAngle = Math.atan2(y - prev.y, x - prev.x);
					const leafSide = isNarrow ? -side : i % 2 === 0 ? -side : side;
					const inwardBias = isNarrow ? 0.36 : leafSide === -side ? 0.72 : 0.56;
					leaves.push({
						x: (prev.x + x) * 0.5,
						y: (prev.y + y) * 0.5,
						angle: segAngle + leafSide * inwardBias,
						len: isNarrow ? 14 + (i % 2) * 3 : 26 + (i % 4) * 5,
						wid: isNarrow ? 5.5 + (i % 2) * 1.2 : 10.5 + (i % 3) * 2.2,
						side: leafSide,
						phase: i * 0.85 + side,
						sway: 0,
						glow: 0,
					});
					// Secondary smaller paired bud leaf on alternate nodes
					if (!isNarrow && i % 2 === 0) {
						leaves.push({
							x: prev.x * 0.25 + x * 0.75,
							y: prev.y * 0.25 + y * 0.75,
							angle: segAngle - leafSide * 0.62,
							len: 17 + (i % 3) * 3,
							wid: 7.5 + (i % 2) * 1.6,
							side: -leafSide,
							phase: i * 1.15 - side,
							sway: 0,
							glow: 0,
						});
					}
				}
			}
			return { side, points: pts, leaves };
		});

		// Anchor feeder tendrils directly to real DOM cards/terminals
		tendrils = [];
		const anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-root-anchor]'));
		const sy = window.scrollY;

		anchors.forEach((el, idx) => {
			const rect = el.getBoundingClientRect();
			if (rect.width === 0 || rect.height === 0) return;

			const topDoc = rect.top + sy;
			const midDocY = topDoc + Math.min(rect.height * 0.42, 160);
			const centerX = rect.left + rect.width * 0.5;
			const useRight = centerX >= width * 0.52;
			const spine = useRight ? spines[1] : spines[0];

			// Find nearest point on that spine
			const ptIdx = Math.max(
				1,
				Math.min(spine.points.length - 2, Math.round(midDocY / stepY)),
			);
			const origin = spine.points[ptIdx];
			const targetX = useRight ? rect.right + 1 : rect.left - 1;
			const targetY = topDoc + Math.min(rect.height * 0.35 + (idx % 3) * 26, rect.height - 28);

			// Only draw feeder tendril when there's visible span between spine and card edge
			if (Math.abs(targetX - origin.x) < 12) return;

			const dx = targetX - origin.x;
			const cx1 = origin.x + dx * 0.42;
			const cy1 = origin.y - (idx % 2 === 0 ? 36 : -32);
			const cx2 = origin.x + dx * 0.74;
			const cy2 = targetY + (idx % 2 === 0 ? 22 : -24);

			const tLeaves: Leaf[] = [];
			const leafStops = isNarrow ? [0.52] : [0.34, 0.66];
			leafStops.forEach((t, li) => {
				const lx = cubicAt(origin.x, cx1, cx2, targetX, t);
				const ly = cubicAt(origin.y, cy1, cy2, targetY, t);
				const tx = cubicTangent(origin.x, cx1, cx2, targetX, t);
				const ty = cubicTangent(origin.y, cy1, cy2, targetY, t);
				const ang = Math.atan2(ty, tx);
				const sideSign = li % 2 === 0 ? -1 : 1;
				tLeaves.push({
					x: lx,
					y: ly,
					angle: ang + sideSign * 0.68,
					len: 22 + li * 4,
					wid: 9.5 + li * 1.5,
					side: sideSign,
					phase: idx * 1.3 + li,
					sway: 0,
					glow: 0,
				});
			});

			tendrils.push({
				x0: origin.x,
				y0: origin.y,
				cx1,
				cy1,
				cx2,
				cy2,
				x1: targetX,
				y1: targetY,
				anchorEl: el,
				leaves: tLeaves,
				pulse: 0,
				glow: 0,
			});
		});

		growthCursorY = Math.max(growthCursorY, window.scrollY + height * 1.15);
	};

	const drawLeaf = (leaf: Leaf, sy: number, t: number, visibility: number) => {
		const vy = leaf.y - sy;
		if (vy < -60 || vy > height + 60 || visibility <= 0.02) return;

		let targetSway = Math.sin(t * 0.85 + leaf.phase) * 0.055;
		let targetGlow = 0;

		if (pointerActive && !reduced) {
			const dx = leaf.x - pointerX;
			const dy = vy - pointerY;
			const dist = Math.hypot(dx, dy);
			if (dist < 220) {
				const influence = 1 - dist / 220;
				targetSway += (dx > 0 ? 1 : -1) * influence * 0.34;
				targetGlow = influence * influence;
			}
		}

		leaf.sway += (targetSway - leaf.sway) * (reduced ? 1 : 0.12);
		leaf.glow += (targetGlow - leaf.glow) * (reduced ? 1 : 0.14);

		const scale = 0.72 + 0.28 * visibility;
		const len = leaf.len * scale;
		const wid = leaf.wid * scale;
		const ang = leaf.angle + leaf.sway;

		ctx.save();
		ctx.translate(leaf.x, vy);
		ctx.rotate(ang);

		// Crisp botanical lanceolate leaf contour
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.bezierCurveTo(len * 0.28, -wid, len * 0.76, -wid * 0.72, len, 0);
		ctx.bezierCurveTo(len * 0.76, wid * 0.72, len * 0.28, wid, 0, 0);
		ctx.closePath();

		const g = leaf.glow;
		const fillR = Math.round(44 + g * 120);
		const fillG = Math.round(74 + g * 110);
		const fillB = Math.round(50 + g * 24);
		ctx.fillStyle = `rgba(${fillR}, ${fillG}, ${fillB}, ${(0.34 + g * 0.28) * visibility})`;
		ctx.fill();

		const strokeR = Math.round(122 + g * 90);
		const strokeG = Math.round(150 + g * 75);
		const strokeB = Math.round(116 - g * 29);
		ctx.lineWidth = 1.15;
		ctx.strokeStyle = `rgba(${strokeR}, ${strokeG}, ${strokeB}, ${(0.56 + g * 0.38) * visibility})`;
		ctx.stroke();

		// Central midrib vein (bioluminescent highlight when awakened)
		ctx.beginPath();
		ctx.moveTo(1.5, 0);
		ctx.lineTo(len * 0.84, 0);
		ctx.lineWidth = 0.95;
		ctx.strokeStyle =
			g > 0.15
				? `rgba(212, 225, 87, ${(0.45 + g * 0.55) * visibility})`
				: `rgba(158, 176, 154, ${(0.38 * visibility).toFixed(3)})`;
		ctx.stroke();

		// Tiny glowing tip dew-node on illuminated leaves
		if (g > 0.28) {
			ctx.beginPath();
			ctx.arc(len, 0, 1.8, 0, Math.PI * 2);
			ctx.fillStyle = `rgba(212, 225, 87, ${(g * 0.9).toFixed(3)})`;
			ctx.fill();
		}

		ctx.restore();
	};

	const drawFrame = (now: number) => {
		if (!running) return;
		if (!reduced && (document.hidden || isAmbientPaused())) {
			rafId = 0;
			return;
		}

		const t = now * 0.001;
		const sy = window.scrollY;
		const maxScroll = Math.max(1, docHeight - height);
		const scrollFrac = Math.min(1, Math.max(0, sy / maxScroll));

		if (pointerActive && !reduced) {
			smoothPx += ((pointerX / Math.max(width, 1) - 0.5) * 32 - smoothPx) * 0.06;
			smoothPy += ((pointerY / Math.max(height, 1) - 0.5) * 24 - smoothPy) * 0.06;
		}

		const targetGrowthY = reduced ? docHeight : sy + height * 1.08;
		growthCursorY += (Math.max(growthCursorY, targetGrowthY) - growthCursorY) * 0.12;

		ctx.clearRect(0, 0, width, height);

		// 1. Soft interactive canopy ambient pool following scroll + pointer
		const poolX = (0.76 - scrollFrac * 0.44) * width + smoothPx * 1.1;
		const poolY = (0.22 + Math.sin(scrollFrac * Math.PI) * 0.36) * height + smoothPy * 1.1;
		const poolGrad = ctx.createRadialGradient(poolX, poolY, 0, poolX, poolY, Math.max(width, height) * 0.48);
		poolGrad.addColorStop(0, 'rgba(212, 225, 87, 0.11)');
		poolGrad.addColorStop(0.52, 'rgba(62, 90, 63, 0.14)');
		poolGrad.addColorStop(1, 'rgba(11, 22, 16, 0)');
		ctx.fillStyle = poolGrad;
		ctx.fillRect(0, 0, width, height);

		// Interactive subtle cursor lantern in the dark canopy
		if (pointerActive && !reduced) {
			const curGrad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 240);
			curGrad.addColorStop(0, 'rgba(212, 225, 87, 0.09)');
			curGrad.addColorStop(0.55, 'rgba(62, 90, 63, 0.05)');
			curGrad.addColorStop(1, 'rgba(11, 22, 16, 0)');
			ctx.fillStyle = curGrad;
			ctx.fillRect(0, 0, width, height);
		}

		// 2. Left & Right Living Botanical Margin Vines ("leaf strings")
		for (const spine of spines) {
			ctx.beginPath();
			let started = false;
			for (let i = 0; i < spine.points.length; i++) {
				const p = spine.points[i];
				if (p.y > growthCursorY + 120) break;
				const vy = p.y - sy;
				if (vy < -220) continue;
				if (vy > height + 220) break;

				const swayX = reduced ? 0 : Math.sin(t * 0.65 + i * 0.7 + spine.side) * 2.5;
				const px = p.x + swayX;
				if (!started) {
					ctx.moveTo(px, vy);
					started = true;
				} else {
					const prev = spine.points[i - 1];
					const prevSway = reduced ? 0 : Math.sin(t * 0.65 + (i - 1) * 0.7 + spine.side) * 2.5;
					const midX = (prev.x + prevSway + px) * 0.5;
					const midY = (prev.y - sy + vy) * 0.5;
					ctx.quadraticCurveTo(prev.x + prevSway, prev.y - sy, midX, midY);
				}
			}
			ctx.lineWidth = 1.65;
			ctx.strokeStyle = 'rgba(104, 134, 102, 0.46)';
			ctx.stroke();

			for (const leaf of spine.leaves) {
				const vis = Math.min(1, Math.max(0, (growthCursorY - leaf.y) / 160));
				drawLeaf(leaf, sy, t, vis);
			}
		}

		// 3. DOM-Anchored Feeder Tendrils reaching directly into cards & terminals
		for (const td of tendrils) {
			const minY = Math.min(td.y0, td.y1) - sy;
			const maxY = Math.max(td.y0, td.y1) - sy;
			if (maxY < -100 || minY > height + 100) continue;

			const vis = Math.min(1, Math.max(0, (growthCursorY - Math.min(td.y0, td.y1)) / 220));
			if (vis <= 0.02) continue;

			// Proximity glow to pointer
			let prox = 0;
			if (pointerActive && !reduced) {
				const midX = (td.x0 + td.x1) * 0.5;
				const midY = (td.y0 + td.y1) * 0.5 - sy;
				const d = Math.hypot(midX - pointerX, midY - pointerY);
				if (d < 260) prox = 1 - d / 260;
			}
			td.glow += (Math.max(prox, td.pulse) - td.glow) * (reduced ? 1 : 0.12);
			td.pulse = Math.max(0, td.pulse - 0.02);

			const y0 = td.y0 - sy;
			const cy1 = td.cy1 - sy;
			const cy2 = td.cy2 - sy;
			const y1 = td.y1 - sy;

			// Draw feeder stem
			ctx.beginPath();
			ctx.moveTo(td.x0, y0);
			ctx.bezierCurveTo(td.cx1, cy1, td.cx2, cy2, td.x1, y1);
			ctx.lineWidth = 1.35 + td.glow * 0.7;
			ctx.strokeStyle =
				td.glow > 0.15
					? `rgba(212, 225, 87, ${(0.34 + td.glow * 0.52) * vis})`
					: `rgba(116, 146, 112, ${(0.44 * vis).toFixed(3)})`;
			ctx.stroke();

			// Glowing socket node right where the tendril attaches to the card edge
			ctx.beginPath();
			ctx.arc(td.x1, y1, 3.2 + td.glow * 1.4, 0, Math.PI * 2);
			ctx.fillStyle =
				td.glow > 0.15
					? `rgba(212, 225, 87, ${(0.65 + td.glow * 0.35) * vis})`
					: `rgba(158, 176, 154, ${(0.58 * vis).toFixed(3)})`;
			ctx.fill();

			// Draw tendril leaves
			for (const lf of td.leaves) {
				drawLeaf(lf, sy, t, vis);
			}
		}

		// 4. Active nutrient pulse packets traveling from vine -> card on hover/click
		for (let i = pulses.length - 1; i >= 0; i--) {
			const pk = pulses[i];
			pk.t += pk.speed;
			if (pk.t >= 1) {
				pulses.splice(i, 1);
				continue;
			}
			const td = pk.tendril;
			const px = cubicAt(td.x0, td.cx1, td.cx2, td.x1, pk.t);
			const py = cubicAt(td.y0, td.cy1, td.cy2, td.y1, pk.t) - sy;
			if (py >= -40 && py <= height + 40) {
				const pGrad = ctx.createRadialGradient(px, py, 0, px, py, 14);
				pGrad.addColorStop(0, 'rgba(212, 225, 87, 0.92)');
				pGrad.addColorStop(0.45, 'rgba(212, 225, 87, 0.32)');
				pGrad.addColorStop(1, 'rgba(212, 225, 87, 0)');
				ctx.fillStyle = pGrad;
				ctx.beginPath();
				ctx.arc(px, py, 14, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		// 5. Fine film-grain finish
		if (grainPattern) {
			ctx.fillStyle = grainPattern;
			ctx.fillRect(0, 0, width, height);
		}

		if (!reduced) {
			rafId = requestAnimationFrame(drawFrame);
		}
	};

	const spawnPulse = (td: Tendril) => {
		if (reduced || isAmbientPaused()) return;
		td.pulse = 1;
		if (pulses.length < 8) {
			pulses.push({ tendril: td, t: 0, speed: 0.026 });
		}
	};

	const bindAnchorHover = () => {
		tendrils.forEach((td) => {
			const onEnter = () => spawnPulse(td);
			td.anchorEl.addEventListener('mouseenter', onEnter);
			td.anchorEl.addEventListener('focusin', onEnter);
			registerCleanup(() => {
				td.anchorEl.removeEventListener('mouseenter', onEnter);
				td.anchorEl.removeEventListener('focusin', onEnter);
			});
		});
	};

	const onMouseMove = (e: MouseEvent) => {
		if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
		pointerX = e.clientX;
		pointerY = e.clientY;
		pointerActive = true;
	};

	const onMouseLeave = () => {
		pointerActive = false;
	};

	const onClick = (e: MouseEvent) => {
		if (reduced || isAmbientPaused()) return;
		const sy = window.scrollY;
		// Pulse the closest tendril to the click
		let closest: Tendril | null = null;
		let bestDist = 420;
		for (const td of tendrils) {
			const d = Math.hypot(td.x1 - e.clientX, td.y1 - sy - e.clientY);
			if (d < bestDist) {
				bestDist = d;
				closest = td;
			}
		}
		if (closest) spawnPulse(closest);
	};

	let resizeTimer: number | undefined;
	const onResize = () => {
		window.clearTimeout(resizeTimer);
		resizeTimer = window.setTimeout(() => {
			buildBotanicalNetwork();
			if (reduced) drawFrame(performance.now());
		}, 140);
	};

	const onScrollReduced = () => {
		if (reduced) drawFrame(performance.now());
	};

	const resume = () => {
		if (reduced || !running || document.hidden || isAmbientPaused() || rafId) return;
		rafId = requestAnimationFrame(drawFrame);
	};

	buildBotanicalNetwork();
	bindAnchorHover();
	canvas.dataset.ready = 'true';

	if (reduced) {
		drawFrame(performance.now());
		window.addEventListener('scroll', onScrollReduced, { passive: true });
	} else {
		rafId = requestAnimationFrame(drawFrame);
	}

	// Recalculate once fonts/pin spacers settle
	const settleTimer = window.setTimeout(() => {
		buildBotanicalNetwork();
		if (reduced) drawFrame(performance.now());
	}, 900);

	const onVisibility = () => {
		if (!document.hidden) resume();
	};
	const onToggle = () => resume();

	window.addEventListener('resize', onResize, { passive: true });
	window.addEventListener('mousemove', onMouseMove, { passive: true });
	document.addEventListener('mouseleave', onMouseLeave);
	document.addEventListener('click', onClick);
	document.addEventListener('visibilitychange', onVisibility);
	window.addEventListener('seed:motion-toggle', onToggle);

	registerCleanup(() => {
		running = false;
		window.clearTimeout(resizeTimer);
		window.clearTimeout(settleTimer);
		if (rafId) cancelAnimationFrame(rafId);
		window.removeEventListener('resize', onResize);
		window.removeEventListener('mousemove', onMouseMove);
		window.removeEventListener('scroll', onScrollReduced);
		document.removeEventListener('mouseleave', onMouseLeave);
		document.removeEventListener('click', onClick);
		document.removeEventListener('visibilitychange', onVisibility);
		window.removeEventListener('seed:motion-toggle', onToggle);
	});
}

/* ============================================================================
 * 3. Hero Terminal Loop + Bento Micro-Visual Loops (Paused offscreen)
 * ========================================================================== */

function initHeroTerminalLoop() {
	const terminal = document.querySelector<HTMLElement>('[data-hero-terminal]');
	if (!terminal) return;

	const typedEl = terminal.querySelector<HTMLElement>('[data-term-typed]');
	const steps = Array.from(terminal.querySelectorAll<HTMLElement>('[data-term-step]'));
	const toggleBtn = terminal.querySelector<HTMLButtonElement>('[data-terminal-toggle]');
	if (!typedEl || steps.length === 0) return;

	const fullCmd = 'seed init order-service -d web,data-jpa,postgresql,lombok';

	if (prefersReducedMotion()) {
		typedEl.textContent = fullCmd;
		steps.forEach((s) => {
			s.style.opacity = '1';
			s.style.transform = 'none';
		});
		if (toggleBtn) toggleBtn.hidden = true;
		return;
	}

	let pausedByUser = false;
	let inView = true;
	let timerId: number | undefined;
	let charIndex = fullCmd.length;
	let phase: 'typing' | 'steps' | 'hold' = 'hold';
	let stepIndex = steps.length;

	const showAllStatic = () => {
		typedEl.textContent = fullCmd;
		steps.forEach((s) => {
			s.style.opacity = '1';
			s.style.transform = 'translateY(0)';
		});
	};

	const resetForRun = () => {
		charIndex = 0;
		stepIndex = 0;
		phase = 'typing';
		typedEl.textContent = '';
		steps.forEach((s) => {
			s.style.opacity = '0';
			s.style.transform = 'translateY(6px)';
		});
	};

	const tick = () => {
		if (pausedByUser || !inView || isAmbientPaused()) return;

		if (phase === 'typing') {
			charIndex += 2;
			typedEl.textContent = fullCmd.slice(0, charIndex);
			if (charIndex >= fullCmd.length) {
				phase = 'steps';
				timerId = window.setTimeout(tick, 340);
			} else {
				timerId = window.setTimeout(tick, 34);
			}
			return;
		}

		if (phase === 'steps') {
			if (stepIndex < steps.length) {
				const el = steps[stepIndex];
				el.style.opacity = '1';
				el.style.transform = 'translateY(0)';
				stepIndex++;
				timerId = window.setTimeout(tick, 360);
			} else {
				phase = 'hold';
				timerId = window.setTimeout(() => {
					if (!pausedByUser && inView && !isAmbientPaused()) {
						resetForRun();
						tick();
					}
				}, 4200);
			}
			return;
		}

		// Initial hold completes -> replay loop
		resetForRun();
		tick();
	};

	// Keep initial state legible on first paint, then start typing replay after hero settles
	showAllStatic();
	timerId = window.setTimeout(() => {
		if (!pausedByUser && inView && !isAmbientPaused()) {
			resetForRun();
			tick();
		}
	}, 2600);

	const onToggle = () => {
		pausedByUser = !pausedByUser;
		if (toggleBtn) {
			toggleBtn.setAttribute('aria-pressed', String(pausedByUser));
			toggleBtn.textContent = pausedByUser ? 'Play' : 'Pause';
			toggleBtn.setAttribute('aria-label', pausedByUser ? 'Play terminal playback' : 'Pause terminal playback');
		}
		if (pausedByUser) {
			window.clearTimeout(timerId);
			showAllStatic();
		} else {
			resetForRun();
			tick();
		}
	};

	toggleBtn?.addEventListener('click', onToggle);

	const io = new IntersectionObserver(
		(entries) => {
			inView = entries[0]?.isIntersecting ?? false;
			if (!inView) {
				window.clearTimeout(timerId);
			} else if (!pausedByUser && !isAmbientPaused()) {
				window.clearTimeout(timerId);
				timerId = window.setTimeout(tick, 600);
			}
		},
		{ threshold: 0.2 },
	);
	io.observe(terminal);

	registerCleanup(() => {
		window.clearTimeout(timerId);
		io.disconnect();
		toggleBtn?.removeEventListener('click', onToggle);
	});
}

function initMicroVisualLoops() {
	if (prefersReducedMotion()) return;
	const fuzzyBox = document.querySelector<HTMLElement>('[data-micro-fuzzy]');
	if (!fuzzyBox) return;

	const queryEl = fuzzyBox.querySelector<HTMLElement>('[data-fuzzy-query]');
	const resultEl = fuzzyBox.querySelector<HTMLElement>('[data-fuzzy-result]');
	if (!queryEl || !resultEl) return;

	const frames = [
		{ q: 'postgres', tag: 'typo?', id: 'postgresql', desc: "Did you mean 'postgresql'?" },
		{ q: 'postgresql', tag: 'match', id: 'postgresql', desc: 'PostgreSQL Driver' },
		{ q: 'jpa', tag: 'match', id: 'data-jpa', desc: 'Spring Data JPA' },
		{ q: 'web', tag: 'featured', id: 'web', desc: 'Spring Web' },
	];

	let idx = 0;
	let inView = false;
	let intervalId: number | undefined;

	const render = () => {
		if (!inView || isAmbientPaused()) return;
		idx = (idx + 1) % frames.length;
		const f = frames[idx];
		queryEl.textContent = f.q;
		resultEl.innerHTML = `<span class="micro-tag">${f.tag}</span><code>${f.id}</code><span class="micro-muted">${f.desc}</span>`;
	};

	const io = new IntersectionObserver(
		(entries) => {
			inView = entries[0]?.isIntersecting ?? false;
		},
		{ threshold: 0.25 },
	);
	io.observe(fuzzyBox);
	intervalId = window.setInterval(render, 2800);

	registerCleanup(() => {
		io.disconnect();
		window.clearInterval(intervalId);
	});
}

/* ============================================================================
 * 4. Lazy-Loaded GSAP + ScrollTrigger + Lenis + Magnetic Hover
 * ========================================================================== */

async function initChoreography(wizardCtrl: ReturnType<typeof createWizardController>) {
	if (prefersReducedMotion()) return;

	const [{ default: gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
		import('gsap'),
		import('gsap/ScrollTrigger'),
		import('lenis'),
	]);

	gsap.registerPlugin(ScrollTrigger);

	// Smooth scroll with Lenis synced to ScrollTrigger
	const lenis = new Lenis({
		duration: 1.05,
		easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
		smoothWheel: true,
	});

	lenis.on('scroll', ScrollTrigger.update);
	const tickLenis = (time: number) => {
		if (!isAmbientPaused()) lenis.raf(time * 1000);
	};
	gsap.ticker.add(tickLenis);
	gsap.ticker.lagSmoothing(0);

	// Make anchor clicks use Lenis cleanly
	document.querySelectorAll<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]').forEach((anchor) => {
		const onAnchorClick = (e: MouseEvent) => {
			const href = anchor.getAttribute('href') || '';
			const hash = href.startsWith('/#') ? href.slice(1) : href;
			if (!hash.startsWith('#') || hash.length < 2) return;
			const target = document.querySelector<HTMLElement>(hash);
			if (target) {
				e.preventDefault();
				lenis.scrollTo(target, { offset: -76 });
				history.replaceState(null, '', hash);
			}
		};
		anchor.addEventListener('click', onAnchorClick);
		registerCleanup(() => anchor.removeEventListener('click', onAnchorClick));
	});

	const ctx = gsap.context(() => {
		// Scene 0 & 1: Orchestrated Hero Load (~1.5s)
		const heroLines = document.querySelectorAll('[data-hero-line]');
		const heroFades = document.querySelectorAll('[data-hero-fade]');
		const nav = document.querySelector('[data-site-nav]');
		const seedPoint = document.querySelector('[data-seed-point]');
		const seedRing = document.querySelector('[data-seed-ring]');
		const branches = Array.from(document.querySelectorAll<SVGPathElement>('[data-branch]'));
		const growthNodes = document.querySelectorAll('[data-growth-node]');

		// Prepare SVG branch lengths
		branches.forEach((p) => {
			const len = p.getTotalLength();
			gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
		});

		const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

		if (seedPoint) {
			tl.fromTo(
				seedPoint,
				{ scale: 0.7, opacity: 0, transformOrigin: 'center center' },
				{ scale: 1, opacity: 1, duration: 0.45 },
				0.05,
			);
		}
		if (seedRing) {
			tl.fromTo(
				seedRing,
				{ scale: 0.65, opacity: 0.9, transformOrigin: 'center center' },
				{ scale: 1.45, opacity: 0, duration: 0.75, ease: 'power3.out' },
				0.2,
			);
		}

		// Non-uniform line reveal delays
		const lineDelays = [0.14, 0.24, 0.39];
		heroLines.forEach((line, i) => {
			tl.fromTo(
				line,
				{ yPercent: 105, opacity: 0 },
				{ yPercent: 0, opacity: 1, duration: 0.68 },
				lineDelays[i] ?? 0.2 + i * 0.12,
			);
		});

		if (heroFades.length) {
			tl.fromTo(
				heroFades,
				{ y: 16, opacity: 0 },
				{ y: 0, opacity: 1, duration: 0.6, stagger: 0.09 },
				0.48,
			);
		}

		// Draw branching project tree stems + light up nodes
		if (branches.length) {
			tl.to(
				branches,
				{
					strokeDashoffset: 0,
					duration: 0.75,
					stagger: { each: 0.06, from: 'start' },
					ease: 'power3.out',
				},
				0.34,
			);
		}

		if (growthNodes.length) {
			tl.fromTo(
				growthNodes,
				{ opacity: 0, scale: 0.88, transformOrigin: 'center center' },
				{ opacity: 1, scale: 1, duration: 0.4, stagger: 0.05 },
				0.72,
			);
		}

		// Navbar slides in subtly last
		if (nav) {
			tl.fromTo(nav, { y: -12, opacity: 0.85 }, { y: 0, opacity: 1, duration: 0.5 }, 0.82);
		}

		// Scene 2: Features Bento: varied directions and distances (non-uniform)
		const dirMap: Record<string, { x: number; y: number }> = {
			left: { x: -28, y: 12 },
			right: { x: 28, y: 12 },
			'up-left': { x: -16, y: 26 },
			up: { x: 0, y: 32 },
			'up-right': { x: 16, y: 26 },
		};

		document.querySelectorAll<HTMLElement>('[data-bento-card]').forEach((card, i) => {
			const d = dirMap[card.dataset.dir || 'up'] || { x: 0, y: 24 };
			gsap.fromTo(
				card,
				{ x: d.x, y: d.y, opacity: 0 },
				{
					x: 0,
					y: 0,
					opacity: 1,
					duration: 0.65,
					delay: (i % 3) * 0.06,
					ease: 'power3.out',
					scrollTrigger: {
						trigger: card,
						start: 'top 86%',
						once: true,
					},
				},
			);
		});

		// Scene 3: Pinned 8-step Wizard (desktop only so mobile scrolls naturally)
		if (wizardCtrl && window.matchMedia('(min-width: 64rem)').matches) {
			const pinTarget = wizardCtrl.section.querySelector<HTMLElement>('[data-wizard-pin]');
			if (pinTarget) {
				ScrollTrigger.create({
					trigger: pinTarget,
					start: 'top 112px',
					end: '+=1750',
					pin: true,
					scrub: 0.35,
					onUpdate: (self) => {
						const idx = Math.min(
							wizardCtrl.total - 1,
							Math.floor(self.progress * wizardCtrl.total),
						);
						wizardCtrl.setStep(idx);
					},
				});
			}
		}

		// Scene 5: Install checklist SVG checkmarks draw + seed --version types in
		const checkPaths = Array.from(document.querySelectorAll<SVGPathElement>('[data-check-path]'));
		checkPaths.forEach((p) => {
			const len = p.getTotalLength();
			gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
		});

		const checklist = document.querySelector('[data-install-checklist]');
		if (checklist && checkPaths.length) {
			gsap.to(checkPaths, {
				strokeDashoffset: 0,
				duration: 0.5,
				stagger: 0.16,
				ease: 'power3.out',
				scrollTrigger: {
					trigger: checklist,
					start: 'top 82%',
					once: true,
				},
			});
		}

		const verifyTerm = document.querySelector<HTMLElement>('[data-verify-terminal]');
		const verifyTyped = document.querySelector<HTMLElement>('[data-verify-typed]');
		const verifyOut = document.querySelector<HTMLElement>('[data-verify-output]');
		if (verifyTerm && verifyTyped && verifyOut) {
			const cmd = 'seed --version';
			ScrollTrigger.create({
				trigger: verifyTerm,
				start: 'top 84%',
				once: true,
				onEnter: () => {
					verifyTyped.textContent = '';
					verifyOut.style.opacity = '0';
					let i = 0;
					const step = () => {
						i++;
						verifyTyped.textContent = cmd.slice(0, i);
						if (i < cmd.length) {
							window.setTimeout(step, 55);
						} else {
							gsap.to(verifyOut, { opacity: 1, duration: 0.35, delay: 0.18, ease: 'power2.out' });
						}
					};
					step();
				},
			});
		}

		// Scene 7: Blooming Canopy in Final CTA
		const bloomBranches = Array.from(document.querySelectorAll<SVGPathElement>('[data-bloom-branch]'));
		const bloomNodes = document.querySelectorAll('[data-bloom-node]');
		const finalCta = document.querySelector('[data-final-cta]');
		if (finalCta && bloomBranches.length) {
			bloomBranches.forEach((p) => {
				const len = p.getTotalLength();
				gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
			});
			const btl = gsap.timeline({
				scrollTrigger: { trigger: finalCta, start: 'top 80%', once: true },
			});
			btl.to(bloomBranches, {
				strokeDashoffset: 0,
				duration: 0.8,
				stagger: 0.06,
				ease: 'power3.out',
			});
			btl.fromTo(
				bloomNodes,
				{ scale: 0.7, opacity: 0, transformOrigin: 'center center' },
				{ scale: 1, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'back.out(1.7)' },
				0.42,
			);
		}

		// Coordinated chapter transitions: seam hairline draw + emblem settle
		document.querySelectorAll<HTMLElement>('[data-section-divider]').forEach((divider) => {
			const lines = divider.querySelectorAll<HTMLElement>('[data-divider-line]');
			const mark = divider.querySelector<HTMLElement>('[data-divider-mark]');
			const dtl = gsap.timeline({
				scrollTrigger: {
					trigger: divider,
					start: 'top 90%',
					once: true,
				},
			});
			if (mark) {
				dtl.fromTo(
					mark,
					{ scale: 0.92, opacity: 0 },
					{ scale: 1, opacity: 1, duration: 0.42, ease: 'power3.out' },
					0,
				);
			}
			if (lines.length) {
				dtl.fromTo(
					lines,
					{ scaleX: 0.12, opacity: 0.25 },
					{ scaleX: 1, opacity: 1, duration: 0.72, ease: 'expo.out' },
					0.06,
				);
			}
		});

		// Asymmetric chapter header transitions (clip-path title wipe + inline lead glide)
		document.querySelectorAll<HTMLElement>('[data-section-head]').forEach((head) => {
			const title = head.querySelector<HTMLElement>('[data-section-title]');
			const lead = head.querySelector<HTMLElement>('[data-section-lead]');
			const htl = gsap.timeline({
				scrollTrigger: {
					trigger: head,
					start: 'top 86%',
					once: true,
				},
			});
			if (title) {
				htl.fromTo(
					title,
					{ clipPath: 'inset(0 0 100% 0)', y: 18, opacity: 0 },
					{ clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 0.68, ease: 'expo.out' },
					0,
				);
			}
			if (lead) {
				htl.fromTo(
					lead,
					{ x: 16, opacity: 0 },
					{ x: 0, opacity: 1, duration: 0.56, ease: 'power3.out' },
					0.14,
				);
			}
		});

		// Gentle entrance for Callout components on landing page
		document.querySelectorAll<HTMLElement>('.seed-callout').forEach((callout) => {
			ScrollTrigger.create({
				trigger: callout,
				start: 'top 88%',
				once: true,
				onEnter: () => callout.setAttribute('data-visible', 'true'),
			});
		});
	});

	// Magnetic hover on primary GitHub CTA (desktop fine pointer only)
	if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
		document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
			const onMove = (e: MouseEvent) => {
				const r = el.getBoundingClientRect();
				const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 14;
				const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 10;
				gsap.to(el, { x: dx, y: dy, duration: 0.25, ease: 'power3.out' });
			};
			const onLeave = () => {
				gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
			};
			el.addEventListener('mousemove', onMove);
			el.addEventListener('mouseleave', onLeave);
			registerCleanup(() => {
				el.removeEventListener('mousemove', onMove);
				el.removeEventListener('mouseleave', onLeave);
			});
		});
	}

	registerCleanup(() => {
		ctx.revert();
		gsap.ticker.remove(tickLenis);
		lenis.destroy();
	});
}

export function initLandingPage() {
	cleanupMotionEngine();

	initMobileMenu();
	initCopyButtons();
	initTabs();
	const wizardCtrl = createWizardController();
	initDemoFallback();
	initAmbientMotionToggle();
	initOfflineNotice();
	initBentoPointerGlow();

	// Under reduced motion, immediately reveal callouts
	if (prefersReducedMotion()) {
		document.querySelectorAll<HTMLElement>('.seed-callout').forEach((el) => {
			el.setAttribute('data-visible', 'true');
		});
	}

	// Defer heavy canvas & GSAP choreography until after first paint
	const raf = requestAnimationFrame(() => {
		initAtmosphereCanvas();
		initHeroTerminalLoop();
		initMicroVisualLoops();
		initChoreography(wizardCtrl).catch(() => {
			// Fallback: keep page static and readable if dynamic import fails
			document.querySelectorAll<HTMLElement>('.seed-callout').forEach((el) => {
				el.setAttribute('data-visible', 'true');
			});
		});
	});

	registerCleanup(() => cancelAnimationFrame(raf));
}
