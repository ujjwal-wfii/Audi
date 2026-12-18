import * as THREE from "three";
import { computeOverviewPose, HallBounds, OverviewPose } from "./overviewPose";

export type CameraState = {
	position: THREE.Vector3;
	quaternion: THREE.Quaternion;
	fov: number;
};

/** A timed motion. `sample` writes the camera state for t in [0,1]. */
export type Track = {
	duration: number;
	sample: (t: number, out: CameraState) => void;
};

const easeInOutCubic = (t: number) =>
	t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

const _m = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);

export const readState = (camera: THREE.PerspectiveCamera): CameraState => ({
	position: camera.position.clone(),
	quaternion: camera.quaternion.clone(),
	fov: camera.fov,
});

export const stateFromPose = (p: OverviewPose): CameraState => ({
	position: p.position.clone(),
	quaternion: p.quaternion.clone(),
	fov: p.fov,
});

function lookState(
	position: THREE.Vector3,
	target: THREE.Vector3,
	fov: number,
): CameraState {
	return {
		position: position.clone(),
		quaternion: new THREE.Quaternion().setFromRotationMatrix(
			_m.lookAt(position, target, UP),
		),
		fov,
	};
}

/** Smooth A -> B move. Duration scales with distance and rotation. */
export function transitionTrack(from: CameraState, to: CameraState): Track {
	const dist = from.position.distanceTo(to.position);
	const angle = from.quaternion.angleTo(to.quaternion);
	const duration = THREE.MathUtils.clamp(
		1.2 + dist * 0.06 + angle * 0.6,
		1.8,
		4,
	);
	return {
		duration,
		sample(t, out) {
			const e = easeInOutCubic(t);
			out.position.lerpVectors(from.position, to.position, e);
			out.quaternion.slerpQuaternions(from.quaternion, to.quaternion, e);
			out.fov = THREE.MathUtils.lerp(from.fov, to.fov, e);
		},
	};
}

/**
 * Drone shot: current view -> glide to the entrance wall -> orbit the hall
 * through each wall midpoint, staying below the roof, then return to the entrance.
 */
export function buildOverviewSequence(
	bounds: HallBounds,
	current: CameraState,
	opts: { fovDeg: number; aspect: number; contentHeight?: number },
): Track[] {
	const order = ["entrance", "left", "back", "right"] as const;
	const poses = order.map((id) => computeOverviewPose(bounds, id, opts));
	const target = poses[0].target;
	const fov = Math.max(...poses.map((p) => p.fov));

	// Closed loop through the four wall midpoints.
	const curve = new THREE.CatmullRomCurve3(
		poses.map((p) => p.position.clone()),
		true,
		"centripetal",
	);
	const tourDuration = THREE.MathUtils.clamp(curve.getLength() / 5, 8, 30); // ~5 m/s

	const start = lookState(poses[0].position, target, fov);

	const tour: Track = {
		duration: tourDuration,
		sample(t, out) {
			curve.getPointAt(easeInOutSine(t) % 1, out.position);
			out.quaternion.setFromRotationMatrix(
				_m.lookAt(out.position, target, UP),
			);
			out.fov = fov;
		},
	};

	return [transitionTrack(current, start), tour];
}

/** Plays tracks one after another onto a camera. Call update() every frame. */
export class CameraAnimator {
	private queue: Track[] = [];
	private current: Track | null = null;
	private elapsed = 0;
	private onDone?: () => void;
	private out: CameraState = {
		position: new THREE.Vector3(),
		quaternion: new THREE.Quaternion(),
		fov: 50,
	};

	get active() {
		return this.current !== null;
	}

	play(tracks: Track[], onDone?: () => void) {
		this.queue = [...tracks];
		this.onDone = onDone;
		this.next();
	}

	flyTo(
		camera: THREE.PerspectiveCamera,
		pose: OverviewPose,
		onDone?: () => void,
	) {
		this.play(
			[transitionTrack(readState(camera), stateFromPose(pose))],
			onDone,
		);
	}

	/** Call when the user clicks anything else, or leaves overview mode. */
	cancel() {
		this.queue = [];
		this.current = null;
		this.onDone = undefined;
	}

	private next() {
		this.current = this.queue.shift() ?? null;
		this.elapsed = 0;
		if (!this.current) {
			const done = this.onDone;
			this.onDone = undefined;
			done?.();
		}
	}

	update(dt: number, camera: THREE.PerspectiveCamera) {
		if (!this.current) return;
		this.elapsed += dt;
		const t = Math.min(this.elapsed / this.current.duration, 1);
		this.current.sample(t, this.out);
		camera.position.copy(this.out.position);
		camera.quaternion.copy(this.out.quaternion);
		if (camera.fov !== this.out.fov) {
			camera.fov = this.out.fov;
			camera.updateProjectionMatrix();
		}
		if (t >= 1) this.next();
	}
}
