import * as T from "three";
import type { SceneCode } from "./Machine";

/** Ортогональная проекция в стиле сборочного чертежа. Контуры входят
 * в группы деталей и двигаются вместе с ними. Ось Y направлена вверх. */
export function mountMachine(canvas: HTMLCanvasElement, code: SceneCode) {
  const render = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const line = code === "line";
  const extent = line ? 6.85 : code === "offline" ? 5.85 : 4.2;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(
    -extent,
    extent,
    extent / 1.4,
    -extent / 1.4,
    0.1,
    80,
  );
  const base = new T.Group();
  scene.add(base);
  // Цвета материалов до освещения. Тёмно-синяя эмаль отделяет корпус
  // от подвижных узлов. Голубой выделяет тонкие кольца, датчики и лучи.
  const porcelain = 0xf3f6f9,
    ice = 0xb5deef,
    enamel = 0x175e8c,
    navy = 0x123762,
    cyan = 0x00b2ee,
    cable = 0x476988,
    steel = 0x879db2,
    ink = 0x203955,
    chrome = 0xd5dfe8,
    guideColor = 0x5287ac;
  const materials = new Map<number, T.MeshStandardMaterial>();
  const moves: ((seconds: number) => void)[] = [];
  const stroke = new T.LineBasicMaterial({
    color: 0x102b53,
    transparent: true,
    opacity: 0.83,
  });
  const ghost = new T.LineDashedMaterial({
    color: guideColor,
    dashSize: 0.085,
    gapSize: 0.065,
    transparent: true,
    opacity: 0.72,
  });
  const fine = new T.LineBasicMaterial({
    color: guideColor,
    transparent: true,
    opacity: 0.54,
  });
  const axes = new T.Group();
  base.add(axes);
  type Point = [number, number, number];
  function guide(points: Point[], dashed = false, parent: T.Object3D = axes) {
    const path = new T.BufferGeometry().setFromPoints(
      points.map((p) => new T.Vector3(...p)),
    );
    const shape = new T.Line(path, dashed ? ghost : fine);
    if (dashed) shape.computeLineDistances();
    parent.add(shape);
  }
  /** Выносные линии привязаны к системе координат узла, поэтому не
   * съезжают при смене размера окна. Номинальные размеры не имитируем. */
  function datum(x: number, z: number, height: number) {
    guide([
      [-x - 0.55, 0, z],
      [x + 0.55, 0, z],
    ]);
    guide([
      [x, 0, -z - 0.55],
      [x, 0, z + 0.55],
    ]);
    guide(
      [
        [-x, 0, -z - 0.45],
        [-x, 0, z + 0.48],
      ],
      true,
    );
    guide(
      [
        [-x - 0.45, 0, -z],
        [x + 0.45, 0, -z],
      ],
      true,
    );
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const a = i * x,
          b = j * z;
        guide(
          [
            [a, -0.25, b],
            [a, height, b],
          ],
          true,
        );
        guide([
          [a - 0.09, 0, b - 0.09],
          [a + 0.09, 0, b + 0.09],
        ]);
      }
  }
  function part(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    outline = true,
  ) {
    let material = materials.get(color);
    if (!material) {
      material = new T.MeshStandardMaterial({
        color,
        roughness: 0.82,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      materials.set(color, material);
    }
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (outline)
      mesh.add(new T.LineSegments(new T.EdgesGeometry(geometry, 24), stroke));
    parent.add(mesh);
    return mesh;
  }
  function box(
    p: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    return part(
      p,
      new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      Math.max(w, h, d) > 0.16,
    );
  }
  function cylinder(
    p: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    sides = 48,
  ) {
    return part(
      p,
      new T.CylinderGeometry(r, r, h, sides),
      c,
      x,
      y,
      z,
      r > 0.068,
    );
  }
  function group(x: number, y: number, z: number, parent: T.Object3D = base) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function bolt(p: T.Object3D, x: number, y: number, z: number, r = 0.07) {
    const cap = cylinder(p, ink, x, y, z, r, 0.055, 6);
    cap.rotation.x = Math.PI / 2;
    return cap;
  }
  function rail(p: T.Object3D, x: number, z: number, height: number) {
    box(p, porcelain, x, height / 2, z, 0.17, height, 0.17);
    box(p, steel, x, height / 2, z + 0.086, 0.04, height, 0.012);
    box(p, chrome, x, 0.115, z, 0.32, 0.13, 0.32);
    cylinder(p, ink, x, 0.03, z, 0.15, 0.06);
  }
  /** Обе половины разъёма разведены по общей оси и движутся
   * синхронно с кабелями и остаются разомкнутыми. */
  function connector() {
    guide(
      [
        [-5.7, 2, 0],
        [5.7, 2, 0],
      ],
      true,
    );
    for (const sign of [-1, 1]) {
      const end = group(0, 2, 0);
      if (sign === 1) end.rotation.y = Math.PI;
      function ring(pos: number, r: number, h: number, c: number, n = 56) {
        const part = cylinder(end, c, pos, 0, 0, r, h, n);
        part.rotation.z = Math.PI / 2;
      }
      const lead = new T.CatmullRomCurve3([
        new T.Vector3(-3.1, 0, 0),
        new T.Vector3(-3.75, 0, 0),
        new T.Vector3(-4.4, 0.12, 0.08),
        new T.Vector3(-5.1, 0.36, 0.78),
        new T.Vector3(-5.95, 0.44, 1.3),
      ]);
      part(
        end,
        new T.TubeGeometry(lead, 48, 0.215, 24, false),
        cable,
        0,
        0,
        0,
        false,
      );
      for (let j = 0; j < 7; j++)
        ring(
          -3.36 + j * 0.105,
          0.278 + j * 0.023,
          0.086,
          j % 2 ? steel : chrome,
        );
      ring(-2.51, 0.56, 0.45, porcelain, 6);
      ring(-2.21, 0.56, 0.14, cyan);
      ring(-1.72, 0.69, 0.88, porcelain);
      for (let j = 0; j < 26; j++) {
        const a = (j * 2 * Math.PI) / 26;
        box(
          end,
          chrome,
          -1.73,
          0.69 * Math.cos(a),
          0.69 * Math.sin(a),
          0.64,
          0.045,
          0.055,
        ).rotation.x = a;
      }
      ring(-1.16, 0.71, 0.24, enamel);
      ring(-0.92, 0.8, 0.25, chrome, 12);
      ring(-0.69, 0.75, 0.19, porcelain);
      ring(-0.37, 0.59, 0.5, steel);
      for (let j = 0; j < 5; j++) ring(-0.54 + 0.09 * j, 0.65, 0.045, chrome);
      ring(-0.087, 0.62, 0.086, porcelain);
      ring(-0.02, 0.52, 0.06, ink);
      const pins = sign < 0;
      for (let j = 0; j < 6; j++) {
        const a = j * Math.PI * 0.4;
        const y = j === 5 ? 0 : Math.cos(a) * 0.335,
          z = j === 5 ? 0 : Math.sin(a) * 0.335;
        cylinder(
          end,
          chrome,
          pins ? 0.245 : 0.032,
          y,
          z,
          pins ? 0.07 : 0.097,
          pins ? 0.49 : 0.06,
        ).rotation.z = Math.PI / 2;
        if (!pins)
          cylinder(end, ink, 0.067, y, z, 0.066, 0.015).rotation.z =
            Math.PI / 2;
      }
      moves.push((t) => {
        end.position.x = sign * (1.01 + 0.23 * Math.cos(0.92 * t));
      });
      const x = sign * 1.1;
      guide(
        [
          [x, -0.08, 0],
          [x, 4.08, 0],
        ],
        true,
      );
      guide([
        [x - 0.09, -0.09, 0],
        [x + 0.09, 0.09, 0],
      ]);
      const rim: Point[] = [];
      for (let i = 0; i <= 80; i++)
        rim.push([
          sign * 0.73,
          2 + 1.02 * Math.cos((i * Math.PI) / 40),
          1.02 * Math.sin((i * Math.PI) / 40),
        ]);
      guide(rim, true);
    }
    guide([
      [-3.4, 0, 0],
      [3.4, 0, 0],
    ]);
    guide([
      [-1.28, 3.8, 0],
      [1.28, 3.8, 0],
    ]);
  }
  const labelX = 0.32, labelZ = 0.27;
  function carton(y: number, z: number) {
    const parcel = group(0, y, z);
    box(parcel, porcelain, 0, 0, 0, 1.31, 1.1, 1.28);
    box(parcel, ice, 0, 0.01, 0, 0.29, 1.11, 1.295);
    const label = new T.Group();
    parcel.add(label);
    box(label, porcelain, labelX, 0.56, labelZ, 0.39, 0.025, 0.47);
    for (let i = 0; i < 6; i++)
      box(
        label,
        steel,
        labelX,
        0.579,
        labelZ + (i - 2.5) * 0.047,
        0.26,
        0.01,
        i % 2 ? 0.014 : 0.03,
      );
    box(parcel, porcelain, 0.66, 0.03, 0, 0.025, 0.54, 0.67);
    for (let i = 0; i < 8; i++)
      box(
        parcel,
        ink,
        0.68,
        0.04,
        -0.22 + i * 0.064,
        0.01,
        0.32,
        i % 3 ? 0.025 : 0.043,
      );
    return { parcel, label };
  }

  /** Шаг конвейера равен расстоянию между коробками. Возврат в начало
   * происходит внутри закрытых корпусов. Движение руки и роликов привязано
   * к одному времени, включая паузу в момент нанесения этикетки. */
  function productionLine() {
    const beltZ = 0.66,
      pitch = 1.7,
      top = 1.53;
    const ease = (v: number) => {
      const u = T.MathUtils.clamp(v, 0, 1);
      return u * u * (3 - 2 * u);
    };
    const cycle = (t: number) => ((t + 0.4) % 3.6) / 3.6;
    const contact = 0.77;
    const feed = (t: number) => ease(cycle(t) / 0.59);
    datum(5.35, 2.52, 4.35);
    // Профильная рама, продольные балки и регулируемые опоры.
    for (const z of [-2.2, 1.98]) {
      for (const x of [-4.8, -1.6, 1.6, 4.8]) rail(base, x, z, 1.04);
      box(base, chrome, 0, 0.39, z, 9.67, 0.09, 0.11);
      box(base, porcelain, 0, 0.98, z, 10.22, 0.19, 0.15);
    }
    for (const x of [-4.8, -1.6, 1.6, 4.8])
      box(base, steel, x, 0.94, -0.1, 0.18, 0.16, 4.3);
    box(base, porcelain, 0, 0.99, -1.45, 9.8, 0.12, 1.8);
    box(base, ink, 0, 1.115, beltZ, 9.45, 0.35, 1.98);
    for (const sign of [-1, 1])
      box(base, steel, 0, 1.27, beltZ + sign, 9.36, 0.41, 0.16);
    for (let i = -9; i <= 9; i++) {
      const x = i * 0.34;
      const roller = cylinder(base, chrome, x, 1.37, beltZ, 0.16, 1.89);
      roller.rotation.x = Math.PI / 2;
      const hub = bolt(base, x, 1.29, beltZ + 1.09, 0.088);
      box(hub, steel, 0, 0.028, 0, 0.113, 0.009, 0.026);
      moves.push((t) => {
        hub.rotation.y = roller.rotation.y =
          (-pitch * (Math.floor((t + 0.4) / 3.6) + feed(t))) / 0.16;
      });
    }
    // Подающий и приёмный модули с открытой стороной у транспортёра.
    for (const sign of [-1, 1]) {
      const x = sign * 4.25;
      box(base, chrome, x, 1.13, beltZ, 1.72, 0.4, 2.6);
      for (const side of [-1, 1])
        box(base, porcelain, x, 2.04, beltZ + side * 1.14, 1.72, 1.94, 0.34);
      box(base, navy, x + sign * 0.77, 2.14, beltZ, 0.19, 1.94, 2.31);
      box(base, porcelain, x, 3.12, beltZ, 1.8, 0.38, 2.7);
      box(base, steel, x, 2.27, 1.98, 1.22, 0.84, 0.09);
      box(base, ice, x, 2.43, 2.032, 0.94, 0.26, 0.04);
      for (let i = -1; i <= 1; i++) bolt(base, x + i * 0.32, 2.07, 2.04, 0.068);
      for (let j = 0; j < 6; j++)
        box(base, steel, x, 3.314, 0.48 + j * 0.166, 0.96, 0.022, 0.084);
      cylinder(base, ink, x, 3.49, -0.21, 0.044, 0.36);
      cylinder(base, cyan, x, 3.77, -0.21, 0.104, 0.26);
      cylinder(base, porcelain, x, 3.94, -0.21, 0.104, 0.075);
      for (const sx of [-0.74, 0.74]) rail(base, x + sx, 2.09, 3.18);
    }
    for (let i = 0; i < 5; i++) {
      const { parcel, label } = carton(top + 0.55, beltZ);
      moves.push((t) => {
        const x = (i - 2.5 + feed(t)) * pitch;
        parcel.position.x = x;
        // После смены шага следующая копия коробки уже несёт этикетку.
        label.visible = i >= 3 || (i === 2 && cycle(t) >= contact);
      });
    }
    // Световой портал над лентой.
    for (const z of [beltZ - 1.11, beltZ + 1.11]) {
      box(base, enamel, -1.7, 2.12, z, 0.36, 2.32, 0.29);
      box(base, ice, -1.7, 1.25, z, 0.58, 0.64, 0.45);
    }
    box(base, enamel, -1.7, 3.22, beltZ, 0.42, 0.33, 2.5);
    const scanner = box(base, ice, -1.7, 3.02, beltZ, 0.19, 0.09, 1.83);
    scanner.material = new T.MeshStandardMaterial({
      color: ice,
      emissive: cyan,
    });
    const beam = box(base, ice, -1.7, 2.27, beltZ, 0.024, 1.44, 1.75);
    beam.material = new T.MeshStandardMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    for (const child of beam.children)
      if (child instanceof T.Line) child.geometry.dispose();
    beam.clear();
    moves.push((t) => {
      const pulse = Math.exp(-100 * (cycle(t) - 0.295) ** 2);
      beam.material.opacity = 0.035 + 0.23 * pulse;
      scanner.material.emissiveIntensity = 0.1 + 1.3 * pulse;
    });
    // Шкаф управления, вентиляторы и ограждение.
    box(base, chrome, -3.22, 1.78, -1.55, 2.45, 1.7, 1.46);
    box(base, porcelain, -3.22, 2.67, -1.55, 2.5, 0.22, 1.51);
    for (const x of [-3.76, -2.69]) {
      cylinder(base, steel, x, 2.8, -1.55, 0.47, 0.085);
      const fan = cylinder(base, ink, x, 2.86, -1.55, 0.4, 0.06);
      for (let i = 0; i < 3; i++)
        box(fan, chrome, 0, 0.05, 0, 0.72, 0.036, 0.1).rotation.y =
          (i * Math.PI) / 3;
      cylinder(base, cyan, x, 2.94, -1.55, 0.12, 0.06);
      moves.push((t) => {
        fan.rotation.y = -t * 1.9;
      });
    }
    for (const x of [-4, -2, 0, 2, 4])
      cylinder(base, enamel, x, 1.34, -2.38, 0.044, 0.8);
    for (const y of [1.32, 1.73])
      box(base, enamel, 0, y, -2.38, 8.08, 0.08, 0.08);
    // Два звена одинаковой длины. Локоть лежит на серединном перпендикуляре
    // между плечом и кистью. Захват остаётся параллельным крышке коробки.
    const robotX = pitch / 2 + labelX;
    cylinder(base, steel, robotX, 1.12, -1.46, 0.89, 0.34);
    cylinder(base, navy, robotX, 1.52, -1.46, 0.68, 0.5);
    cylinder(base, ink, robotX, 1.81, -1.46, 0.58, 0.12);
    box(base, enamel, robotX, 2.06, -1.46, 0.78, 0.56, 0.78);
    function joint(radius: number) {
      const g = group(robotX, 0, 0);
      cylinder(g, navy, 0, 0, 0, radius, 0.79).rotation.z = Math.PI / 2;
      cylinder(g, steel, 0.415, 0, 0, radius * 0.73, 0.1).rotation.z =
        Math.PI / 2;
      cylinder(g, cyan, 0.481, 0, 0, radius * 0.38, 0.042).rotation.z =
        Math.PI / 2;
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        cylinder(
          g,
          porcelain,
          0.475,
          radius * 0.57 * Math.cos(a),
          radius * 0.57 * Math.sin(a),
          0.035,
          0.04,
          6,
        ).rotation.z = Math.PI / 2;
      }
      return g;
    }
    const length = 1.86;
    const links = [0, 1].map(() => {
      const g = group(robotX, 0, 0);
      box(g, enamel, 0, 0, 0, 0.61, length, 0.55);
      box(g, steel, 0.311, 0, 0, 0.035, 0.83, 0.17);
      return g;
    });
    const shoulder = joint(0.48),
      elbow = joint(0.42),
      wrist = joint(0.32);
    shoulder.position.set(robotX, 2.32, -1.46);
    const head = group(robotX, 0, 0);
    cylinder(head, chrome, 0, -0.325, 0, 0.142, 0.5);
    box(head, steel, 0, -0.59, 0, 0.55, 0.17, 0.61);
    box(head, ice, 0, -0.71, 0, 0.46, 0.075, 0.53);
    moves.push((t) => {
      const u = cycle(t),
        reach =
          ease((u - 0.35) / 0.29) -
          ease((u - 0.88) / 0.22) +
          1 -
          ease((u + 0.12) / 0.22);
      const down = ease((u - 0.6) / (contact - 0.6)) - ease((u - 0.8) / 0.16);
      const dy = 1.6 - 0.5085 * down,
        dz = 1.21 + (beltZ + labelZ + 0.25) * reach;
      const offset = Math.sqrt(length ** 2 / (dy * dy + dz * dz) - 0.25);
      elbow.position.set(
        robotX,
        2.32 + dy / 2 + dz * offset,
        -1.46 + dz / 2 - dy * offset,
      );
      wrist.position.set(robotX, 2.32 + dy, -1.46 + dz);
      head.position.copy(wrist.position);
      const joints = [shoulder, elbow, wrist];
      links.forEach((g, i) => {
        const a = joints[i].position,
          b = joints[i + 1].position;
        g.position.lerpVectors(a, b, 0.5);
        g.rotation.x = Math.atan2(b.z - a.z, b.y - a.y);
      });
    });
  }
  /** Роликовая секция. Высота оси и радиус задают высоту опоры коробки. */
  function conveyor() {
    datum(2.6, 1.42, 3.8);
    for (const z of [-1.12, 1.12]) {
      for (const x of [-1.95, 1.95]) rail(base, x, z, 1.23);
      box(base, chrome, 0, 1.17, z, 5.25, 0.33, 0.13);
      box(base, porcelain, 0, 0.39, z, 4, 0.1, 0.1);
    }
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.34;
      cylinder(base, porcelain, x, 1.22, 0, 0.16, 2.14).rotation.x =
        Math.PI / 2;
      bolt(base, x, 1.21, 1.2, 0.06);
    }
    for (const z of [-1.28, 1.28]) {
      box(base, porcelain, -0.56, 2.25, z, 0.58, 2.42, 0.24);
      box(base, enamel, -0.56, 2.17, z + 0.13, 0.34, 1.95, 0.05);
      for (const y of [1.32, 3.17]) bolt(base, -0.56, y, z + 0.17);
    }
    box(base, chrome, -0.56, 3.53, 0, 0.72, 0.24, 2.92);
    for (let i = -4; i <= 4; i++)
      box(base, ink, -0.56, 3.665, i * 0.22, 0.44, 0.03, 0.046);
    if (code === "404") {
      const carriage = group(-0.56, 3.27, 0);
      box(carriage, ink, 0, 0, 0, 0.5, 0.24, 0.68);
      cylinder(carriage, cyan, 0, -0.17, 0, 0.2, 0.16);
      const cartonLine = ghost.clone();
      cartonLine.color.setHex(0x006b97);
      cartonLine.opacity = 1;
      const outline = new T.LineSegments(
        new T.EdgesGeometry(new T.BoxGeometry(1.46, 1.24, 1.36)),
        cartonLine,
      );
      outline.computeLineDistances();
      outline.position.set(0.9, 2, 0);
      base.add(outline);
      // Подвижная головка проходит над контуром отсутствующего груза.
      for (const z of [-0.24, 0.24]) {
        box(base, chrome, 0.41, 3.37, z, 2.56, 0.12, 0.09);
      }
      const beam = part(
        carriage,
        new T.PlaneGeometry(1.34, 1.63),
        enamel,
        0,
        -1.075,
        0,
        false,
      );
      beam.rotation.y = Math.PI / 2;
      beam.material = new T.MeshStandardMaterial({
        color: cyan,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.23,
        depthWrite: false,
      });
      for (const sign of [-1, 1]) {
        guide(
          [
            [0, -0.26, 0],
            [0, -1.89, sign * 0.67],
          ],
          false,
          carriage,
        );
        guide(
          [
            [0.17, 2.62, sign * 0.12],
            [1.63, 2.62, sign * 0.12],
          ],
          true,
        );
      }
      moves.push((t) => {
        carriage.position.x = 0.9 + 0.65 * Math.sin(t * 0.85);
      });
    } else {
      const gate = group(-0.56, 0, 0);
      box(gate, enamel, 0, 2.76, 0, 0.16, 0.22, 2.34);
      for (let j = -5; j <= 5; j++)
        box(gate, chrome, 0, 2.13, j * 0.197, 0.09, 1.17, 0.084);
      box(gate, navy, 0, 1.56, 0, 0.21, 0.17, 2.32);
      for (let j = -2; j <= 2; j++)
        box(
          gate,
          porcelain,
          0.086,
          2.76,
          j * 0.39,
          0.01,
          0.205,
          0.135,
        ).rotation.x = 0.4;
      for (const z of [-0.95, 0.95])
        cylinder(base, steel, -0.56, 3.91, z, 0.115, 0.54);
      moves.push((t) => {
        gate.position.y = 0.12 * (1 + Math.sin(t * 1.2));
      });
    }
  }
  /** Дозатор с видимой отсечкой потока между воронкой и приёмным стаканом. */
  function dispenser() {
    datum(1.67, 1.55, 4.14);
    for (const x of [-1.36, 1.36])
      for (const z of [-1.42, 1.42]) rail(base, x, z, 3.52);
    for (const z of [-1.42, 1.42]) {
      box(base, chrome, 0, 3.42, z, 2.95, 0.18, 0.2);
      for (const x of [-1.34, 1.34]) bolt(base, x, 3.42, z + 0.12);
      for (const x of [-0.55, 0.55])
        box(base, steel, x, 3.32, z * 0.85, 0.14, 0.22, 0.52);
    }
    cylinder(base, porcelain, 0, 3.48, 0, 1.24, 1.05);
    for (const y of [2.98, 3.92, 4.06])
      cylinder(base, y === 3.92 ? cyan : chrome, 0, y, 0, 1.31, 0.11);
    cylinder(base, porcelain, 0, 4.16, 0, 0.73, 0.11);
    cylinder(base, steel, 0, 4.27, 0, 0.27, 0.12);
    part(
      base,
      new T.CylinderGeometry(1.23, 0.27, 0.99, 48),
      chrome,
      0,
      2.45,
      0,
    );
    cylinder(base, navy, 0, 1.81, 0, 0.31, 0.32);
    cylinder(base, porcelain, 0, 1.59, 0, 0.18, 0.2);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      cylinder(
        base,
        ink,
        Math.cos(a) * 1.15,
        4.13,
        Math.sin(a) * 1.15,
        0.048,
        0.045,
        6,
      );
    }
    const slide = box(base, ink, 0, 1.81, 0, 1.68, 0.112, 0.29);
    moves.push((t) => {
      slide.position.x = 0.31 * Math.sin(t * 2);
    });
    cylinder(base, chrome, 0, 0.14, 0, 1.2, 0.24);
    cylinder(base, enamel, 0, 0.47, 0, 0.68, 0.46);
    cylinder(base, porcelain, 0, 0.7, 0, 0.74, 0.09);
    cylinder(base, ink, 0, 0.75, 0, 0.61, 0.022);
    for (let i = 0; i < 14; i++) {
      const bead = part(
        base,
        new T.SphereGeometry(0.037, 10, 8),
        steel,
        Math.sin(i) * 0.1,
        1,
        Math.cos(i) * 0.08,
        false,
      );
      moves.push((t) => {
        const progress = (t * 1.42 + i / 14) % 1;
        bead.position.y = 1.5 - 0.82 * progress ** 2;
      });
    }
  }
  function controller() {
    datum(2.07, 1.91, 3.55);
    for (const x of [-1.88, 1.88]) {
      for (const y of [0.5, 3.19])
        box(base, chrome, x, y, -0.55, 0.18, 0.2, 2.4);
      box(base, porcelain, x, 1.85, -1.64, 0.18, 2.78, 0.18);
    }
    box(base, ink, 0, 1.84, -1.57, 3.76, 2.52, 0.17);
    for (let i = 0; i < 5; i++) {
      const slot = group((i - 2) * 0.73, 1.85, 0);
      box(slot, chrome, 0, 0, -0.48, 0.57, 2.19, 1.97);
      if (i >= 3) {
        for (let j = 0; j < 10; j++)
          box(slot, steel, 0.286, 0.48, 0.15 - j * 0.14, 0.015, 0.76, 0.045);
        box(slot, steel, 0.293, -0.51, -0.52, 0.02, 0.56, 1.46);
        for (let j = 0; j < 5; j++)
          box(
            slot,
            porcelain,
            0.313,
            -0.51,
            -0.02 - j * 0.25,
            0.05,
            0.32,
            0.16,
          );
      }
      for (let j = 0; j < 7; j++)
        box(slot, chrome, 0, 1.11, -1.24 + j * 0.245, 0.52, 0.06, 0.12);
      box(slot, i === 3 ? enamel : porcelain, 0, 0, 0.58, 0.68, 2.72, 0.18);
      for (const y of [-1.17, 1.17]) bolt(slot, 0, y, 0.682);
      for (let j = 0; j < 6; j++)
        box(slot, ink, 0, 0.92 - j * 0.129, 0.68, 0.35, 0.038, 0.03);
      for (let j = 0; j < 2; j++) {
        box(slot, chrome, 0, -0.14 - j * 0.58, 0.71, 0.42, 0.48, 0.12);
        box(
          slot,
          i === 3 ? cyan : navy,
          0,
          -0.14 - j * 0.58,
          0.78,
          0.28,
          0.26,
          0.04,
        );
      }
      if (i === 3) {
        moves.push((t) => {
          slot.position.z = 1.48 + 0.38 * Math.cos(t * 0.8);
        });
        for (const y of [0.6, 3.1])
          guide(
            [
              [0.73, y, -1.4],
              [0.73, y, 3],
            ],
            true,
          );
      }
    }
  }
  function gearbox() {
    datum(2.42, 1.68, 3.95);
    box(base, porcelain, 0, 1.95, -1.03, 4.24, 3.08, 0.24);
    for (const x of [-1.92, 1.92])
      for (const y of [0.61, 3.29]) {
        bolt(base, x, y, -0.87, 0.102);
        guide(
          [
            [x, y, -1.68],
            [x, y, 1.67],
          ],
          true,
        );
      }
    // Посадочные места подшипников и неподвижные опоры редуктора.
    for (const x of [-1.82, 1.82]) {
      box(base, chrome, x, 0.22, -1.03, 0.28, 0.44, 0.28);
      box(base, steel, x, 0.06, -1.03, 0.64, 0.12, 1.22);
      bolt(base, x, 0.21, -0.86);
    }
    function gear(x: number, y: number, n: number, c: number) {
      for (const [radius, depth, z, color] of [
        [0.72, 0.19, -0.84, chrome],
        [0.54, 0.18, -0.68, navy],
        [0.36, 0.18, -0.54, porcelain],
      ]) {
        cylinder(base, color, x, y, z, radius, depth).rotation.x = Math.PI / 2;
      }
      for (let j = 0; j < 8; j++) {
        const angle = (j * Math.PI) / 4;
        bolt(
          base,
          x + 0.63 * Math.cos(angle),
          y + 0.63 * Math.sin(angle),
          -0.716,
          0.056,
        );
      }
      const g = group(x, y, -0.08);
      const shape = new T.Shape(),
        r = n * 0.064;
      for (let j = 0; j < n * 4; j++) {
        const a = (j * Math.PI) / (2 * n),
          d = r + (j % 4 < 2 ? 0.093 : -0.093);
        if (j) shape.lineTo(d * Math.cos(a), d * Math.sin(a));
        else shape.moveTo(d, 0);
      }
      shape.closePath();
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3,
          hole = new T.Path();
        hole.absarc(
          0.59 * r * Math.cos(a),
          0.59 * r * Math.sin(a),
          0.155 * r,
          0,
          2 * Math.PI,
          true,
        );
        shape.holes.push(hole);
      }
      part(
        g,
        new T.ExtrudeGeometry(shape, {
          depth: 0.42,
          bevelEnabled: false,
          curveSegments: 8,
        }),
        c,
        0,
        0,
        0,
      );
      cylinder(g, chrome, 0, 0, 0.45, 0.28, 0.21).rotation.x = Math.PI / 2;
      cylinder(g, steel, 0, 0, -0.08, 0.19, 2.52).rotation.x = Math.PI / 2;
      const cap = group(x, y, 1.45);
      cylinder(cap, porcelain, 0, 0, 0, 0.39, 0.18).rotation.x = Math.PI / 2;
      cylinder(cap, cyan, 0, 0, 0.12, 0.25, 0.135, 6).rotation.x = Math.PI / 2;
      bolt(cap, 0, 0, 0.19, 0.12);
      guide(
        [
          [x, y, -1.8],
          [x, y, 2.6],
        ],
        true,
      );
      moves.push((t) => {
        cap.position.z = 1.55 + 0.21 * Math.cos(t);
      });
      return g;
    }
    const big = gear(-0.79, 1.86, 18, enamel),
      small = gear(1.13, 1.86, 12, porcelain);
    // Делительные радиусы пропорциональны числу зубьев, угловые скорости обратно пропорциональны.
    moves.push((t) => {
      big.rotation.z = t * 0.18;
      small.rotation.z = -big.rotation.z * 1.5 + Math.PI / 24;
    });
  }
  switch (code) {
    case "line":
      productionLine();
      break;
    case "offline":
      connector();
      break;
    case "404":
    case "403":
      conveyor();
      break;
    case "429":
      dispenser();
      break;
    case "500":
      gearbox();
      break;
    case "503":
      controller();
      break;
  }
  const sky = new T.HemisphereLight(0xffffff, 0xdfe7f3, 1.99);
  const sun = new T.DirectionalLight(0xffffff, 1.86);
  sun.position.set(-5, 8, 4);
  scene.add(sky, sun);
  const angle =
    code === "offline" ? 0.72 : line ? 0.56 : code === "500" ? 0.49 : 0.65;
  const targetY = line ? 2.16 : code === "429" ? 2.18 : 1.9;
  camera.position.set(
    12 * Math.sin(angle),
    targetY + (line ? 7 : 6.7),
    12 * Math.cos(angle),
  );
  camera.lookAt(0, targetY, 0);
  let frame = 0,
    last = 0,
    elapsed = 0,
    playing = false;
  function draw() {
    moves.forEach((move) => move(elapsed));
    render.render(scene, camera);
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    elapsed += Math.min(0.08, (now - last) / 1000);
    last = now;
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (playing && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const w = Math.max(
      1,
      Math.min(
        1500,
        Math.round(canvas.clientWidth * Math.max(1.5, devicePixelRatio)),
      ),
    );
    render.setSize(w, Math.round(w / 1.4), false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  resize();
  return {
    play(run: boolean) {
      playing = run;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      const used = new Set<T.Material>([
        ...materials.values(),
        fine,
        ghost,
        stroke,
      ]);
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Line) {
          o.geometry.dispose();
          used.add(o.material);
        }
      });
      used.forEach((material) => material.dispose());
      render.dispose();
    },
  };
}
