"use client";

import type { CSSProperties } from "react";
import { OVERVIEW_PRESETS } from "./overviewPose";
import { useOverviewStore } from "./overviewStore";

const pill: CSSProperties = {
	background: "rgba(30,33,48,0.92)",
	color: "#fff",
	borderRadius: 12,
	boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
	font: "600 14px system-ui, sans-serif",
};

const button = (active: boolean): CSSProperties => ({
	minHeight: 44, // comfortable touch target
	minWidth: 44,
	padding: "0 14px",
	border: 0,
	borderRadius: 10,
	cursor: "pointer",
	font: "inherit",
	color: active ? "#0f172a" : "#fff",
	background: active ? "#5eead4" : "transparent",
	touchAction: "manipulation",
});

/** Place this OUTSIDE the <Canvas>. Hide the joystick / look area while mode !== "walk". */
export default function OverviewControls() {
	const mode = useOverviewStore((s) => s.mode);
	const preset = useOverviewStore((s) => s.preset);
	const { enter, setPreset, exit } = useOverviewStore.getState();
	const currentIndex = OVERVIEW_PRESETS.findIndex((view) => view.id === preset);
	const nextPreset = OVERVIEW_PRESETS[(currentIndex + 1) % OVERVIEW_PRESETS.length];

	if (mode === "walk") {
		return (
			<div
				style={{
					position: "fixed",
					top: "calc(env(safe-area-inset-top, 0px) + 12px)",
					left: "calc(env(safe-area-inset-left, 0px) + 12px)",
					zIndex: 20,
				}}
			>
				<button
					type="button"
					aria-label="Open hall overview"
					onClick={() => enter()}
					style={{
						...pill,
						...button(false),
						padding: "0 16px",
						color: "#f8fafc",
						background:
							"linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.1)), rgba(15,23,42,0.42)",
						border: "1px solid rgba(255,255,255,0.38)",
						backdropFilter: "blur(16px) saturate(160%)",
						WebkitBackdropFilter: "blur(16px) saturate(160%)",
						boxShadow:
							"0 8px 24px rgba(15,23,42,0.22), inset 0 1px 0 rgba(255,255,255,0.3)",
					}}
				>
					Hall Overview
				</button>
			</div>
		);
	}

	return (
		<div
			role="toolbar"
			aria-label="Hall overview controls"
			style={{
				position: "fixed",
				left: 0,
				right: 0,
				bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
				display: "flex",
				justifyContent: "center",
				padding: "0 8px",
				zIndex: 20,
				pointerEvents: "none",
			}}
		>
			<div
				style={{
					...pill,
					display: "flex",
					flexWrap: "wrap",
					justifyContent: "center",
					gap: 4,
					padding: 6,
					maxWidth: "100%",
					pointerEvents: "auto",
				}}
			>
				<button
					type="button"
					aria-label={`Change camera angle to ${nextPreset.label}`}
					disabled={mode === "returning"}
					onClick={() => setPreset(nextPreset.id)}
					style={{
						...button(false),
						background: "#0f766e",
						opacity: mode === "returning" ? 0.6 : 1,
					}}
				>
					Change angle
				</button>
				<button
					type="button"
					onClick={() => exit()}
					disabled={mode === "returning"}
					style={{ ...button(false), background: "#334155", opacity: mode === "returning" ? 0.6 : 1 }}
				>
					Return to walking
				</button>
			</div>
		</div>
	);
}
