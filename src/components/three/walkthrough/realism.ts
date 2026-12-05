import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { mats } from "./parts";

/*
  Photoreal upgrade, loaded progressively from Poly Haven (CC0 — free for
  any use, no credit required: https://polyhaven.com/license).

  The café renders immediately with the lightweight procedural materials;
  these scanned PBR textures (colour + normal + roughness), real 3D plant
  models and a sky HDRI then stream in and replace them in place.
  If the network blocks dl.polyhaven.org, nothing breaks — the procedural
  look simply stays.
*/

const PH = "https://dl.polyhaven.org/file/ph-assets";

/**
 * Scanned plant models look the most real but are heavy (some are tens of MB
 * of geometry) and can exhaust a laptop GPU. Off by default: the organic
 * textured plants are used instead. Set to true on powerful machines.
 */
export const USE_SCANNED_PLANTS = false;

// ── PBR textures ────────────────────────────────────────────────────────────

type MatKey = keyof ReturnType<typeof mats>;

interface TexSet {
  id: string;
  /** other Poly Haven ids to try if the first isn't reachable */
  alt?: string[];
  /** shared materials that use this texture, with tint + tiling */
  targets: { key: MatKey; color?: string; repeat: [number, number]; normalScale?: number }[];
}

const SETS: TexSet[] = [
  {
    id: "red_brick_03",
    targets: [
      { key: "brick", repeat: [3, 1.2], normalScale: 2.3 },
      { key: "brickFacade", repeat: [1.6, 0.45], normalScale: 1.9 },
    ],
  },
  // warm worn planks underfoot (was grey concrete) — golden light reads much cosier on wood
  {
    id: "wood_floor_worn",
    alt: ["laminate_floor_02", "wood_floor"],
    targets: [{ key: "floor", repeat: [3, 4], color: "#f1d8b8", normalScale: 1.35 }],
  },
  {
    id: "painted_plaster_wall",
    targets: [
      { key: "plaster", repeat: [3, 1], color: "#efe6d8" },
      { key: "creamPlaster", repeat: [4, 1.4], color: "#f6efe4" },
    ],
  },
  {
    id: "wood_table_001",
    targets: [
      { key: "tableTop", repeat: [1, 2], normalScale: 1.6 },
      { key: "darkWood", repeat: [1, 1], color: "#94684a", normalScale: 1.6 },
      { key: "beam", repeat: [3, 0.5], color: "#86603f", normalScale: 1.6 },
      { key: "ceiling", repeat: [3, 4], color: "#a57c5c", normalScale: 1.6 },
      { key: "birch", repeat: [0.6, 0.6], color: "#f5e6cf" },
      { key: "boards", repeat: [4, 1], color: "#8a6142", normalScale: 1.6 },
      { key: "oak", repeat: [1, 1], color: "#ecd0ab" },
    ],
  },
  { id: "large_sandstone_blocks_01", targets: [{ key: "stone", repeat: [2, 0.6], color: "#fbf5ec" }] },
  { id: "herringbone_brick", targets: [{ key: "street", repeat: [20, 10], color: "#ecdfd3" }] },
];

const texLoader = new THREE.TextureLoader();
texLoader.setCrossOrigin("anonymous");

function loadTex(url: string) {
  return new Promise<THREE.Texture>((resolve, reject) => texLoader.load(url, resolve, undefined, reject));
}

let texturesStarted = false;

