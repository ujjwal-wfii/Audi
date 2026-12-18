"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { computeOverviewPose, type HallBounds } from "./overviewPose";
import { useOverviewStore } from "./overviewStore";

const OVERVIEW_FOV = 40;
const ENTER_SECONDS = 2.2;
const PRESET_SECONDS = 2.4;
const RETURN_SECONDS = 2.2;
const RESIZE_SECONDS = 0.35;

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

type Snapshot = { position: THREE.Vector3; quaternion: THREE.Quaternion; fov: number; near: number; far: number };
type Anim = {
	t: number;
	duration: number;
	fromP: THREE.Vector3;
	fromQ: THREE.Quaternion;
	fromFov: number;
	toP: THREE.Vector3;
	toQ: THREE.Quaternion;
	toFov: number;
};

/**
 * Owns the camera while the overview is active. While mode !== "walk" the PlayerController
 * must not write the camera (it checks the same store). Renders nothing.
 */
export default function OverviewCamera({
	bounds,
}: {
	bounds: HallBounds;
}) {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const size = useThree((s) => s.size);
	const mode = useOverviewStore((s) => s.mode);
	const preset = useOverviewStore((s) => s.preset);

	const walkPose = useRef<Snapshot | null>(null);
	const anim = useRef<Anim | null>(null);
	const prevMode = useRef(mode);
	const prevPreset = useRef(preset);

	const startFlight = (toP: THREE.Vector3, toQ: THREE.Quaternion, toFov: number, duration: number) => {
		anim.current = {
			t: 0,
			duration,
			fromP: camera.position.clone(),
			fromQ: camera.quaternion.clone(),
			fromFov: camera.fov,
			toP: toP.clone(),
			toQ: toQ.clone(),
			toFov,
		};
	};

	const poseFor = (id: typeof preset) =>
		computeOverviewPose(bounds, id, {
			fovDeg: OVERVIEW_FOV,
			aspect: size.width / size.height,
			margin: size.width / size.height < 1 ? 0.12 : 0.08, // more room for the bar on portrait phones
		});

	// Mode / preset changes
	// R3F owns this mutable Three.js camera; imperative mutation drives the transition.
	// eslint-disable-next-line react-hooks/immutability
	useEffect(() => {
		const prev = prevMode.current;
		const presetChanged = prevPreset.current !== preset;
		prevMode.current = mode;
		prevPreset.current = preset;

		if (mode === "overview") {
			if (prev === "walk") {
				// Remember exactly where the visitor was looking from.
				walkPose.current = {
					position: camera.position.clone(),
					quaternion: camera.quaternion.clone(),
					fov: camera.fov,
					near: camera.near,
					far: camera.far,
				};
			}
			const pose = poseFor(preset);
			const snap = walkPose.current;
			// eslint-disable-next-line react-hooks/immutability
			camera.far = Math.max(snap?.far ?? camera.far, pose.distance + bounds.height + 50);
			startFlight(pose.position, pose.quaternion, pose.fov, prev === "walk" ? ENTER_SECONDS : presetChanged ? PRESET_SECONDS : ENTER_SECONDS);
		} else if (mode === "returning") {
			const snap = walkPose.current;
			if (!snap) {
				useOverviewStore.getState().finishReturn();
				return;
			}
			startFlight(snap.position, snap.quaternion, snap.fov, RETURN_SECONDS);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [mode, preset]);

	// Re-fit the current view when the screen size or orientation changes.
	useEffect(() => {
		if (useOverviewStore.getState().mode !== "overview") return;
		const pose = poseFor(useOverviewStore.getState().preset);
		startFlight(pose.position, pose.quaternion, pose.fov, RESIZE_SECONDS);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [size.width, size.height]);

	// Keyboard: O toggles the overview.
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const t = e.target as HTMLElement | null;
			if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
			const store = useOverviewStore.getState();
			if (e.key.toLowerCase() === "o") {
				store.toggle();
				return;
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	// eslint-disable-next-line react-hooks/immutability
	useFrame((_, rawDelta) => {
		const a = anim.current;
		if (a) {
			a.t = Math.min(1, a.t + Math.min(rawDelta, 0.05) / a.duration);
			const k = ease(a.t);
			camera.position.lerpVectors(a.fromP, a.toP, k);
			camera.quaternion.copy(a.fromQ).slerp(a.toQ, k);
			// eslint-disable-next-line react-hooks/immutability
			camera.fov = THREE.MathUtils.lerp(a.fromFov, a.toFov, k);
			camera.updateProjectionMatrix();

			if (a.t >= 1) {
				anim.current = null;
				if (useOverviewStore.getState().mode === "returning") {
					const snap = walkPose.current;
					if (snap) {
						camera.position.copy(snap.position);
						camera.quaternion.copy(snap.quaternion);
						camera.fov = snap.fov;
						camera.near = snap.near;
						camera.far = snap.far;
						camera.updateProjectionMatrix();
					}
					useOverviewStore.getState().finishReturn();
				}
			}
		}
	});

	return null;
}
