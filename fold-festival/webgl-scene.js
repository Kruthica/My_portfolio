(() => {
  const canvas = document.querySelector("#fold-webgl-scene");
  if (!canvas) {
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) {
    return;
  }

  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "high-performance"
  });

  if (!gl) {
    console.warn("[FOLD WebGL] WebGL 2 is unavailable; using the static scenery fallback.");
    return;
  }

  const vertexSource = `#version 300 es
    layout(location = 0) in vec3 a_position;
    layout(location = 1) in vec3 a_normal;
    layout(location = 2) in vec3 a_color;

    uniform mat4 u_projection;
    uniform mat4 u_view;
    uniform mat4 u_model;

    out vec3 v_normal;
    out vec3 v_color;
    out float v_depth;

    void main() {
      vec4 viewPosition = u_view * u_model * vec4(a_position, 1.0);
      gl_Position = u_projection * viewPosition;
      v_normal = normalize(mat3(u_model) * a_normal);
      v_color = a_color;
      v_depth = -viewPosition.z;
    }
  `;

  const fragmentSource = `#version 300 es
    precision highp float;

    in vec3 v_normal;
    in vec3 v_color;
    in float v_depth;

    uniform vec3 u_light_direction;
    uniform vec3 u_fog_color;
    uniform vec3 u_tint;
    uniform vec3 u_object_tint;
    uniform float u_fog_near;
    uniform float u_fog_far;
    uniform float u_emissive;
    uniform float u_opacity;

    out vec4 out_color;

    void main() {
      float diffuse = max(dot(normalize(v_normal), normalize(u_light_direction)), 0.0);
      float lighting = 0.42 + diffuse * 0.66;
      vec3 color = v_color * u_tint * u_object_tint * lighting;
      color += v_color * u_emissive;
      float fog = clamp((v_depth - u_fog_near) / (u_fog_far - u_fog_near), 0.0, 1.0);
      color = mix(color, u_fog_color, fog * 0.88);
      out_color = vec4(color, u_opacity);
    }
  `;

  const skyVertexSource = `#version 300 es
    precision highp float;
    out vec2 v_uv;

    void main() {
      vec2 position = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
      v_uv = position * 0.5;
      gl_Position = vec4(position - 1.0, 0.999, 1.0);
    }
  `;

  const skyFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_uv;

    uniform vec3 u_sky_top;
    uniform vec3 u_sky_horizon;
    uniform vec3 u_sky_bottom;
    uniform vec3 u_sky_glow;
    uniform float u_star_amount;

    out vec4 out_color;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      float horizonBlend = smoothstep(0.0, 0.68, v_uv.y);
      vec3 color = mix(u_sky_bottom, u_sky_horizon, horizonBlend);
      color = mix(color, u_sky_top, smoothstep(0.52, 1.0, v_uv.y));

      float glow = exp(-pow((v_uv.y - 0.43) * 6.5, 2.0)) * 0.42;
      color = mix(color, u_sky_glow, glow);

      vec2 cell = floor(v_uv * vec2(88.0, 135.0));
      float star = step(0.997, hash(cell));
      float twinkle = 1.0 - smoothstep(0.02, 0.12, length(fract(v_uv * vec2(88.0, 135.0)) - 0.5));
      color += vec3(0.94, 0.82, 0.78) * star * twinkle * u_star_amount;

      out_color = vec4(color, 1.0);
    }
  `;

  const stateByName = {
    hero: {
      top: [0.22, 0.19, 0.34],
      horizon: [0.65, 0.43, 0.56],
      bottom: [0.88, 0.59, 0.52],
      glow: [0.96, 0.70, 0.57],
      fog: [0.52, 0.38, 0.52],
      tint: [1.0, 0.94, 0.98],
      light: [-0.46, 0.82, 0.43],
      camera: [0, 7.3, 29],
      target: [0, 1.8, -2],
      balloon: [7.4, 6.7, 1],
      sun: [-9, 10, -15],
      moon: [10, 10, -16],
      sunWeight: 1,
      moonWeight: 0,
      stars: 0.04
    },
    films: {
      top: [0.28, 0.21, 0.39],
      horizon: [0.69, 0.47, 0.59],
      bottom: [0.84, 0.56, 0.51],
      glow: [0.94, 0.65, 0.54],
      fog: [0.53, 0.38, 0.52],
      tint: [0.98, 0.9, 1.0],
      light: [-0.52, 0.78, 0.44],
      camera: [1.1, 6.6, 27.5],
      target: [0, 1.1, -2],
      balloon: [8.2, 8.0, 0],
      sun: [-8, 9, -15],
      moon: [10, 10, -16],
      sunWeight: 0.82,
      moonWeight: 0,
      stars: 0.08
    },
    venue: {
      top: [0.33, 0.23, 0.4],
      horizon: [0.78, 0.52, 0.55],
      bottom: [0.93, 0.67, 0.53],
      glow: [0.99, 0.75, 0.56],
      fog: [0.62, 0.43, 0.49],
      tint: [1.0, 0.93, 0.87],
      light: [-0.62, 0.73, 0.42],
      camera: [-1.6, 7.4, 28],
      target: [0, 1.9, -2.5],
      balloon: [6.8, 7.1, -0.5],
      sun: [-9, 9, -15],
      moon: [10, 10, -16],
      sunWeight: 0.92,
      moonWeight: 0.08,
      stars: 0.03
    },
    journal: {
      top: [0.075, 0.085, 0.16],
      horizon: [0.19, 0.16, 0.27],
      bottom: [0.1, 0.09, 0.17],
      glow: [0.33, 0.22, 0.31],
      fog: [0.16, 0.14, 0.24],
      tint: [0.56, 0.58, 0.84],
      light: [-0.2, 0.88, 0.35],
      camera: [0.2, 5.2, 27],
      target: [0, 1.1, -2],
      balloon: [-7.2, 0.9, 1.2],
      sun: [-9, 10, -15],
      moon: [9, 10, -15],
      sunWeight: 0,
      moonWeight: 0.95,
      stars: 0.8
    },
    ending: {
      top: [0.23, 0.16, 0.29],
      horizon: [0.72, 0.4, 0.49],
      bottom: [0.9, 0.56, 0.47],
      glow: [0.98, 0.7, 0.55],
      fog: [0.5, 0.32, 0.44],
      tint: [1.0, 0.87, 0.84],
      light: [-0.57, 0.8, 0.4],
      camera: [-0.4, 7.1, 28],
      target: [0, 1.8, -2],
      balloon: [1.8, 6.8, 0],
      sun: [-8, 8.5, -15],
      moon: [9, 10, -15],
      sunWeight: 0.58,
      moonWeight: 0.62,
      stars: 0.11
    },
    footer: {
      top: [0.08, 0.1, 0.2],
      horizon: [0.18, 0.18, 0.3],
      bottom: [0.09, 0.1, 0.19],
      glow: [0.29, 0.24, 0.37],
      fog: [0.14, 0.15, 0.26],
      tint: [0.65, 0.69, 0.91],
      light: [-0.2, 0.88, 0.44],
      camera: [0.8, 4.9, 27],
      target: [0, 0.9, -2],
      balloon: [-1.5, 2.1, 0],
      sun: [-9, 10, -15],
      moon: [8.8, 9.6, -15],
      sunWeight: 0,
      moonWeight: 1,
      stars: 0.7
    }
  };

  const hosts = Array.from(document.querySelectorAll("[data-scene-host]"));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smoothstep = (value) => value * value * (3 - 2 * value);

  let renderer = null;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let projection = new Float32Array(16);

  function normalize(vector) {
    const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
    return [vector[0] / length, vector[1] / length, vector[2] / length];
  }

  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function subtract(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function viewMatrix(eye, center) {
    const zAxis = normalize(subtract(eye, center));
    const xAxis = normalize(cross([0, 1, 0], zAxis));
    const yAxis = cross(zAxis, xAxis);
    const matrix = new Float32Array(16);

    matrix[0] = xAxis[0];
    matrix[1] = yAxis[0];
    matrix[2] = zAxis[0];
    matrix[4] = xAxis[1];
    matrix[5] = yAxis[1];
    matrix[6] = zAxis[1];
    matrix[8] = xAxis[2];
    matrix[9] = yAxis[2];
    matrix[10] = zAxis[2];
    matrix[12] = -dot(xAxis, eye);
    matrix[13] = -dot(yAxis, eye);
    matrix[14] = -dot(zAxis, eye);
    matrix[15] = 1;

    return matrix;
  }

  function modelMatrix(position, yaw, roll) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cz = Math.cos(roll);
    const sz = Math.sin(roll);
    const matrix = new Float32Array(16);

    matrix[0] = cy * cz;
    matrix[1] = sz;
    matrix[2] = -sy * cz;
    matrix[4] = -cy * sz;
    matrix[5] = cz;
    matrix[6] = sy * sz;
    matrix[8] = sy;
    matrix[9] = 0;
    matrix[10] = cy;
    matrix[12] = position[0];
    matrix[13] = position[1];
    matrix[14] = position[2];
    matrix[15] = 1;

    return matrix;
  }

  function projectionMatrix(fieldOfView, aspect, near, far) {
    const scale = 1 / Math.tan(fieldOfView / 2);
    const matrix = new Float32Array(16);

    matrix[0] = scale / aspect;
    matrix[5] = scale;
    matrix[10] = (far + near) / (near - far);
    matrix[11] = -1;
    matrix[14] = (2 * far * near) / (near - far);

    return matrix;
  }

  function makeShader(type, source, label) {
    const shader = gl.createShader(type);
    if (!shader) {
      console.error(`[FOLD WebGL] Could not allocate the ${label} shader.`);
      return null;
    }

    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(`[FOLD WebGL] ${label} shader compilation failed:`, gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }

    return shader;
  }

  function makeProgram(vertexText, fragmentText, label) {
    const vertexShader = makeShader(gl.VERTEX_SHADER, vertexText, `${label} vertex`);
    const fragmentShader = makeShader(gl.FRAGMENT_SHADER, fragmentText, `${label} fragment`);
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      return null;
    }

    const program = gl.createProgram();
    if (!program) {
      console.error(`[FOLD WebGL] Could not allocate the ${label} program.`);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return null;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(`[FOLD WebGL] ${label} program linking failed:`, gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }

    return program;
  }

  function hexColor(hex) {
    const value = hex.replace("#", "");
    return [
      parseInt(value.slice(0, 2), 16) / 255,
      parseInt(value.slice(2, 4), 16) / 255,
      parseInt(value.slice(4, 6), 16) / 255
    ];
  }

  function multiplyColor(color, factor) {
    return color.map((component) => clamp(component * factor, 0, 1));
  }

  function mixColor(a, b, amount) {
    return a.map((component, index) => component + (b[index] - component) * amount);
  }

  function makeBuilder() {
    return { data: [] };
  }

  function addTriangle(builder, a, b, c, color, normalHint = null) {
    let normal = normalize(cross(subtract(b, a), subtract(c, a)));
    if (normalHint && dot(normal, normalHint) < 0) {
      normal = normal.map((component) => -component);
    }

    for (const point of [a, b, c]) {
      builder.data.push(
        point[0], point[1], point[2],
        normal[0], normal[1], normal[2],
        color[0], color[1], color[2]
      );
    }
  }

  function makeMesh(builder, label) {
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    if (!vao || !buffer) {
      console.error(`[FOLD WebGL] Could not allocate geometry for ${label}.`);
      if (vao) gl.deleteVertexArray(vao);
      if (buffer) gl.deleteBuffer(buffer);
      return null;
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.data), gl.STATIC_DRAW);
    const stride = 9 * Float32Array.BYTES_PER_ELEMENT;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 6 * Float32Array.BYTES_PER_ELEMENT);
    gl.bindVertexArray(null);

    return { vao, count: builder.data.length / 9, label };
  }

  function addEllipsoid(builder, center, radii, color, segments = 14, rings = 9) {
    const points = [];
    for (let ring = 0; ring <= rings; ring += 1) {
      const latitude = (ring / rings) * Math.PI;
      const row = [];
      for (let segment = 0; segment <= segments; segment += 1) {
        const longitude = (segment / segments) * Math.PI * 2;
        const unit = [
          Math.sin(latitude) * Math.cos(longitude),
          Math.cos(latitude),
          Math.sin(latitude) * Math.sin(longitude)
        ];
        row.push([
          center[0] + unit[0] * radii[0],
          center[1] + unit[1] * radii[1],
          center[2] + unit[2] * radii[2]
        ]);
      }
      points.push(row);
    }

    for (let ring = 0; ring < rings; ring += 1) {
      for (let segment = 0; segment < segments; segment += 1) {
        const a = points[ring][segment];
        const b = points[ring + 1][segment];
        const c = points[ring][segment + 1];
        const d = points[ring + 1][segment + 1];
        const centerPoint = [
          center[0] + (a[0] + b[0] + c[0] + d[0] - center[0] * 4) / 4,
          center[1] + (a[1] + b[1] + c[1] + d[1] - center[1] * 4) / 4,
          center[2] + (a[2] + b[2] + c[2] + d[2] - center[2] * 4) / 4
        ];
        const normalHint = normalize([
          (centerPoint[0] - center[0]) / (radii[0] * radii[0]),
          (centerPoint[1] - center[1]) / (radii[1] * radii[1]),
          (centerPoint[2] - center[2]) / (radii[2] * radii[2])
        ]);
        addTriangle(builder, a, b, c, color, normalHint);
        addTriangle(builder, c, b, d, color, normalHint);
      }
    }
  }

  function createTerrain(baseColorHex, baseY, amplitude, seed, zStart, zEnd, roughness) {
    const builder = makeBuilder();
    const color = hexColor(baseColorHex);
    const snow = hexColor("#f0d9ce");
    const xSegments = 84;
    const zSegments = 22;
    const width = 54;
    const depth = zEnd - zStart;
    const peaks = Array.from({ length: 7 }, (_, index) => ({
      x: -25 + index * 8.2 + Math.sin(seed + index * 1.7) * 1.8,
      z: (zStart + zEnd) / 2 + Math.sin(seed * 1.4 + index * 2.3) * depth * 0.19,
      radiusX: 3.2 + (index % 3) * 1.15,
      radiusZ: depth * (0.28 + (index % 2) * 0.08),
      strength: 0.82 + ((index * 13 + seed * 5) % 7) * 0.07
    }));

    function ridge(x, z) {
      let height = 0.08 * Math.sin(x * 0.2 + z * 0.22 + seed);
      for (const peak of peaks) {
        const distanceX = (x - peak.x) / peak.radiusX;
        const distanceZ = (z - peak.z) / peak.radiusZ;
        height += Math.exp(-(distanceX * distanceX * 0.82 + distanceZ * distanceZ * 0.9)) * peak.strength;
      }
      return height;
    }

    const grid = [];
    for (let zIndex = 0; zIndex <= zSegments; zIndex += 1) {
      const depth = zIndex / zSegments;
      const z = zStart + (zEnd - zStart) * depth;
      const row = [];
      for (let xIndex = 0; xIndex <= xSegments; xIndex += 1) {
        const x = -width / 2 + (xIndex / xSegments) * width;
        const mountain = ridge(x, z);
        const irregularity = Math.sin(x * 0.57 + z * 0.61 + seed) * roughness
          + Math.sin(x * 0.23 - z * 0.31 + seed * 2) * roughness * 0.52;
        const y = baseY + mountain * amplitude + irregularity;
        const snowAmount = clamp((mountain - 0.55) * 0.25, 0, 0.48);
        const facet = 0.87 + ((xIndex * 17 + zIndex * 11 + seed * 3) % 9) * 0.024;
        const vertexColor = multiplyColor(mixColor(color, snow, snowAmount), facet);
        row.push({ point: [x, y, z], color: vertexColor });
      }
      grid.push(row);
    }

    for (let zIndex = 0; zIndex < zSegments; zIndex += 1) {
      for (let xIndex = 0; xIndex < xSegments; xIndex += 1) {
        const a = grid[zIndex][xIndex];
        const b = grid[zIndex][xIndex + 1];
        const c = grid[zIndex + 1][xIndex];
        const d = grid[zIndex + 1][xIndex + 1];
        const up = [0, 1, 0];
        addTriangle(builder, a.point, c.point, b.point, mixColor(a.color, c.color, 0.5), up);
        addTriangle(builder, b.point, c.point, d.point, mixColor(b.color, d.color, 0.5), up);
      }
    }

    return makeMesh(builder, `terrain-${seed}`);
  }

  function valleyHeight(x, z) {
    return -5.7
      + Math.sin(x * 0.19 + z * 0.16) * 0.22
      + Math.sin(x * 0.37 - z * 0.2) * 0.1;
  }

  function createValleyFloor() {
    const builder = makeBuilder();
    const baseColor = hexColor("#34384e");
    const xSegments = 48;
    const zSegments = 22;
    const width = 54;
    const zStart = -2.5;
    const zEnd = 18;
    const grid = [];

    for (let zIndex = 0; zIndex <= zSegments; zIndex += 1) {
      const z = zStart + (zEnd - zStart) * (zIndex / zSegments);
      const row = [];
      for (let xIndex = 0; xIndex <= xSegments; xIndex += 1) {
        const x = -width / 2 + (xIndex / xSegments) * width;
        const factor = 0.84 + ((xIndex * 5 + zIndex * 7) % 8) * 0.025;
        row.push({
          point: [x, valleyHeight(x, z), z],
          color: multiplyColor(baseColor, factor)
        });
      }
      grid.push(row);
    }

    for (let zIndex = 0; zIndex < zSegments; zIndex += 1) {
      for (let xIndex = 0; xIndex < xSegments; xIndex += 1) {
        const a = grid[zIndex][xIndex];
        const b = grid[zIndex][xIndex + 1];
        const c = grid[zIndex + 1][xIndex];
        const d = grid[zIndex + 1][xIndex + 1];
        const up = [0, 1, 0];
        addTriangle(builder, a.point, c.point, b.point, mixColor(a.color, c.color, 0.5), up);
        addTriangle(builder, b.point, c.point, d.point, mixColor(b.color, d.color, 0.5), up);
      }
    }

    return makeMesh(builder, "near-valley-floor");
  }

  function addFrustum(builder, x, y, z, bottomRadius, topRadius, height, color, segments = 8) {
    for (let segment = 0; segment < segments; segment += 1) {
      const angleA = (segment / segments) * Math.PI * 2;
      const angleB = ((segment + 1) / segments) * Math.PI * 2;
      const a = [x + Math.cos(angleA) * bottomRadius, y, z + Math.sin(angleA) * bottomRadius];
      const b = [x + Math.cos(angleB) * bottomRadius, y, z + Math.sin(angleB) * bottomRadius];
      const c = [x + Math.cos(angleA) * topRadius, y + height, z + Math.sin(angleA) * topRadius];
      const d = [x + Math.cos(angleB) * topRadius, y + height, z + Math.sin(angleB) * topRadius];
      const normalHint = normalize([Math.cos((angleA + angleB) / 2), 0.15, Math.sin((angleA + angleB) / 2)]);
      addTriangle(builder, a, c, b, color, normalHint);
      addTriangle(builder, b, c, d, color, normalHint);
    }
  }

  function createForest() {
    const builder = makeBuilder();
    const treeCount = window.innerWidth < 650 ? 17 : 29;
    const deepGreen = hexColor("#273344");
    const branchColors = [
      hexColor("#344051"),
      hexColor("#414252"),
      hexColor("#514558"),
      hexColor("#635063")
    ];

    for (let index = 0; index < treeCount; index += 1) {
      const seed = Math.sin(index * 127.1 + 4.3) * 43758.5453;
      const fraction = seed - Math.floor(seed);
      const x = -21 + (index / Math.max(treeCount - 1, 1)) * 42 + (fraction - 0.5) * 1.1;
      const z = 1.2 + fraction * 8.4;
      const height = 2.1 + fraction * 2.5;
      const y = valleyHeight(x, z);
      const radius = 0.58 + fraction * 0.45;

      addFrustum(builder, x, y, z, 0.12, 0.07, height * 0.28, deepGreen, 7);
      for (let tier = 0; tier < 4; tier += 1) {
        const tierY = y + height * (0.11 + tier * 0.17);
        const tierHeight = height * (0.43 - tier * 0.045);
        const tierRadius = radius * (1 - tier * 0.19);
        const shade = 0.9 + fraction * 0.18 + tier * 0.018;
        addFrustum(
          builder,
          x,
          tierY,
          z,
          tierRadius,
          0.015,
          tierHeight,
          multiplyColor(branchColors[tier], shade),
          7
        );
      }
    }

    return makeMesh(builder, "faceted-pine-forest");
  }

  function createCloudGroup(lumps, label) {
    const builder = makeBuilder();
    for (const lump of lumps) {
      addEllipsoid(
        builder,
        [lump[0], lump[1], lump[2]],
        [lump[3], lump[4], lump[5]],
        hexColor(lump[6]),
        14,
        9
      );
    }
    return makeMesh(builder, label);
  }

  function createBalloon() {
    const builder = makeBuilder();
    const segments = 32;
    const rings = 22;
    const height = 4.55;
    const envelopeColors = [hexColor("#f0b39e"), hexColor("#f3d9bd")];
    const rows = [];

    for (let ring = 0; ring <= rings; ring += 1) {
      const progress = ring / rings;
      const radius = 1.58 * Math.pow(Math.sin(Math.PI * progress), 0.58) * (0.68 + progress * 0.32);
      const row = [];
      for (let segment = 0; segment <= segments; segment += 1) {
        const angle = (segment / segments) * Math.PI * 2;
        row.push([
          Math.cos(angle) * radius,
          progress * height,
          Math.sin(angle) * radius
        ]);
      }
      rows.push(row);
    }

    for (let ring = 0; ring < rings; ring += 1) {
      for (let segment = 0; segment < segments; segment += 1) {
        const a = rows[ring][segment];
        const b = rows[ring + 1][segment];
        const c = rows[ring][segment + 1];
        const d = rows[ring + 1][segment + 1];
        const color = envelopeColors[Math.floor(segment / (segments / 8)) % 2];
        const normalHint = normalize([
          Math.cos(((segment + 0.5) / segments) * Math.PI * 2),
          0.16,
          Math.sin(((segment + 0.5) / segments) * Math.PI * 2)
        ]);
        addTriangle(builder, a, b, c, color, normalHint);
        addTriangle(builder, c, b, d, color, normalHint);
      }
    }

    const rope = hexColor("#574656");
    for (const x of [-0.33, 0.33]) {
      for (const z of [-0.18, 0.18]) {
        addFrustum(builder, x, -0.77, z, 0.018, 0.014, 0.76, rope, 5);
      }
    }

    addBox(builder, [0, -0.94, 0], [0.58, 0.34, 0.45], hexColor("#6b4c4a"));
    addBox(builder, [0, -0.75, 0], [0.64, 0.055, 0.51], hexColor("#8b6656"));
    return makeMesh(builder, "peach-cream-hot-air-balloon");
  }

  function addBox(builder, center, size, color) {
    const [x, y, z] = center;
    const [width, height, depth] = size;
    const x0 = x - width / 2;
    const x1 = x + width / 2;
    const y0 = y - height / 2;
    const y1 = y + height / 2;
    const z0 = z - depth / 2;
    const z1 = z + depth / 2;
    const faces = [
      [[x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1], [0, 0, 1]],
      [[x1, y0, z0], [x0, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]],
      [[x0, y0, z0], [x0, y0, z1], [x0, y1, z0], [x0, y1, z1], [-1, 0, 0]],
      [[x1, y0, z1], [x1, y0, z0], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]],
      [[x0, y1, z1], [x1, y1, z1], [x0, y1, z0], [x1, y1, z0], [0, 1, 0]],
      [[x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1], [0, -1, 0]]
    ];

    for (const [a, b, c, d, normal] of faces) {
      addTriangle(builder, a, b, c, color, normal);
      addTriangle(builder, b, d, c, color, normal);
    }
  }

  function createSphere(radius, color, label) {
    const builder = makeBuilder();
    addEllipsoid(builder, [0, 0, 0], [radius, radius, radius], hexColor(color), 18, 12);
    return makeMesh(builder, label);
  }

  function createRenderer() {
    const program = makeProgram(vertexSource, fragmentSource, "scene");
    const skyProgram = makeProgram(skyVertexSource, skyFragmentSource, "sky");
    if (!program || !skyProgram) {
      if (program) gl.deleteProgram(program);
      if (skyProgram) gl.deleteProgram(skyProgram);
      return null;
    }

    const sceneUniforms = {
      projection: gl.getUniformLocation(program, "u_projection"),
      view: gl.getUniformLocation(program, "u_view"),
      model: gl.getUniformLocation(program, "u_model"),
      light: gl.getUniformLocation(program, "u_light_direction"),
      fogColor: gl.getUniformLocation(program, "u_fog_color"),
      tint: gl.getUniformLocation(program, "u_tint"),
      objectTint: gl.getUniformLocation(program, "u_object_tint"),
      fogNear: gl.getUniformLocation(program, "u_fog_near"),
      fogFar: gl.getUniformLocation(program, "u_fog_far"),
      emissive: gl.getUniformLocation(program, "u_emissive"),
      opacity: gl.getUniformLocation(program, "u_opacity")
    };
    const skyUniforms = {
      top: gl.getUniformLocation(skyProgram, "u_sky_top"),
      horizon: gl.getUniformLocation(skyProgram, "u_sky_horizon"),
      bottom: gl.getUniformLocation(skyProgram, "u_sky_bottom"),
      glow: gl.getUniformLocation(skyProgram, "u_sky_glow"),
      stars: gl.getUniformLocation(skyProgram, "u_star_amount")
    };

    const terrain = [
      createTerrain("#77718c", -2.7, 7.8, 2, -22, -15, 0.34),
      createTerrain("#57546d", -3.75, 6.0, 5, -15, -8, 0.4),
      createTerrain("#393a51", -5.0, 4.15, 8, -8, -2.5, 0.48),
      createValleyFloor()
    ];
    const clouds = [
      {
        mesh: createCloudGroup([
          [0, 0, 0, 3.5, 0.9, 1.0, "#f5dfd0"],
          [-2.4, 0.35, 0.05, 2.0, 1.15, 1.1, "#f8e6d9"],
          [1.7, 0.45, 0.1, 2.2, 1.2, 1.0, "#f0d7cf"],
          [0.1, 0.82, 0.12, 2.2, 0.85, 0.95, "#fae7d8"]
        ], "left-volumetric-cloud"),
        position: [-11.2, 8.8, -8.3],
        drift: 0.7
      },
      {
        mesh: createCloudGroup([
          [0, 0, 0, 3.7, 1.0, 1.0, "#f1d8d1"],
          [-2.4, 0.48, 0.1, 2.2, 1.2, 1.1, "#f8e5d6"],
          [2.4, 0.3, 0.05, 1.9, 1.0, 1.0, "#f5dfd1"],
          [0.2, 0.83, 0.08, 2.2, 0.85, 0.9, "#f7e3d4"]
        ], "right-volumetric-cloud"),
        position: [10.8, 10.1, -10.5],
        drift: -0.58
      },
      {
        mesh: createCloudGroup([
          [0, 0, 0, 3.2, 0.78, 0.95, "#eacbd0"],
          [-2.1, 0.28, 0.1, 1.8, 1.05, 0.95, "#f2d9d2"],
          [2.15, 0.35, 0.02, 2.0, 0.95, 1.0, "#efd5d0"]
        ], "distant-low-cloud"),
        position: [-3.6, 5.0, -5.0],
        drift: 0.42
      }
    ];
    const meshes = {
      terrain: terrain.filter(Boolean),
      forest: createForest(),
      clouds: clouds.filter((cloud) => cloud.mesh),
      balloon: createBalloon(),
      sun: createSphere(2.1, "#f6c39f", "warm-sun"),
      moon: createSphere(1.48, "#f4e3d5", "moon")
    };
    const skyVao = gl.createVertexArray();
    if (!skyVao) {
      console.error("[FOLD WebGL] Could not allocate the sky vertex array.");
      gl.deleteProgram(program);
      gl.deleteProgram(skyProgram);
      return null;
    }

    return {
      program,
      skyProgram,
      skyVao,
      sceneUniforms,
      skyUniforms,
      meshes
    };
  }

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 650 ? 1.15 : 1.55);
    const width = Math.max(1, Math.floor(window.innerWidth * pixelRatio));
    const height = Math.max(1, Math.floor(window.innerHeight * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      canvasWidth = width;
      canvasHeight = height;
      gl.viewport(0, 0, width, height);
      projection = projectionMatrix(Math.PI / 3.45, width / height, 0.1, 100);
    }
  }

  function interpolate(a, b, amount) {
    return a.map((value, index) => value + (b[index] - value) * amount);
  }

  function sceneState() {
    if (!hosts.length) {
      return { state: stateByName.hero, progress: 0, stage: "hero" };
    }

    const scrollY = window.scrollY;
    const focusY = scrollY + window.innerHeight * 0.12;
    let activeIndex = hosts.findIndex((host) => {
      const rect = host.getBoundingClientRect();
      const top = rect.top + scrollY;
      return focusY >= top && focusY < top + rect.height;
    });

    if (activeIndex < 0) {
      activeIndex = focusY < hosts[0].getBoundingClientRect().top + scrollY ? 0 : hosts.length - 1;
    }

    const activeHost = hosts[activeIndex];
    const activeRect = activeHost.getBoundingClientRect();
    const activeTop = activeRect.top + scrollY;
    const progress = clamp((focusY - activeTop) / Math.max(activeRect.height, 1), 0, 1);
    const stage = stateByName[activeHost.dataset.sceneHost] || stateByName.hero;
    const nextHost = hosts[activeIndex + 1];
    const nextStage = nextHost ? stateByName[nextHost.dataset.sceneHost] || stage : stage;
    const blend = smoothstep(clamp((progress - 0.08) / 0.82, 0, 1));
    const state = {};

    for (const key of ["top", "horizon", "bottom", "glow", "fog", "tint", "light", "camera", "target", "balloon", "sun", "moon"]) {
      state[key] = interpolate(stage[key], nextStage[key], blend);
    }
    state.sunWeight = stage.sunWeight + (nextStage.sunWeight - stage.sunWeight) * blend;
    state.moonWeight = stage.moonWeight + (nextStage.moonWeight - stage.moonWeight) * blend;
    state.stars = stage.stars + (nextStage.stars - stage.stars) * blend;

    return { state, progress, stage: activeHost.dataset.sceneHost };
  }

  function drawMesh(mesh, position, yaw = 0, roll = 0, options = {}) {
    if (!mesh) {
      return;
    }

    const uniforms = renderer.sceneUniforms;
    gl.useProgram(renderer.program);
    gl.uniformMatrix4fv(uniforms.projection, false, projection);
    gl.uniformMatrix4fv(uniforms.view, false, renderer.view);
    gl.uniformMatrix4fv(uniforms.model, false, modelMatrix(position, yaw, roll));
    gl.uniform3fv(uniforms.light, renderer.state.light);
    gl.uniform3fv(uniforms.fogColor, renderer.state.fog);
    gl.uniform3fv(uniforms.tint, renderer.state.tint);
    gl.uniform3fv(uniforms.objectTint, options.tint || [1, 1, 1]);
    gl.uniform1f(uniforms.fogNear, 12);
    gl.uniform1f(uniforms.fogFar, 48);
    gl.uniform1f(uniforms.emissive, options.emissive || 0);
    gl.uniform1f(uniforms.opacity, options.opacity === undefined ? 1 : options.opacity);
    gl.depthMask(options.depthWrite === false ? false : true);
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    gl.bindVertexArray(null);
    gl.depthMask(true);
  }

  function drawSky(state) {
    const uniforms = renderer.skyUniforms;
    gl.useProgram(renderer.skyProgram);
    gl.uniform3fv(uniforms.top, state.top);
    gl.uniform3fv(uniforms.horizon, state.horizon);
    gl.uniform3fv(uniforms.bottom, state.bottom);
    gl.uniform3fv(uniforms.glow, state.glow);
    gl.uniform1f(uniforms.stars, state.stars);
    gl.depthMask(false);
    gl.bindVertexArray(renderer.skyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.depthMask(true);
  }

  function render() {
    frame = 0;
    if (document.hidden || !renderer) {
      return;
    }

    resizeCanvas();
    const scene = sceneState();
    const state = scene.state;
    const camera = state.camera.slice();
    const target = state.target.slice();
    camera[0] += pointerX * 0.85;
    camera[1] += pointerY * 0.45;
    target[0] += pointerX * 0.2;
    renderer.view = viewMatrix(camera, target);
    renderer.state = state;
    gl.clearColor(state.bottom[0], state.bottom[1], state.bottom[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    drawSky(state);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    for (let index = 0; index < renderer.meshes.terrain.length; index += 1) {
      drawMesh(renderer.meshes.terrain[index], [0, 0, 0]);
    }

    drawMesh(renderer.meshes.forest, [0, 0, 0]);

    for (const cloud of renderer.meshes.clouds) {
      const drift = scene.progress * cloud.drift;
      drawMesh(cloud.mesh, [cloud.position[0] + drift, cloud.position[1], cloud.position[2]]);
    }

    const balloonSway = Math.sin(scene.progress * Math.PI) * 0.08;
    drawMesh(renderer.meshes.balloon, state.balloon, balloonSway, Math.sin(scene.progress * Math.PI * 2) * 0.025);
    drawMesh(renderer.meshes.sun, state.sun, 0, 0, {
      tint: [1, 0.94, 0.82],
      opacity: state.sunWeight,
      emissive: 0.13,
      depthWrite: state.sunWeight > 0.96
    });
    drawMesh(renderer.meshes.moon, state.moon, 0, 0, {
      tint: [0.95, 0.94, 1],
      opacity: state.moonWeight,
      emissive: 0.17,
      depthWrite: state.moonWeight > 0.96
    });
  }

  function scheduleRender() {
    if (!frame) {
      frame = window.requestAnimationFrame(render);
    }
  }

  function initialize() {
    renderer = createRenderer();
    if (!renderer) {
      console.warn("[FOLD WebGL] Renderer setup failed; using the static scenery fallback.");
      return false;
    }

    document.body.classList.add("has-webgl");
    resizeCanvas();
    scheduleRender();
    return true;
  }

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    renderer = null;
    document.body.classList.remove("has-webgl");
    console.warn("[FOLD WebGL] Context lost; the static scenery fallback is active.");
  });

  canvas.addEventListener("webglcontextrestored", () => {
    if (initialize()) {
      console.info("[FOLD WebGL] Context restored.");
    }
  });

  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", scheduleRender, { passive: true });
  window.addEventListener("pointermove", (event) => {
    if (window.innerWidth < 700 || event.pointerType === "touch") {
      return;
    }
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (0.5 - event.clientY / window.innerHeight) * 2;
    scheduleRender();
  }, { passive: true });
  window.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    scheduleRender();
  }, { passive: true });
  document.addEventListener("visibilitychange", scheduleRender);

  initialize();
})();
