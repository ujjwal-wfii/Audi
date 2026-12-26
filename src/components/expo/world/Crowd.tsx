// "use client";

// import { useAnimations, useGLTF } from "@react-three/drei";
// import { useFrame } from "@react-three/fiber";
// import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
// import * as THREE from "three";
// import { SkeletonUtils } from "three-stdlib";
// import type { CollisionRect } from "@/lib/expo/collision/modelCollisions";
// import { circleHitsRect } from "@/lib/expo/collision/modelCollisions";
// import { ModelCollisionContext } from "./ModelCollisionContext";

// const WALKER_URL = "/models/characters/walker-s.glb";
// const WALKER_ALT_URL = "/models/characters/walker-s.glb";
// const TALK_URL = "/models/characters/talk.glb";
// const CHARACTER_HEIGHT = 0.003;
// const CHARACTER_RADIUS = 0.34;
// const WALKER_COUNT = 30;

// useGLTF.preload(WALKER_URL);
// useGLTF.preload(WALKER_ALT_URL);
// useGLTF.preload(TALK_URL);

// type HallRect = CollisionRect;
// type AnimationMode = "Walk" | "Talk";

// class AgentRegistry {
// 	private readonly positions = new Map<number, THREE.Vector3>();

// 	register(index: number, position: THREE.Vector3) {
// 		this.positions.set(index, position);
// 	}

// 	unregister(index: number, position: THREE.Vector3) {
// 		if (this.positions.get(index) === position)
// 			this.positions.delete(index);
// 	}

// 	isTooClose(x: number, z: number, index: number, radius: number) {
// 		for (const [otherIndex, position] of this.positions) {
// 			if (
// 				otherIndex !== index &&
// 				Math.hypot(x - position.x, z - position.z) <
// 					radius + CHARACTER_RADIUS
// 			) {
// 				return true;
// 			}
// 		}
// 		return false;
// 	}
// }

// type WalkerProps = {
// 	index: number;
// 	agents: AgentRegistry;
// 	bounds: HallRect;
// 	obstacles: HallRect[];
// 	modelUrl: string;
// 	speed: number;
// 	scale: number;
// };

// function Walker({
// 	index,
// 	agents,
// 	bounds,
// 	obstacles,
// 	modelUrl,
// 	speed,
// 	scale,
// }: WalkerProps) {
// 	const group = useRef<THREE.Group>(null);
// 	const modelCollision = useContext(ModelCollisionContext);
// 	const body = useGLTF(modelUrl);
// 	const talk = useGLTF(TALK_URL);
// 	const model = useMemo(() => {
// 		const clone = SkeletonUtils.clone(body.scene);
// 		const bounds = new THREE.Box3().setFromObject(clone);
// 		const size = bounds.getSize(new THREE.Vector3());
// 		const center = bounds.getCenter(new THREE.Vector3());
// 		clone.position.set(-center.x, -bounds.min.y, -center.z);

// 		const normalized = new THREE.Group();
// 		normalized.add(clone);
// 		normalized.scale.setScalar(CHARACTER_HEIGHT / size.y);
// 		return normalized;
// 	}, [body.scene]);
// 	const clips = useMemo(() => {
// 		const walk = body.animations[0]?.clone();
// 		const talkClip = talk.animations[0]?.clone();
// 		const animations: THREE.AnimationClip[] = [];
// 		if (walk) {
// 			walk.name = "Walk";
// 			animations.push(walk);
// 		}
// 		if (talkClip) {
// 			talkClip.name = "Talk";
// 			animations.push(talkClip);
// 		}
// 		return animations;
// 	}, [body.animations, talk.animations]);
// 	const { actions } = useAnimations(clips, group);
// 	const state = useRef({
// 		target: new THREE.Vector3(),
// 		wait: 0,
// 		mode: "Walk" as AnimationMode,
// 	});
// 	const radius = CHARACTER_RADIUS * scale;

