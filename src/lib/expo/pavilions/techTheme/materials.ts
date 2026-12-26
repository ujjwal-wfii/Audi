import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { TECH_COLORS } from "./techConfig";

/** spread onto a <meshBasicMaterial> to make a glow decal (fake light, no real light) */
export const ADDITIVE = {
	transparent: true,
	blending: THREE.AdditiveBlending,
	depthWrite: false,
	toneMapped: false,
} as const;

export function createTechMaterials() {
	const std = (
		color: number,
		roughness: number,
		metalness = 0,
		extra: THREE.MeshStandardMaterialParameters = {},
	) =>
		new THREE.MeshStandardMaterial({
			color,
			roughness,
			metalness,
			...extra,
		});

	return {
		wall: std(TECH_COLORS.wall, 0.7, 0.08),
		white: std(TECH_COLORS.white, 0.35, 0.05),
		deskTop: std(0xffffff, 0.25),
		greyFloor: std(TECH_COLORS.floor, 0.88),
		wood: std(TECH_COLORS.wood, 0.58),
		coral: std(TECH_COLORS.coral, 0.82, 0, { side: THREE.DoubleSide }),
		silver: std(TECH_COLORS.silver, 0.3, 0.85),
		darkMetal: std(0x1e293b, 0.4, 0.6),
		screenFrame: std(0x0f172a, 0.35, 0.5),
		tablet: std(0x0f172a, 0.3),
		posterFrame: std(0xe2e8f0, 0.4),
		productDark: std(0x334155, 0.35),
		productLight: std(0x94a3b8, 0.35),
		glass: std(0xe0f2fe, 0.1, 0.2, {
			transparent: true,
			opacity: 0.22,
			depthWrite: false,
		}),
		cyan: new THREE.MeshStandardMaterial({
			color: TECH_COLORS.cyan,
			emissive: TECH_COLORS.cyan,
			emissiveIntensity: 1.5,
			roughness: 0.2,
		}),
		warm: new THREE.MeshStandardMaterial({
			color: TECH_COLORS.warm,
			emissive: TECH_COLORS.warm,
			emissiveIntensity: 1.2,
		}),
		lens: new THREE.MeshBasicMaterial({ color: 0xffffff }),
	};
}

export type TechMaterials = ReturnType<typeof createTechMaterials>;

export function useTechMaterials(): TechMaterials {
	const mats = useMemo(createTechMaterials, []);
	useEffect(
		() => () => Object.values(mats).forEach((m) => m.dispose()),
		[mats],
	);
	return mats;
}
