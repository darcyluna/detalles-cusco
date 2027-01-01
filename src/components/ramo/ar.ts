/** El ramo en tamaño real: cámara en Android (WebXR) y Quick Look en iPhone (USDZ). 1 unidad = 10 cm. */
import * as THREE from "three";
import type { EscenaRamo } from "./escena";

const TAM = 0.1;
export type Camara = "android" | "iphone" | null;

export async function tipoDeCamara(): Promise<Camara> {
  try { if (await (navigator as Navigator & { xr?: { isSessionSupported(m: string): Promise<boolean> } }).xr?.isSessionSupported("immersive-ar")) return "android"; } catch {}
  return document.createElement("a").relList?.supports?.("ar") ? "iphone" : null;
}

/** Abre la cámara, busca la mesa y pone el ramo donde la persona toque. */
export async function abrirCamara(e: EscenaRamo, capa: HTMLElement, alCerrar: () => void, alVerMesa: (ve: boolean) => void) {
  const { r, s, raiz, piso, sol, volver } = e.paraAR(), xr = navigator.xr!;
  const ses = await xr.requestSession("immersive-ar", { requiredFeatures: ["hit-test"], optionalFeatures: ["dom-overlay"], domOverlay: { root: capa } });
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.085, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff" })); aro.visible = false; aro.matrixAutoUpdate = false;
  let fuente: XRHitTestSource | undefined = undefined as XRHitTestSource | undefined, puesto = false, veia = false;
  const fin = () => { r.setAnimationLoop(null); fuente?.cancel(); s.remove(aro); aro.geometry.dispose(); aro.material.dispose(); r.xr.enabled = false; volver(); alCerrar(); };
  // va antes de abrir la sesión: así solo corre el ciclo de la cámara y no también el de la página
  r.setAnimationLoop((_, cuadro?: XRFrame) => {
    if (!cuadro || !r.xr.isPresenting) return;
    const ref = r.xr.getReferenceSpace(), t = fuente && ref ? cuadro.getHitTestResults(fuente)[0]?.getPose(ref) : undefined;
    aro.visible = !!t; if (t) aro.matrix.fromArray(t.transform.matrix);
    if (!!t !== veia && !puesto) { veia = !!t; alVerMesa(veia); }
    r.render(s, e.camara());
  });
  try {
    r.xr.enabled = true; r.xr.setReferenceSpaceType("local"); await r.xr.setSession(ses);
  } catch (err) { r.setAnimationLoop(null); await ses.end().catch(() => {}); r.xr.enabled = false; volver(); throw err; }
  ses.addEventListener("end", fin);
  s.background = null; s.add(aro); raiz.scale.setScalar(TAM); raiz.visible = false;
  const c = sol.shadow.camera; for (const k of ["left", "right", "top", "bottom", "near", "far"] as const) c[k] *= TAM; c.updateProjectionMatrix(); sol.shadow.normalBias = 0.003;
  capa.addEventListener("beforexrselect", (x) => { if ((x.target as HTMLElement).closest("button")) x.preventDefault(); });
  ses.addEventListener("select", () => {
    if (!aro.visible) return;
    raiz.position.setFromMatrixPosition(aro.matrix); const cam = r.xr.getCamera().position; raiz.rotation.y = Math.atan2(cam.x - raiz.position.x, cam.z - raiz.position.z);
    raiz.visible = piso.visible = puesto = true; r.shadowMap.needsUpdate = true;
  });
  const visor = await ses.requestReferenceSpace("viewer"); fuente = await ses.requestHitTestSource?.({ space: visor });
  return () => void ses.end();
}

