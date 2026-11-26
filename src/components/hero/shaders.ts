export const MAX_RIPPLES = 8;

const common = /* glsl */ `
  uniform sampler2D uHeight;
  uniform vec2 uTexel;
  uniform float uTime;
  uniform float uAmp;
  uniform float uMotion;
  uniform vec4 uRipples[${MAX_RIPPLES}];

  float idle(vec2 p, float t) {
    // slow peaks()-like swell: two drifting Gaussians and a long wave
    vec2 c1 = vec2(0.55 * sin(t * 0.21), 0.45 * cos(t * 0.17));
    vec2 c2 = vec2(-0.5 * cos(t * 0.15), -0.5 * sin(t * 0.19));
    float a = 0.55 * exp(-dot(p - c1, p - c1) * 3.0);
    float b = -0.45 * exp(-dot(p - c2, p - c2) * 3.5);
    float w = 0.25 * sin(2.2 * p.x + 1.3 * p.y + t * 0.6);
    return a + b + w;
  }

  float ripple(vec2 p, float t) {
    float z = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 r = uRipples[i];
      float age = t - r.z;
      if (r.w <= 0.0 || age < 0.0 || age > 4.0) continue;
      float d = distance(p, r.xy);
      float front = d - age * 0.7;
      z += r.w * sin(front * 22.0) * exp(-front * front * 14.0) * exp(-age * 1.1) * (1.0 / (1.0 + d * 2.0));
    }
    return z;
  }

  // world-space height at plane point p (x, z in [-1, 1])
  float heightAt(vec2 p, out float mask) {
    vec2 uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
    vec4 s = texture2D(uHeight, uv);
    mask = s.g;
    float h = s.r;
    float pin = 0.3 + 0.7 * h;               // edges move less than the peak
    return h * uAmp
      + uMotion * 0.07 * idle(p, uTime) * pin
      + 0.11 * ripple(p, uTime);
  }
`;

export const vertexShader = /* glsl */ `
  ${common}
  varying float vZ;
  varying float vMask;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vec2 p = position.xz;
    float mask, m2;
    float z = heightAt(p, mask);
    // smooth normal from central differences of the full height function
    float e = 2.0 * uTexel.x;
    float zx = heightAt(p + vec2(e, 0.0), m2) - heightAt(p - vec2(e, 0.0), m2);
    float zz = heightAt(p + vec2(0.0, e), m2) - heightAt(p - vec2(0.0, e), m2);
    vec3 n = normalize(vec3(-zx, 2.0 * e, -zz));

    vec4 world = modelMatrix * vec4(position.x, z, position.z, 1.0);
    vZ = z;
    vMask = mask;
    vWorldPos = world.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform sampler2D uParula;
  uniform float uZMin;
  uniform float uZMax;
  uniform float uLines;
  uniform float uLook;        // 0 = logo lighting, 1 = parula surf plot
  uniform float uContour;     // 0 = filled surf, 1 = contour lines (view(2) handover)
  uniform vec3 uBg;
  uniform vec3 uLamp1;        // local light, world space
  uniform vec3 uLamp2Dir;     // infinite light direction, world space
  varying float vZ;
  varying float vMask;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    if (vMask < 0.5) discard;
    vec3 n = normalize(vWorldNormal);
    vec3 v = normalize(cameraPosition - vWorldPos);
    if (dot(n, v) < 0.0) n = -n;               // back faces lit too

    // --- logo look: red face, cyan local lamp, yellow distant lamp, Phong ---
    vec3 face = vec3(0.9, 0.2, 0.2);
    vec3 l1 = normalize(uLamp1 - vWorldPos);
    vec3 l2 = normalize(uLamp2Dir);
    vec3 c1 = vec3(0.0, 0.8, 0.8);
    vec3 c2 = vec3(0.8, 0.8, 0.0);
    float d1 = max(dot(n, l1), 0.0);
    float d2 = max(dot(n, l2), 0.0);
    float s1 = pow(max(dot(reflect(-l1, n), v), 0.0), 7.0);
    float s2 = pow(max(dot(reflect(-l2, n), v), 0.0), 7.0);
    vec3 logo = 0.42 * face
      + 0.75 * face * (d1 * c1 + d2 * c2)
      + 1.0 * (s1 * c1 + s2 * c2);

    // --- surf look: parula by height, soft shading, mesh lines ---
    float t = clamp((vZ - uZMin) / (uZMax - uZMin), 0.0, 1.0);
    vec3 col = texture2D(uParula, vec2(t, 0.5)).rgb;
    float lambert = max(dot(n, normalize(vec3(-0.3, 1.0, 0.5))), 0.0);
    col *= 0.68 + 0.42 * lambert;
    vec2 g = vUv * uLines;
    vec2 w = fwidth(g);
    vec2 a = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-4));
    float line = 1.0 - min(min(a.x, a.y), 1.0);
    col = mix(col, col * 0.18, line * 0.75 * (1.0 - uContour));

    // contour lines at 14 levels, coloured by parula, over the background
    float lv = t * 14.0;
    float cw = fwidth(lv);
    float cd = abs(fract(lv - 0.5) - 0.5) / max(cw, 1e-4);
    float cl = 1.0 - smoothstep(0.6, 1.6, cd);
    vec3 contour = mix(uBg, texture2D(uParula, vec2(t, 0.5)).rgb, cl);
    col = mix(col, contour, uContour);

    gl_FragColor = vec4(mix(logo, col, uLook), 1.0);
  }
`;