// 	const isBlocked = useCallback(
// 		(x: number, z: number) => {
// 			if (
// 				x < bounds.minX + radius ||
// 				x > bounds.maxX - radius ||
// 				z < bounds.minZ + radius ||
// 				z > bounds.maxZ - radius
// 			) {
// 				return true;
// 			}
// 			if (
// 				obstacles.some((rect) => circleHitsRect(x, z, radius, rect)) ||
// 				modelCollision?.intersectsCircle(x, z, radius)
// 			) {
// 				return true;
// 			}
// 			return agents.isTooClose(x, z, index, radius);
// 		},
// 		[bounds, radius, obstacles, modelCollision, agents, index],
// 	);

// 	const pathBlocked = useCallback(
// 		(from: THREE.Vector3, to: THREE.Vector3) => {
// 			const distance = Math.hypot(to.x - from.x, to.z - from.z);
// 			const steps = Math.max(1, Math.ceil(distance / (radius * 0.6)));
// 			for (let step = 1; step <= steps; step++) {
// 				const t = step / steps;
// 				if (
// 					isBlocked(
// 						from.x + (to.x - from.x) * t,
// 						from.z + (to.z - from.z) * t,
// 					)
// 				) {
// 					return true;
// 				}
// 			}
// 			return false;
// 		},
// 		[isBlocked, radius],
// 	);

// 	const pickTarget = useCallback(
// 		(from?: THREE.Vector3) => {
// 			for (let attempt = 0; attempt < 40; attempt++) {
// 				const target = new THREE.Vector3(
// 					THREE.MathUtils.randFloat(
// 						bounds.minX + radius,
// 						bounds.maxX - radius,
// 					),
// 					0,
// 					THREE.MathUtils.randFloat(
// 						bounds.minZ + radius,
// 						bounds.maxZ - radius,
// 					),
// 				);
// 				if (
// 					!isBlocked(target.x, target.z) &&
// 					(!from || !pathBlocked(from, target))
// 				) {
// 					return target;
// 				}
// 			}
// 			return from?.clone() ?? new THREE.Vector3(0, 0, 0);
// 		},
// 		[bounds, isBlocked, pathBlocked, radius],
// 	);

// 	const play = (mode: AnimationMode) => {
// 		if (state.current.mode === mode) return;
// 		actions[mode]?.reset().fadeIn(0.3).play();
// 		actions[state.current.mode]?.fadeOut(0.3);
// 		state.current.mode = mode;
// 	};

// 	useEffect(() => {
// 		const walker = group.current;
// 		if (!walker) return;
// 		const start = pickTarget();
// 		walker.position.copy(start);
// 		agents.register(index, walker.position);
// 		state.current.target = pickTarget(start);

// 		const walk = actions.Walk;
// 		if (walk) {
// 			walk.setLoop(THREE.LoopRepeat, Infinity);
// 			walk.setEffectiveTimeScale(0.9 + Math.random() * 0.2);
// 			walk.play();
// 		}
// 		actions.Talk?.setLoop(THREE.LoopRepeat, Infinity);

// 		return () => {
// 			agents.unregister(index, walker.position);
// 		};
// 	}, [actions, agents, index, pickTarget]);

// 	useFrame((_, rawDelta) => {
// 		const walker = group.current;
// 		const current = state.current;
// 		if (!walker) return;

// 		const delta = Math.min(rawDelta, 0.05);
// 		if (current.wait > 0) {
// 			current.wait -= delta;
// 			play("Talk");
// 			return;
// 		}
// 		play("Walk");

// 		const direction = current.target.clone().sub(walker.position);
// 		direction.y = 0;
// 		if (direction.length() < 0.3) {
// 			current.wait = 1.5 + Math.random() * 3;
// 			current.target = pickTarget(walker.position);
// 			return;
// 		}

