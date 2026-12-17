/**
 * A mesa em WebGL (three.js). Carregada só depois do texto do hero (import dinâmico), então não entra
 * no carregamento inicial nem atrasa o LCP. Desenha sob demanda: só quando o progresso muda, a queda
 * inicial está rodando, a câmera ainda segue o ponteiro ou a caixa muda de tamanho.
 */

import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PMREMGenerator,
  ExtrudeGeometry,
  MeshPhysicalMaterial,
  Shape,
  PerspectiveCamera,
  PlaneGeometry,
  RGBADepthPacking,
  SRGBColorSpace,
  Scene,
  SpotLight,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
  ShadowMaterial,
  AdditiveBlending,
  ShapeGeometry,
  CircleGeometry,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { desk } from "@/content/desk";
import { STATUS_PX, setTextureScale, drawDoc, drawLabel, drawRow, drawScreen, drawStatus } from "./desk.docs";
import { HEADER, KINDS, MESSY, PANEL, PANEL_TOP, ROW, SHEET, STACK, deskState, lerp } from "./desk.timeline";

const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Y = new Vector3(0, 1, 0);

export type DeskHandle = {
  setProgress: (p: number) => void;
  resize: () => void;
  setVisible: (visible: boolean) => void;
  /** Ponteiro em -1…1 (centro = 0): a câmera gira um pouco em volta da mesa, com mola. */
  setPointer: (x: number, y: number) => void;
  dispose: () => void;
};