/** Streams the scanned textures in and patches the shared materials. */
export function upgradeTextures(maxAnisotropy = 8, lite = false) {
  if (texturesStarted) return;
  texturesStarted = true;
  const m = mats();
  SETS.forEach(async (set) => {
    const loadId = (id: string, res: string) => {
      const base = `${PH}/Textures/jpg/${res}/${id}/${id}`;
      return Promise.all([
        loadTex(`${base}_diff_${res}.jpg`),
        loadTex(`${base}_nor_gl_${res}.jpg`),
        // ARM = ambient occlusion (R) + roughness (G) + metal (B)
        loadTex(`${base}_arm_${res}.jpg`).catch(() => loadTex(`${base}_rough_${res}.jpg`)),
      ]);
    };
    // try the main id, then any alternates, until one loads
    const load = (res: string) =>
      [set.id, ...(set.alt ?? [])].reduce<Promise<THREE.Texture[]>>(
        (p, id) => p.catch(() => loadId(id, res)),
        Promise.reject(new Error("start")),
      );
    try {
      // 2k scans for crisp close-ups; fall back to 1k if 2k isn't reachable
      // phones: 1k only (a quarter of the download and GPU memory)
      const [diff, nor, rough] = await (lite ? load("1k") : load("2k").catch(() => load("1k")));
      diff.colorSpace = THREE.SRGBColorSpace;
      set.targets.forEach((t) => {
        const mat = m[t.key] as THREE.MeshStandardMaterial;
        const prep = (src: THREE.Texture) => {
          const tx = src.clone();
          tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
          tx.repeat.set(...t.repeat);
          tx.anisotropy = maxAnisotropy;
          tx.needsUpdate = true;
          return tx;
        };
        mat.map = prep(diff);
        mat.normalMap = prep(nor);
        mat.normalScale = new THREE.Vector2(t.normalScale ?? 1, t.normalScale ?? 1);
        const arm = prep(rough);
        mat.roughnessMap = arm; // roughness reads the G channel of ARM
        mat.aoMap = arm; // cavities between bricks/planks darken naturally (R channel)
        mat.aoMapIntensity = 1;
        mat.roughness = 1;
        mat.color.set(t.color ?? "#ffffff");
        mat.needsUpdate = true;
      });
      window.dispatchEvent(new CustomEvent("mew:textures", { detail: set.id }));
    } catch {
      /* blocked or offline — keep the procedural material */
    }
  });
}

// ── Real 3D models ──────────────────────────────────────────────────────────

/** Poly Haven model ids → folder that holds the shared .bin (it varies). */
export const MODELS = {
  potted_plant_01: "8k",
  potted_plant_04: "8k",
  pachira_aquatica_01: "8k",
  calathea_orbifolia_01: "8k",
  anthurium_botany_01: "8k",
  fern_02: "8k",
  periwinkle_plant: "4k",
  flower_gazania: "8k",
} as const;
export type ModelId = keyof typeof MODELS;

const modelCache = new Map<ModelId, Promise<THREE.Group>>();

export function loadModel(id: ModelId): Promise<THREE.Group> {
  if (modelCache.has(id)) return modelCache.get(id)!;
  const manager = new THREE.LoadingManager();
  // The 1k glTF references "<id>.bin" and "textures/<file>" relatively, but
  // Poly Haven hosts them in other folders — redirect each request.
  manager.setURLModifier((url) => {
    const file = url.split("/").pop() ?? url;
    if (file.endsWith(".bin")) return `${PH}/Models/gltf/${MODELS[id]}/${id}/${file}`;
    if (/\.(jpe?g|png)$/i.test(file)) return `${PH}/Models/jpg/1k/${id}/${file}`;
    return url;
  });
  const loader = new GLTFLoader(manager);
  loader.setCrossOrigin("anonymous");
  const p = new Promise<THREE.Group>((resolve, reject) => {
    loader.load(
      `${PH}/Models/gltf/1k/${id}/${id}_1k.gltf`,
      (gltf: GLTF) => {
        const root = gltf.scene;
        // normalise: base at y = 0, centred, unit height
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const centre = box.getCenter(new THREE.Vector3());
        root.position.set(-centre.x, -box.min.y, -centre.z);
        const wrap = new THREE.Group();
        wrap.add(root);
        wrap.scale.setScalar(1 / Math.max(0.001, size.y));
        wrap.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        resolve(wrap);
      },
      undefined,
      reject,
    );
  });
  modelCache.set(id, p);
  p.catch(() => modelCache.delete(id));
  return p;
}

// ── Sky HDRI for realistic reflections + ambient light ─────────────────────

let hdriPromise: Promise<THREE.Texture> | null = null;
export function loadSkyHDRI(): Promise<THREE.Texture> {
  if (!hdriPromise) {
    hdriPromise = new Promise((resolve, reject) => {
      new RGBELoader().setCrossOrigin("anonymous").load(
        `${PH}/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr`,
        (t) => {
          t.mapping = THREE.EquirectangularReflectionMapping;
          resolve(t);
        },
        undefined,
        reject,
      );
    });
    hdriPromise.catch(() => (hdriPromise = null));
  }
  return hdriPromise;
}