// 		direction.normalize();
// 		const nextX = walker.position.x + direction.x * speed * delta;
// 		const nextZ = walker.position.z + direction.z * speed * delta;
// 		if (isBlocked(nextX, nextZ)) {
// 			current.target = pickTarget(walker.position);
// 			return;
// 		}

// 		walker.position.x = nextX;
// 		walker.position.z = nextZ;
// 		const angle = Math.atan2(direction.x, direction.z) - walker.rotation.y;
// 		walker.rotation.y +=
// 			Math.atan2(Math.sin(angle), Math.cos(angle)) *
// 			Math.min(1, delta * 6);
// 	});

// 	return (
// 		<group ref={group} scale={scale}>
// 			<primitive object={model} />
// 		</group>
// 	);
// }

// export default function Crowd({
// 	bounds,
// 	obstacles,
// 	count = WALKER_COUNT,
// }: {
// 	bounds: HallRect;
// 	obstacles: HallRect[];
// 	count?: number;
// }) {
// 	const agents = useMemo(() => new AgentRegistry(), []);
// 	const walkers = useMemo(
// 		() =>
// 			Array.from({ length: count }, (_, index) => ({
// 				modelUrl: index % 2 === 0 ? WALKER_URL : WALKER_ALT_URL,
// 				speed: 0.8 + ((index * 0.6180339) % 1) * 0.6,
// 				scale: 0.9 + ((index * 0.7548776) % 1) * 0.2,
// 			})),
// 		[count],
// 	);

// 	return (
// 		<>
// 			{walkers.map((walker, index) => (
// 				<Walker
// 					key={index}
// 					index={index}
// 					agents={agents}
// 					bounds={bounds}
// 					obstacles={obstacles}
// 					{...walker}
// 				/>
// 			))}
// 		</>
// 	);
// }

"use client";

import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
} from "react";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";
import type { CollisionRect } from "@/lib/expo/collision/modelCollisions";
import { circleHitsRect } from "@/lib/expo/collision/modelCollisions";
import { ModelCollisionContext } from "./ModelCollisionContext";

const WALKER_URL_1 = "/models/characters/walker-s.glb";
const WALKER_URL_2 = "/models/characters/walker-s.glb";
const TALK_URL = "/models/characters/talk.glb";

// Kept from the original. It depends on how the GLB was exported.
const CHARACTER_HEIGHT = 0.003;
const CHARACTER_RADIUS = 0.34;
const WALKER_COUNT = 12;
// The walking speed (units/s) at which the walk clip plays at 1x.
const WALK_CLIP_SPEED = 1.1;
const ARRIVE_DISTANCE = 0.3;
const CHAT_DISTANCE = 1.6;

type GarmentSlot = "top" | "bottom" | "shoes";

type Outfit = {
	/** Point this at another GLB to use a different character model. */
	url: string;
	/** Omit a slot (or all of them) to keep the model's own colour. */
	colors?: Partial<Record<GarmentSlot, string>>;
};

const OUTFITS: Outfit[] = [
	// { url: WALKER_URL_1 },
	{
		url: WALKER_URL_1,
		colors: { top: "#1f3a5f", bottom: "#2b2b2b", shoes: "#111111" },
	},
	{
		url: WALKER_URL_2,
		colors: { top: "#f2f2f2", bottom: "#3b4a6b", shoes: "#5a3a22" },
	},
	{
		url: WALKER_URL_1,
		colors: { top: "#8c2f39", bottom: "#1e1e24", shoes: "#222222" },
	},
	{
		url: WALKER_URL_2,
		colors: { top: "#2f6b4f", bottom: "#c2b280", shoes: "#4a3728" },
	},
	{
		url: WALKER_URL_1,
		colors: { top: "#d98e04", bottom: "#33415c", shoes: "#eeeeee" },
	},
	{
		url: WALKER_URL_2,
		colors: { top: "#6d597a", bottom: "#474747", shoes: "#161616" },
	},
];

// Matched against material names first, then mesh names.
const PROTECTED_PARTS =
	/skin|face|head|hair|eye|teeth|tongue|lash|brow|mouth|lip/i;
