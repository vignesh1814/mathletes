export const MAX_RIPPLES = 8;

const common = /* glsl */ `
  uniform sampler2D uHeight;
  uniform float uTime;
  uniform float uAmp;
  uniform float uMotion;
  uniform vec4 uRipples[${MAX_RIPPLES}];

  float idle(vec2 p, float t) {
    // slow peaks()-like swell: a few drifting Gaussians and a long wave
    float a = 0.55 * exp(-dot(p - vec2(0.55 * sin(t * 0.21), 0.45 * cos(t * 0.17)), p - vec2(0.55 * sin(t * 0.21), 0.45 * cos(t * 0.17))) * 3.0);
    float b = -0.45 * exp(-dot(p - vec2(-0.5 * cos(t * 0.15), -0.5 * sin(t * 0.19)), p - vec2(-0.5 * cos(t * 0.15), -0.5 * sin(t * 0.19))) * 3.5);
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

  float surfaceZ(vec2 uv, vec2 p, out float mask) {
    vec4 s = texture2D(uHeight, uv);
    mask = s.g;
    float h = s.r;
    float pin = 0.3 + 0.7 * h;               // edges move less than peaks
    return h * uAmp
      + uMotion * 0.07 * idle(p, uTime) * pin
      + 0.09 * ripple(p, uTime);
  }
`;

export const vertexShader = /* glsl */ `
  ${common}
  varying float vZ;
  varying float vMask;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    vUv = uv;
    vec2 p = position.xz;
    float mask;
    float z = surfaceZ(uv, p, mask);
    vec3 pos = vec3(position.x, z, position.z);
    vZ = z;
    vMask = mask;
    vPos = pos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  uniform sampler2D uParula;
  uniform float uZMin;
  uniform float uZMax;
  uniform float uLines;
  uniform vec3 uLight;
  varying float vZ;
  varying float vMask;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    if (vMask < 0.5) discard;
    float t = clamp((vZ - uZMin) / (uZMax - uZMin), 0.0, 1.0);
    vec3 col = texture2D(uParula, vec2(t, 0.5)).rgb;

    // facet normal from screen-space derivatives, soft headlight-ish shading
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    if (!gl_FrontFacing) n = -n;
    float lambert = abs(dot(n, normalize(uLight)));
    col *= 0.72 + 0.38 * lambert;

    // mesh lines, like surf's EdgeColor at a coarser stride
    vec2 g = vUv * uLines;
    vec2 w = fwidth(g);
    vec2 a = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-4));
    float line = 1.0 - min(min(a.x, a.y), 1.0);
    col = mix(col, col * 0.18, line * 0.75);

    gl_FragColor = vec4(col, 1.0);
  }
`;