/** El iPhone no lee colores por vértice ni figuras repetidas: aquí se pasan a texturas y mallas sueltas. */
export async function archivoIphone(e: EscenaRamo): Promise<string> {
  const { USDZExporter } = await import("three/addons/exporters/USDZExporter.js");
  const { grupo } = e.paraAR(), salida = new THREE.Group(), geos = new Map<THREE.BufferGeometry, { g: THREE.BufferGeometry; map: THREE.Texture | null }>(), basura: { dispose(): void }[] = [];
  const srgb = (x: number) => Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.min(1, x) ** (1 / 2.4) - 0.055));
  const textura = (w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) => { const el = document.createElement("canvas"); el.width = w; el.height = h; pinta(el.getContext("2d")!); const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; basura.push(t); return t; };
  const grises = textura(4, 256, (c) => { for (let y = 0; y < 256; y++) { const q = srgb(1 - y / 255); c.fillStyle = `rgb(${q},${q},${q})`; c.fillRect(0, y, 4, 1); } });
  /** Dos caras: se repite cada triángulo al revés. */
  const doble = (g: THREE.BufferGeometry) => {
    const o = new THREE.BufferGeometry(), n = g.attributes.position.count, ix = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, k) => k);
    for (const a of ["position", "normal", "uv"] as const) { const v = Array.from(g.attributes[a].array as Float32Array); o.setAttribute(a, new THREE.Float32BufferAttribute(v.concat(a === "normal" ? v.map((x) => -x) : v), a === "uv" ? 2 : 3)); }
    const m = ix.slice(); for (let k = 0; k < ix.length; k += 3) m.push(ix[k] + n, ix[k + 2] + n, ix[k + 1] + n); o.setIndex(m); basura.push(o); return o;
  };
  const prepara = (g0: THREE.BufferGeometry, tinte: boolean, conMapa: boolean, dos: boolean) => {
    const ya = geos.get(g0); if (ya) return ya;
    let g = g0, map: THREE.Texture | null = null; const col = g0.attributes.color;
    if (col && !conMapa) {
      let gris = true; for (let k = 0; k < col.count && gris; k += 7) gris = Math.abs(col.getX(k) - col.getY(k)) < 1e-4 && Math.abs(col.getX(k) - col.getZ(k)) < 1e-4;
      if (gris) { g = g0.clone(); const uv = new Float32Array(col.count * 2); for (let k = 0; k < col.count; k++) { const q = Math.min(1, col.getX(k)); uv[k * 2] = 0.5; uv[k * 2 + 1] = Math.min(0.996, Math.max(0.004, tinte ? q + (1 - q) * 0.36 : q)); } g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); map = grises; }
      else {
        // paleta: un color por triángulo
        g = g0.index ? g0.toNonIndexed() : g0.clone(); const c = g.attributes.color, uv = new Float32Array(c.count * 2), pal = new Map<number, number>();
        for (let k = 0; k < c.count; k += 3) { const q = [0, 1, 2].map((i) => srgb((c.array[k * 3 + i] + c.array[k * 3 + 3 + i] + c.array[k * 3 + 6 + i]) / 3) >> 3), id = (q[0] << 10) | (q[1] << 5) | q[2]; if (!pal.has(id)) pal.set(id, pal.size); const n = Math.min(1023, pal.get(id)!); for (let i = 0; i < 3; i++) { uv[(k + i) * 2] = ((n % 32) + 0.5) / 32; uv[(k + i) * 2 + 1] = 1 - (Math.floor(n / 32) + 0.5) / 32; } }
        g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        map = textura(128, 128, (x) => { for (const [id, n] of pal) { x.fillStyle = `rgb(${((id >> 10) << 3) + 4},${(((id >> 5) & 31) << 3) + 4},${((id & 31) << 3) + 4})`; x.fillRect((n % 32) * 4, Math.floor(n / 32) * 4, 4, 4); } });
      }
      basura.push(g);
    }
    const r = { g: dos ? doble(g) : g, map }; geos.set(g0, r); return r;
  };
  const material = (m: THREE.MeshPhysicalMaterial, map: THREE.Texture | null, color?: THREE.Color) => {
    // figura calada (mariposas): el recorte pasa a la transparencia de la textura
    const cal = m.alphaMap?.image as HTMLCanvasElement | undefined, recorte = cal && textura(cal.width, cal.height, (c) => { c.drawImage(cal, 0, 0); const d = c.getImageData(0, 0, cal.width, cal.height); for (let k = 0; k < d.data.length; k += 4) { d.data[k + 3] = d.data[k]; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; } c.putImageData(d, 0, 0); });
    const o = new THREE.MeshStandardMaterial({ color: (color ?? m.color).clone(), map: recorte ?? map ?? m.map, roughness: m.roughness, metalness: m.metalness, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest }); basura.push(o); return o;
  };
  grupo.updateMatrixWorld(true);
  const inv = grupo.matrixWorld.clone().invert(), M = new THREE.Matrix4(), I = new THREE.Matrix4();
  grupo.traverse((x) => {
    if (!(x instanceof THREE.Mesh)) return;
    const suma = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], mat: THREE.Matrix4) => { const o = new THREE.Mesh(g, m); mat.decompose(o.position, o.quaternion, o.scale); salida.add(o); };
    M.multiplyMatrices(inv, x.matrixWorld);
    if (Array.isArray(x.material)) return suma(x.geometry, x.material.map((m) => material(m, null)), M);
    const m = x.material as THREE.MeshPhysicalMaterial, tinte = x instanceof THREE.InstancedMesh && !!x.instanceColor, p = prepara(x.geometry, tinte, !!m.map && !tinte, m.side === THREE.DoubleSide);
    if (x instanceof THREE.InstancedMesh) {
      const col = new THREE.Color(); if (tinte) x.getColorAt(0, col); const mm = material(m, p.map, tinte ? col : undefined);
      for (let k = 0; k < x.count; k++) { x.getMatrixAt(k, I); suma(p.g, mm, I.premultiply(M)); }
    } else suma(p.g, material(m, p.map), M);
  });
  salida.scale.setScalar(TAM); const escena = new THREE.Scene(); escena.add(salida); escena.updateMatrixWorld(true);
  try { const d = await new USDZExporter().parseAsync(escena, { quickLookCompatible: true }); return URL.createObjectURL(new Blob([d as BlobPart], { type: "model/vnd.usdz+zip" })); }
  finally { basura.forEach((b) => b.dispose()); }
}