const GARMENT_PATTERNS: [GarmentSlot, RegExp][] = [
	["shoes", /shoe|sneaker|boot|footwear/i],
	["bottom", /pant|trouser|jean|short|skirt|bottom|lower|leg/i],
	["top", /shirt|top|jacket|hoodie|sweater|blazer|suit|torso|upper/i],
];

for (const url of new Set([...OUTFITS.map((outfit) => outfit.url), TALK_URL])) {
	useGLTF.preload(url);
}

// One tinted copy per source material and colour, shared by all walkers.
const tintCache = new WeakMap<THREE.Material, Map<string, THREE.Material>>();
const reportedUrls = new Set<string>();

function garmentSlot(name: string): GarmentSlot | null | undefined {
	if (PROTECTED_PARTS.test(name)) return null;
	return GARMENT_PATTERNS.find(([, pattern]) => pattern.test(name))?.[0];
}

function tinted(source: THREE.Material, color: string) {
	let byColor = tintCache.get(source);
	if (!byColor) {
		byColor = new Map();
		tintCache.set(source, byColor);
	}
	let material = byColor.get(color);
	if (!material) {
		material = source.clone();
		// Note: this multiplies with the texture, if the material has one.
		(material as THREE.MeshStandardMaterial).color?.set(color);
		byColor.set(color, material);
	}
	return material;
}

function applyOutfit(root: THREE.Object3D, outfit: Outfit) {
	const colors = outfit.colors;
	if (!colors) return;
	let matched = false;
	const names: string[] = [];

	root.traverse((object) => {
		const mesh = object as THREE.Mesh;
		if (!mesh.isMesh) return;
		const recolor = (material: THREE.Material) => {
			names.push(`${mesh.name} / ${material.name}`);
			let slot = garmentSlot(material.name);
			if (slot === undefined) slot = garmentSlot(mesh.name);
			const color = slot ? colors[slot] : undefined;
			if (!color) return material;
			matched = true;
			return tinted(material, color);
		};
		mesh.material = Array.isArray(mesh.material)
			? mesh.material.map(recolor)
			: recolor(mesh.material);
	});

	if (
		!matched &&
		process.env.NODE_ENV !== "production" &&
		!reportedUrls.has(outfit.url)
	) {
		reportedUrls.add(outfit.url);
		console.warn(
			`[Crowd] No clothing matched in ${outfit.url}. Mesh / material names:`,
			names,
		);
	}
}

type HallRect = CollisionRect;
type AnimationMode = "Walk" | "Talk";
type Agent = { position: THREE.Vector3; radius: number };

class AgentRegistry {
	private readonly agents = new Map<number, Agent>();

	register(index: number, position: THREE.Vector3, radius: number) {
		this.agents.set(index, { position, radius });
	}

	unregister(index: number, position: THREE.Vector3) {
		if (this.agents.get(index)?.position === position)
			this.agents.delete(index);
	}

	/**
	 * True if (x, z) overlaps another walker. When `from` is given, moves that
	 * increase the gap are allowed, so overlapping walkers can separate.
	 */
	isTooClose(
		x: number,
		z: number,
		index: number,
		radius: number,
		from?: THREE.Vector3,
	) {
		for (const [otherIndex, other] of this.agents) {
			if (otherIndex === index) continue;
			const { position } = other;
			const next = Math.hypot(x - position.x, z - position.z);
			if (next >= radius + other.radius) continue;
			if (
				from &&
				next > Math.hypot(from.x - position.x, from.z - position.z)
			)
				continue;
			return true;
		}
		return false;
	}

	nearest(from: THREE.Vector3, index: number, maxDistance: number) {
		let best: THREE.Vector3 | null = null;
		let bestDistance = maxDistance;
		for (const [otherIndex, { position }] of this.agents) {
			if (otherIndex === index) continue;
			const distance = Math.hypot(
				from.x - position.x,
				from.z - position.z,
			);
			if (distance < bestDistance) {
				best = position;
				bestDistance = distance;
			}
		}
		return best;
	}
}