/** Curva do papel: a folha enverga no comprimento e a ponta levanta. Mesma conta no material e na sombra. */
function bend(material: Material, uniforms: { uCurl: { value: number } }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCurl = uniforms.uCurl;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uCurl;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float bx = position.x / ${(SHEET.w / 2).toFixed(3)};
        float by = position.y / ${(SHEET.h / 2).toFixed(3)};
        transformed.z += uCurl * (0.55 * by * by + 0.25 * bx * bx + 0.35 * max(0.0, by) * max(0.0, bx));`,
      );
  };
}

export function createDesk(host: HTMLElement, options: { fontFamily: string; lowPower: boolean }): DeskHandle {
  const { fontFamily, lowPower } = options;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  // superamostragem: no desktop renderiza a pelo menos 1,5× (tela 1× fica nítida como retina);
  // no celular a densidade da própria tela, com teto de 2
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(lowPower ? Math.min(dpr, 2) : Math.min(2, Math.max(dpr, 1.5)));
  setTextureScale(lowPower ? 1.4 : 2);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "desk-canvas";
  host.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures: Texture[] = [];
  const tex = (canvas: HTMLCanvasElement) => {
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = maxAniso;
    textures.push(t);
    return t;
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.5, 240);
  // "para cima" da tela é o fundo da mesa (-z): assim a vista reta de cima não fica indefinida
  camera.up.set(0, 0, -1);

  // luz: reflexos de um estúdio (RoomEnvironment, pré-filtrado uma vez) dão volume ao papel e à tela;
  // a luminária em cone faz a sombra; um preenchimento frio bem baixo segura o lado escuro
  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = 0.62;
  scene.add(new HemisphereLight(0xeef2ff, 0x1a1b1e, 0.45));
  scene.add(new AmbientLight(0xffffff, 0.06));
  const lamp = new SpotLight(0xfff1e0, 300, 50, 0.7, 0.8, 2);
  lamp.position.set(-4.5, 13, -3.5);
  lamp.target.position.set(0.4, 0, 0.6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(lowPower ? 1024 : 4096, lowPower ? 1024 : 4096);
  lamp.shadow.radius = 5;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.02;
  lamp.shadow.camera.near = 4;
  lamp.shadow.camera.far = 30;
  scene.add(lamp, lamp.target);
  const rim = new DirectionalLight(0xbfd0ff, 0.35);
  rim.position.set(6, 6, 8);
  scene.add(rim);

  // chão: não há tampo desenhado. O plano só recebe sombra (ShadowMaterial) sobre o canvas
  // transparente, então o fundo é a própria tinta da página: sem borda, sem caixa, sem esmaecer.
  const top = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ color: 0x000000, opacity: 0.55 }));
  top.rotation.x = -Math.PI / 2;
  top.receiveShadow = true;
  scene.add(top);

  // folhas
  const sheetGeo = new PlaneGeometry(SHEET.w, SHEET.h, 14, 20);
  const sheets = MESSY.map((m) => {
    const uniforms = { uCurl: { value: m.curl } };
    const map = tex(drawDoc(m.kind, m.doc, fontFamily));
    // sem gravar profundidade: folhas que se cruzam no voo não se atravessam. A ordem entre elas é
    // a de pintura (renderOrder pela altura, em apply); mesa e tablet continuam testando profundidade
    const material = new MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, transparent: true, side: DoubleSide, depthWrite: false });
    bend(material, uniforms);
    const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
    bend(depth, uniforms);
    const mesh = new Mesh(sheetGeo, material);
    mesh.customDepthMaterial = depth;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // o plano nasce de pé (XY); o pivô deita a folha na mesa
    mesh.rotation.x = -Math.PI / 2;
    const pivot = new Group();
    pivot.add(mesh);
    scene.add(pivot);
    return { pivot, mesh, material, uniforms };
  });
  const order = sheets.map((_, i) => i);

  // nomes das pilhas, escritos na mesa
  const labelGeo = new PlaneGeometry(2.6, 0.49);
  const labels = KINDS.map((kind) => {
    const material = new MeshBasicMaterial({ map: tex(drawLabel(desk.pilhas[kind], fontFamily)), transparent: true, opacity: 0, depthWrite: false });
    const mesh = new Mesh(labelGeo, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(STACK[kind].x, 0.003, STACK[kind].z + SHEET.h / 2 + 0.55);
    scene.add(mesh);
    return { kind, material };
  });

  // tablet: corpo de alumínio escuro, de canto arredondado, com borda; a tela fica 0,2 para dentro
  // proporções do tablet de 11" atual (corpo 249,7 × 177,5 mm, tela 232,8 × 160,5 mm): borda preta
  // igual nos quatro lados, ~3,4% da largura; cantos concêntricos (raio da tela + borda); corpo de
  // alumínio preto fosco; frente inteira de vidro preto; câmera frontal no meio da borda longa
  const BEZEL = 0.32;
  const CORNER = 0.45 + BEZEL;
  const outline = new Shape();
  {
    const w = PANEL.w + BEZEL * 2;
    const d = PANEL.d + BEZEL * 2;
    const x0 = -w / 2;
    const y0 = -d / 2;
    outline.moveTo(x0 + CORNER, y0);
    outline.lineTo(x0 + w - CORNER, y0);
    outline.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + CORNER);
    outline.lineTo(x0 + w, y0 + d - CORNER);
    outline.quadraticCurveTo(x0 + w, y0 + d, x0 + w - CORNER, y0 + d);
    outline.lineTo(x0 + CORNER, y0 + d);
    outline.quadraticCurveTo(x0, y0 + d, x0, y0 + d - CORNER);
    outline.lineTo(x0, y0 + CORNER);
    outline.quadraticCurveTo(x0, y0, x0 + CORNER, y0);
  }
  // lados retos e quina fina (o modelo atual é de lado chato): o alumínio aparece só como um fio de luz
  const bevel = 0.014;
  const bodyGeo = new ExtrudeGeometry(outline, { depth: PANEL.t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16 });
  // a forma nasce no plano XY e é extrudada em Z: deitada, o topo fica em y = PANEL.t
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, bevel, 0);
  const body = new Mesh(
    bodyGeo,
    new MeshPhysicalMaterial({ color: new Color("#1f2124"), roughness: 0.38, metalness: 1, envMapIntensity: 0.7 }),
  );
  // frente de vidro: a mesma forma, um fio para dentro da borda de alumínio
  const glassOutline = new Shape();
  {
    const inset = 0.012;
    const w = PANEL.w + (BEZEL - inset) * 2;
    const d = PANEL.d + (BEZEL - inset) * 2;
    const r = CORNER - inset;
    const x0 = -w / 2;
    const y0 = -d / 2;
    glassOutline.moveTo(x0 + r, y0);
    glassOutline.lineTo(x0 + w - r, y0);
    glassOutline.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    glassOutline.lineTo(x0 + w, y0 + d - r);
    glassOutline.quadraticCurveTo(x0 + w, y0 + d, x0 + w - r, y0 + d);
    glassOutline.lineTo(x0 + r, y0 + d);
    glassOutline.quadraticCurveTo(x0, y0 + d, x0, y0 + d - r);
    glassOutline.lineTo(x0, y0 + r);
    glassOutline.quadraticCurveTo(x0, y0, x0 + r, y0);
  }
  const glassGeo = new ShapeGeometry(glassOutline, 24);
  glassGeo.rotateX(-Math.PI / 2);
  const glass = new Mesh(
    glassGeo,
    // preto de verdade, sem luz: com reflexo do estúdio a borda virava um degradê cinza (moldura)
    new MeshBasicMaterial({ color: new Color("#040405") }),
  );
  glass.position.y = PANEL.t + 0.001;
    // câmera frontal: lente escura com um anel, no meio da borda de cima
  const lens = new Mesh(new CircleGeometry(0.04, 24), new MeshPhysicalMaterial({ color: new Color("#0c0e14"), roughness: 0.2, clearcoat: 1, envMapIntensity: 0.4 }));
  lens.rotation.x = -Math.PI / 2;
  lens.position.set(0, PANEL.t + 0.0025, -(PANEL.d / 2 + BEZEL / 2));
  const lensCore = new Mesh(new CircleGeometry(0.016, 16), new MeshBasicMaterial({ color: new Color("#1c2438") }));
  lensCore.rotation.x = -Math.PI / 2;
  lensCore.position.set(0, PANEL.t + 0.003, -(PANEL.d / 2 + BEZEL / 2));
  body.castShadow = true;
  body.receiveShadow = true;
  // a tela tem luz própria: não estoura sob a luminária nem some na sombra
  const screenMat = new MeshBasicMaterial({ map: tex(drawScreen(fontFamily, HEADER)), transparent: true, toneMapped: false });
  const screen = new Mesh(new PlaneGeometry(PANEL.w, PANEL.d), screenMat);
  screen.rotation.x = -Math.PI / 2;
  screen.position.y = PANEL.t + 0.003;
  // ordem de pintura fixa na tela (todos transparentes): tela, linhas, etiquetas; as folhas (10+) por cima.
  // Sem isso o ordenamento por distância pinta a tela sobre a linha de trás e ela some.
  screen.renderOrder = 1;
  const tablet = new Group();
  // reflexo do vidro: uma faixa diagonal larga e fraca, somada à luz da tela (o que denuncia vidro)
  const sheenCanvas = document.createElement("canvas");
  sheenCanvas.width = 512;
  sheenCanvas.height = 338;
  {
    const g = sheenCanvas.getContext("2d");
    if (g) {
      const grad = g.createLinearGradient(0, 0, 512, 338);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.36, "rgba(255,255,255,0)");
      grad.addColorStop(0.43, "rgba(255,255,255,0.055)");
      grad.addColorStop(0.5, "rgba(255,255,255,0.015)");
      grad.addColorStop(0.58, "rgba(255,255,255,0)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 338);
    }
  }
  const sheenTex = new CanvasTexture(sheenCanvas);
  sheenTex.colorSpace = SRGBColorSpace;
  textures.push(sheenTex);
  const sheenMat = new MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  const sheen = new Mesh(new PlaneGeometry(PANEL.w + BEZEL * 1.6, PANEL.d + BEZEL * 1.6), sheenMat);
  sheen.rotation.x = -Math.PI / 2;
  sheen.position.y = PANEL.t + 0.02;
  sheen.renderOrder = 5;
  tablet.add(body, glass, lens, lensCore, screen, sheen);
  scene.add(tablet);

  // linhas do sistema: cartão inteiro (com a miniatura desenhada) e a etiqueta de status por cima
  const thumbW = SHEET.w * ROW.thumbScale;
  const thumbH = SHEET.h * ROW.thumbScale;
  const rowGeo = new PlaneGeometry(ROW.w, ROW.h);
  const statusW = 1.62;
  const statusGeo = new PlaneGeometry(statusW, statusW * (STATUS_PX.h / STATUS_PX.w));
  const rows = desk.sistema.linhas.map((linha, k) => {
    // a miniatura da linha é a folha de cima da pilha (a última daquele tipo na ordem de recolhimento)
    const top = [...MESSY].reverse().find((m) => m.kind === KINDS[k]);
    const thumb = drawDoc(KINDS[k], top ? top.doc : 0, fontFamily);
    const rowTex = tex(drawRow(linha.nome, linha.feito, fontFamily, thumb, { w: ROW.w, h: ROW.h, thumbX: ROW.thumbX, thumbW, thumbH }));
    const rowMat = new MeshBasicMaterial({ map: rowTex, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const row = new Mesh(rowGeo, rowMat);
    row.rotation.x = -Math.PI / 2;
    const statusMat = new MeshBasicMaterial({ map: tex(drawStatus(desk.sistema.status, fontFamily)), transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const status = new Mesh(statusGeo, statusMat);
    status.rotation.x = -Math.PI / 2;
    const group = new Group();
    row.renderOrder = 2;
    status.renderOrder = 3;
    group.add(row, status);
    status.position.set(ROW.w / 2 - statusW / 2 - 0.32, 0.004, 0);
    group.position.set(0, PANEL_TOP, PANEL.z + ROW.z[k]);
    tablet.add(group);
    return { group, row, rowMat, status, statusMat };
  });

  // ------------------------------------------------------------------ quadro

  let target = 0;
  let current = 0;
  let intro = 0;
  const introStart = performance.now();
  let raf = 0;
  let last = 0;
  let visible = true;
  let disposed = false;
  const look = new Vector3();
  /** Distância da câmera para caber a mesa inteira: no celular (estreito) a câmera recua. */
  let fit = 1;
  // ponteiro: alvo e posição atual (mola criticamente amortecida, sem quique)
  const aim = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0, vx: 0, vy: 0 };
  const SWAY = 0.09; // rad de giro em volta da mesa no canto da tela
  const camOff = new Vector3();

  function apply() {
    const s = deskState(current, intro);
    s.sheets.forEach((pose, i) => {
      const { pivot, material, uniforms } = sheets[i];
      pivot.position.set(pose.x, pose.y, pose.z);
      pivot.rotation.set(0, pose.yaw, 0);
      pivot.rotateX(-pose.pitch * 0.6);
      pivot.scale.setScalar(pose.scale);
      uniforms.uCurl.value = pose.curl;
      material.opacity = pose.opacity;
      pivot.visible = pose.opacity > 0.01;
    });
    // a folha mais alta é pintada por último (por cima); empate fica na ordem do índice
    order.sort((a, b) => s.sheets[a].y - s.sheets[b].y || a - b);
    order.forEach((i, rank) => (sheets[i].mesh.renderOrder = 10 + rank));
    labels.forEach(({ kind, material }) => (material.opacity = s.labels[kind]));
    tablet.position.z = s.panel.z - PANEL.z;
    tablet.visible = s.panel.alpha > 0.001;
    // tela apagada = vidro quase preto; acesa = a textura inteira
    screenMat.color.setScalar(lerp(0.035, 1, s.panel.on));
    sheenMat.opacity = s.panel.alpha;
    rows.forEach((r, k) => {
      const st = s.rows[k];
      r.rowMat.opacity = st.alpha;
      r.group.position.y = PANEL_TOP + st.slide * 0.25;
      r.statusMat.opacity = st.status;
      r.status.scale.setScalar(lerp(0.85, 1, st.status));
      r.group.visible = st.alpha > 0.001;
    });
    // a câmera orbita o ponto de mira: giro lateral (ponteiro x) e um pouco de altura (ponteiro y)
    look.set(0, 0, s.camera.lookZ);
    camOff.set(0, s.camera.y * fit, (s.camera.z - s.camera.lookZ) * fit);
    camOff.applyAxisAngle(AXIS_Y, -tilt.x * SWAY * s.camera.sway);
    camOff.applyAxisAngle(AXIS_X, tilt.y * SWAY * 0.5 * s.camera.sway);
    camera.position.copy(look).add(camOff);
    camera.lookAt(look);
  }

  function frame(now: number) {
    raf = 0;
    if (disposed || !visible) return;
    intro = Math.min(1, (now - introStart) / 1500);
    // amortecimento pelo tempo, não pelo quadro: igual a 60 ou a 144 Hz, e quadro perdido não atrasa
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    current += (target - current) * (1 - Math.exp(-dt * 14));
    if (Math.abs(target - current) < 0.0005) current = target;
    // mola do ponteiro (rigidez 40, amortecimento crítico): segue o mouse com peso, sem tremer
    const k = 40;
    const c = 2 * Math.sqrt(k);
    tilt.vx += (k * (aim.x - tilt.x) - c * tilt.vx) * dt;
    tilt.vy += (k * (aim.y - tilt.y) - c * tilt.vy) * dt;
    tilt.x += tilt.vx * dt;
    tilt.y += tilt.vy * dt;
    const settled = Math.abs(aim.x - tilt.x) + Math.abs(aim.y - tilt.y) + Math.abs(tilt.vx) + Math.abs(tilt.vy) < 0.002;
    if (settled) {
      tilt.x = aim.x;
      tilt.y = aim.y;
      tilt.vx = tilt.vy = 0;
    }
    apply();
    renderer.render(scene, camera);
    if (intro < 1 || current !== target || !settled) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function kick() {
    if (!raf && visible && !disposed) raf = requestAnimationFrame(frame);
  }

  // celular e tablet em pé: a cena ocupa o espaço que sobra entre o fim do texto e a base do hero,
  // medido de verdade (a altura do texto muda com a largura); sem isso sobra uma faixa preta vazia
  function belowCopy(h: number) {
    const copy = host.closest(".hero-stage")?.querySelector(".hero-copy");
    const hostTop = host.getBoundingClientRect().top;
    const gap = 24;
    const top = copy ? (copy.getBoundingClientRect().bottom - hostTop + gap) / h : 0.55;
    const bottom = 1 - 16 / h;
    const fh = Math.max(0.3, bottom - Math.min(top, 0.7));
    return { cx: 0.5, cy: bottom - fh / 2, fw: 0.9, fh, top: bottom - fh };
  }

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // a cena é o fundo do hero inteiro; o conteúdo vai para a área livre do texto:
    // à direita do bloco de texto, na mesma altura dele, no desktop; embaixo no celular. A vista é deslocada (setViewOffset) para centrar o
    // conteúdo nessa área, e a câmera recua até ele caber nela (largura ~1,15 × altura da cena).
    const area: { cx: number; cy: number; fw: number; fh: number; top?: number } =
      w >= 900 ? { cx: 0.7, cy: 0.54, fw: 0.56, fh: 0.7 } : belowCopy(h);
    fit = Math.max(1 / area.fh, 1.15 / (camera.aspect * area.fw));
    // o conteúdo ocupa 1/fit da altura: com sobra, ele encosta no topo da área (logo abaixo do texto)
    if (area.top !== undefined) area.cy = area.top + 0.5 / fit;
    camera.setViewOffset(w, h, (0.5 - area.cx) * w, (0.5 - area.cy) * h, w, h);
    camera.updateProjectionMatrix();
    apply();
    renderer.render(scene, camera);
  }

  resize();
  kick();

  return {
    setProgress(p) {
      target = p;
      kick();
    },
    resize,
    setVisible(v) {
      visible = v;
      if (v) kick();
    },
    setPointer(x, y) {
      aim.x = Math.max(-1, Math.min(1, x));
      aim.y = Math.max(-1, Math.min(1, y));
      kick();
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const mesh = o as Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as Material | Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      sheets.forEach((s) => (s.pivot.children[0] as Mesh).customDepthMaterial?.dispose());
      textures.forEach((t) => t.dispose());
      envMap.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
