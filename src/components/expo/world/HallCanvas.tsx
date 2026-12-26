"use client";

import { Canvas } from "@react-three/fiber";
import { Footprints, RotateCw, ScanEye } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import HallScene from "./HallScene";
import StallInteractionOverlay from "../stalls/StallInteractionOverlay";
import hallLayoutJson from "@/lib/expo/layout/hall-layout.json";
import type { HallLayout } from "@/lib/expo/layout/schema";
import type { HallOverviewControls, HallView } from "./hallOverviewCamera";

const hallLayout = hallLayoutJson as unknown as HallLayout;
const hallCamera = {
	position: [43, 15, 48] as [number, number, number],
	fov: 48,
	near: 0.1,
	far: 250,
};
const overviewButtonClass =
	"flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-slate-950/85 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur hover:border-sky-400/70 focus-visible:outline-2 focus-visible:outline-sky-400 disabled:cursor-wait disabled:opacity-60 sm:px-5";

type ControlKey = "arrowup" | "arrowdown" | "a" | "d";

function MobileControl({
	label,
	icon,
	keyName,
}: {
	label: string;
	icon: string;
	keyName: ControlKey;
}) {
	const setPressed = (pressed: boolean) => {
		window.dispatchEvent(
			new CustomEvent("hall-mobile-control", {
				detail: { key: keyName, pressed },
			}),
		);
	};

	return (
		<button
			type="button"
			aria-label={label}
			className="pointer-events-auto flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-slate-950/75 text-2xl text-white shadow-lg backdrop-blur transition active:scale-95 active:bg-cyan-700/80 sm:h-16 sm:w-16"
			onPointerDown={(event) => {
				event.preventDefault();
				setPressed(true);
			}}
			onPointerUp={() => setPressed(false)}
			onPointerCancel={() => setPressed(false)}
			onPointerLeave={() => setPressed(false)}
		>
			<span aria-hidden="true">{icon}</span>
		</button>
	);
}

export default function HallCanvas() {
	const mainRef = useRef<HTMLElement>(null);
	const overviewControls = useRef<HallOverviewControls | null>(null);
	const [view, setView] = useState<HallView | null>(null);
	const [isPortrait, setIsPortrait] = useState(false);
	const [isFullscreen, setIsFullscreen] = useState(false);
	const walking = view === "walking";
	const inOverview =
		view === "to-overview" ||
		view === "overview" ||
		view === "changing-angle";
	const canToggle = walking || view === "overview";
	const ViewIcon = inOverview ? Footprints : ScanEye;

	useEffect(() => {
		const media = window.matchMedia("(orientation: portrait)");
		const updateOrientation = () => setIsPortrait(media.matches);
		updateOrientation();
		media.addEventListener("change", updateOrientation);
		return () => media.removeEventListener("change", updateOrientation);
	}, []);

	useEffect(() => {
		const updateFullscreen = () =>
			setIsFullscreen(document.fullscreenElement === mainRef.current);
		document.addEventListener("fullscreenchange", updateFullscreen);
		updateFullscreen();
		return () =>
			document.removeEventListener("fullscreenchange", updateFullscreen);
	}, []);

	const toggleFullscreen = async () => {
		try {
			if (document.fullscreenElement) {
				await document.exitFullscreen();
				return;
			}
			await mainRef.current?.requestFullscreen();
		} catch {
			// Fullscreen can be unavailable or blocked by the browser.
		}
	};

	const requestLandscape = async () => {
		try {
			if (!document.fullscreenElement)
				await mainRef.current?.requestFullscreen();
			const orientation = screen.orientation as ScreenOrientation & {
				lock?: (orientation: "landscape") => Promise<void>;
			};
			await orientation.lock?.("landscape");
		} catch {
			// Browsers only allow orientation locking after a user gesture.
			setIsPortrait(window.matchMedia("(orientation: portrait)").matches);
		}
	};

	return (
		<main
			ref={mainRef}
			className="relative h-[100dvh] w-full overflow-hidden bg-slate-950 portrait:min-h-[420px]"
		>
			{/* <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[calc(100%-8rem)] rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-white shadow-lg backdrop-blur sm:left-4 sm:top-4 sm:max-w-[calc(100%-1.5rem)] sm:px-4 sm:py-3">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
					OPEXN · Greybox
				</p>
				<h1 className="mt-1 text-lg font-bold sm:text-xl">
					Exhibition Hall
				</h1>
				<p className="mt-1 text-xs text-slate-300">
					60 m × 65 m · 43 stalls · double-click and drag to look
				</p>
			</div> */}

			<div className="absolute right-3 top-3 z-20 sm:right-4 sm:top-4">
				<button
					type="button"
					className="rounded-xl border border-white/25 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur sm:px-4 sm:py-3 lg:hidden"
					onClick={toggleFullscreen}
				>
					{isFullscreen ? "Exit full screen" : "Full screen"}
				</button>
			</div>

			{walking && (
				<div className="pointer-events-none absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-300 sm:bottom-4 sm:left-4">
					<span className="hidden lg:inline">
						Double-click to enable look mode, then drag · WASD /
						arrows to walk · Shift to run
					</span>
					<span className="lg:hidden">
						Drag to look · arrows to walk
					</span>
				</div>
			)}

			{!isPortrait && view && (
				<div className="absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 gap-2">
					<button
						type="button"
						onClick={() => overviewControls.current?.toggle()}
						disabled={!canToggle}
						aria-pressed={inOverview}
						className={overviewButtonClass}
					>
						<ViewIcon size={18} aria-hidden="true" />
						{inOverview ? "Back to walk" : "Hall overview"}
					</button>
					{inOverview && (
						<button
							type="button"
							onClick={() =>
								overviewControls.current?.changeAngle()
							}
							disabled={view !== "overview"}
							className={overviewButtonClass}
						>
							<RotateCw size={18} aria-hidden="true" />
							Change angle
						</button>
					)}
				</div>
			)}

			{!isPortrait && walking && (
				<div className="pointer-events-none absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-40 grid grid-cols-3 gap-2 sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:right-5 lg:hidden">
					<span />
					<MobileControl
						label="Move forward"
						icon="↑"
						keyName="arrowup"
					/>
					<span />
					<MobileControl label="Move left" icon="←" keyName="a" />
					<MobileControl
						label="Move backward"
						icon="↓"
						keyName="arrowdown"
					/>
					<MobileControl label="Move right" icon="→" keyName="d" />
				</div>
			)}

			{view !== null && isPortrait && (
				<div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 p-6 text-center text-white">
					<div className="pointer-events-auto max-w-sm rounded-2xl border border-cyan-300/30 bg-slate-900 p-6 shadow-2xl">
						<div className="mb-3 text-4xl" aria-hidden="true">
							↔
						</div>
						<h2 className="text-xl font-bold">
							Rotate your device
						</h2>
						<p className="mt-2 text-sm text-slate-300">
							This hall is designed for landscape mode. Rotate
							your device for the best view and controls.
						</p>
						<button
							type="button"
							className="mt-5 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950"
							onClick={requestLandscape}
						>
							Switch to landscape
						</button>
					</div>
				</div>
			)}
			{walking && <StallInteractionOverlay />}

			<Canvas
				camera={hallCamera}
				dpr={[1, 1.5]}
				gl={{ antialias: true, powerPreference: "high-performance" }}
				shadows={false}
				style={{ touchAction: "none" }}
			>
				<Suspense fallback={null}>
					<HallScene
						layout={hallLayout}
						walking={walking}
						overviewControls={overviewControls}
						onViewChange={setView}
					/>
				</Suspense>
			</Canvas>
		</main>
	);
}