function turnTowards(
	object: THREE.Object3D,
	x: number,
	z: number,
	delta: number,
) {
	const angle = Math.atan2(x, z) - object.rotation.y;
	object.rotation.y +=
		Math.atan2(Math.sin(angle), Math.cos(angle)) *
		(1 - Math.exp(-6 * delta));
}

type WalkerProps = {
	index: number;
	agents: AgentRegistry;
	bounds: HallRect;
	obstacles: HallRect[];
	outfit: Outfit;
	speed: number;
	scale: number;
};

function Walker({
	index,
	agents,
	bounds,
	obstacles,
	outfit,
	speed,
	scale,
}: WalkerProps) {
	const group = useRef<THREE.Group>(null);
	const modelCollision = useContext(ModelCollisionContext);
	const body = useGLTF(outfit.url);
	const talk = useGLTF(TALK_URL);
	const model = useMemo(() => {
		const clone = SkeletonUtils.clone(body.scene);
		applyOutfit(clone, outfit);
		const box = new THREE.Box3().setFromObject(clone);
		const size = box.getSize(new THREE.Vector3());
		const center = box.getCenter(new THREE.Vector3());
		clone.position.set(-center.x, -box.min.y, -center.z);

		const normalized = new THREE.Group();
		normalized.add(clone);
		normalized.scale.setScalar(CHARACTER_HEIGHT / size.y);
		return normalized;
	}, [body.scene, outfit]);
	const clips = useMemo(() => {
		const walk = body.animations[0]?.clone();
		const talkClip = talk.animations[0]?.clone();
		const animations: THREE.AnimationClip[] = [];
		if (walk) {
			walk.name = "Walk";
			animations.push(walk);
		}
		if (talkClip) {
			talkClip.name = "Talk";
			animations.push(talkClip);
		}
		return animations;
	}, [body.animations, talk.animations]);
	const { actions } = useAnimations(clips, group);
	const state = useRef({
		target: new THREE.Vector3(),
		wait: 0,
		mode: "Walk" as AnimationMode,
	});
	const radius = CHARACTER_RADIUS * scale;

	// Walls and furniture only. Other walkers move, so they are checked per step.
	const isSolid = useCallback(
		(x: number, z: number) =>
			x < bounds.minX + radius ||
			x > bounds.maxX - radius ||
			z < bounds.minZ + radius ||
			z > bounds.maxZ - radius ||
			obstacles.some((rect) => circleHitsRect(x, z, radius, rect)) ||
			Boolean(modelCollision?.intersectsCircle(x, z, radius)),
		[bounds, radius, obstacles, modelCollision],
	);

	const pathBlocked = useCallback(
		(from: THREE.Vector3, to: THREE.Vector3) => {
			const distance = Math.hypot(to.x - from.x, to.z - from.z);
			const steps = Math.max(1, Math.ceil(distance / (radius * 0.6)));
			for (let step = 1; step <= steps; step++) {
				const t = step / steps;
				if (
					isSolid(
						from.x + (to.x - from.x) * t,
						from.z + (to.z - from.z) * t,
					)
				) {
					return true;
				}
			}
			return false;
		},
		[isSolid, radius],
	);

	const pickTarget = useCallback(
		(from?: THREE.Vector3) => {
			for (let attempt = 0; attempt < 40; attempt++) {
				const target = new THREE.Vector3(
					THREE.MathUtils.randFloat(
						bounds.minX + radius,
						bounds.maxX - radius,
					),
					0,
					THREE.MathUtils.randFloat(
						bounds.minZ + radius,
						bounds.maxZ - radius,
					),
				);
				if (
					!isSolid(target.x, target.z) &&
					!agents.isTooClose(target.x, target.z, index, radius) &&
					(!from || !pathBlocked(from, target))
				) {
					return target;
				}
			}
			return from?.clone() ?? new THREE.Vector3();
		},
		[bounds, radius, isSolid, pathBlocked, agents, index],
	);

	// Lets the spawn effect use the latest pickTarget without re-running, so a
	// parent re-render with new arrays does not teleport everyone.
	const pickTargetRef = useRef(pickTarget);
	useLayoutEffect(() => {
		pickTargetRef.current = pickTarget;
	}, [pickTarget]);

	useEffect(() => {
		const walker = group.current;
		if (!walker) return;
		const start = pickTargetRef.current();
		walker.position.copy(start);
		agents.register(index, walker.position, radius);
		state.current.target.copy(pickTargetRef.current(start));

		return () => {
			agents.unregister(index, walker.position);
		};
	}, [agents, index, radius]);

	useEffect(() => {
		const walk = actions.Walk;
		if (walk) {
			walk.setLoop(THREE.LoopRepeat, Infinity);
			walk.setEffectiveTimeScale(speed / WALK_CLIP_SPEED);
			// Start at a random phase so the crowd does not march in step.
			walk.reset().play();
			walk.time = Math.random() * walk.getClip().duration;
		}
		actions.Talk?.setLoop(THREE.LoopRepeat, Infinity);
		state.current.mode = "Walk";
		state.current.wait = 0;
	}, [actions, speed]);

	const play = (mode: AnimationMode) => {
		if (state.current.mode === mode) return;
		actions[state.current.mode]?.fadeOut(0.3);
		actions[mode]?.reset().fadeIn(0.3).play();
		state.current.mode = mode;
	};

	useFrame((_, rawDelta) => {
		const walker = group.current;
		const current = state.current;
		if (!walker) return;

		const delta = Math.min(rawDelta, 0.05);
		if (current.wait > 0) {
			current.wait -= delta;
			play("Talk");
			// Face whoever is closest while talking.
			const other = agents.nearest(walker.position, index, CHAT_DISTANCE);
			if (other) {
				turnTowards(
					walker,
					other.x - walker.position.x,
					other.z - walker.position.z,
					delta,
				);
			}
			return;
		}
		play("Walk");

		const dx = current.target.x - walker.position.x;
		const dz = current.target.z - walker.position.z;
		const distance = Math.hypot(dx, dz);
		if (distance < ARRIVE_DISTANCE) {
			current.wait = 1.5 + Math.random() * 3;
			current.target.copy(pickTarget(walker.position));
			return;
		}

		const nextX = walker.position.x + (dx / distance) * speed * delta;
		const nextZ = walker.position.z + (dz / distance) * speed * delta;
		if (
			isSolid(nextX, nextZ) ||
			agents.isTooClose(nextX, nextZ, index, radius, walker.position)
		) {
			current.target.copy(pickTarget(walker.position));
			return;
		}

		walker.position.x = nextX;
		walker.position.z = nextZ;
		turnTowards(walker, dx, dz, delta);
	});

	return (
		<group ref={group} scale={scale}>
			<primitive object={model} />
		</group>
	);
}

export default function Crowd({
	bounds,
	obstacles,
	count = WALKER_COUNT,
}: {
	bounds: HallRect;
	obstacles: HallRect[];
	count?: number;
}) {
	const agents = useMemo(() => new AgentRegistry(), []);
	const walkers = useMemo(
		() =>
			Array.from({ length: count }, (_, index) => ({
				outfit: OUTFITS[index % OUTFITS.length],
				speed: 0.8 + ((index * 0.6180339) % 1) * 0.6,
				scale: 0.9 + ((index * 0.7548776) % 1) * 0.2,
			})),
		[count],
	);

	return (
		<>
			{walkers.map((walker, index) => (
				<Walker
					key={index}
					index={index}
					agents={agents}
					bounds={bounds}
					obstacles={obstacles}
					{...walker}
				/>
			))}
		</>
	);
}
