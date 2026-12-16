export const COFFEE_STEAM_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  vec2 fade(vec2 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float perlin2d(vec2 P) {
    vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
    vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
    Pi = mod(Pi, 289.0);
    vec4 ix = Pi.xzxz;
    vec4 iy = Pi.yyww;
    vec4 fx = Pf.xzxz;
    vec4 fy = Pf.yyww;
    vec4 i = permute(permute(ix) + iy);
    vec4 gx = 2.0 * fract(i * 0.0243902439) - 1.0;
    vec4 gy = abs(gx) - 0.5;
    vec4 tx = floor(gx + 0.5);
    gx = gx - tx;
    vec2 g00 = vec2(gx.x, gy.x);
    vec2 g10 = vec2(gx.y, gy.y);
    vec2 g01 = vec2(gx.z, gy.z);
    vec2 g11 = vec2(gx.w, gy.w);
    vec4 norm = 1.79284291400159 - 0.85373472095314 *
      vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11));
    g00 *= norm.x;
    g01 *= norm.y;
    g10 *= norm.z;
    g11 *= norm.w;
    float n00 = dot(g00, vec2(fx.x, fy.x));
    float n10 = dot(g10, vec2(fx.y, fy.y));
    float n01 = dot(g01, vec2(fx.z, fy.z));
    float n11 = dot(g11, vec2(fx.w, fy.w));
    vec2 fade_xy = fade(Pf.xy);
    vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
    return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
  }

  void main() {
    vUv = uv;
    vec3 newPos = position;
    float angle = perlin2d(vec2(uv.y * 1.8 - uTime * 0.38, 0.5)) * 1.4;
    float s = sin(angle);
    float c = cos(angle);
    mat2 rot = mat2(c, -s, s, c);
    newPos.xz = rot * newPos.xz;
    newPos.x += sin(uv.y * 4.5 - uTime * 1.2) * 0.014 * uv.y;
    newPos.z += cos(uv.y * 3.8 - uTime * 0.9) * 0.012 * uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

export const COFFEE_STEAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  vec2 fade(vec2 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float perlin2d(vec2 P) {
    vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
    vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
    Pi = mod(Pi, 289.0);
    vec4 ix = Pi.xzxz;
    vec4 iy = Pi.yyww;
    vec4 fx = Pf.xzxz;
    vec4 fy = Pf.yyww;
    vec4 i = permute(permute(ix) + iy);
    vec4 gx = 2.0 * fract(i * 0.0243902439) - 1.0;
    vec4 gy = abs(gx) - 0.5;
    vec4 tx = floor(gx + 0.5);
    gx = gx - tx;
    vec2 g00 = vec2(gx.x, gy.x);
    vec2 g10 = vec2(gx.y, gy.y);
    vec2 g01 = vec2(gx.z, gy.z);
    vec2 g11 = vec2(gx.w, gy.w);
    vec4 norm = 1.79284291400159 - 0.85373472095314 *
      vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11));
    g00 *= norm.x;
    g01 *= norm.y;
    g10 *= norm.z;
    g11 *= norm.w;
    float n00 = dot(g00, vec2(fx.x, fy.x));
    float n10 = dot(g10, vec2(fx.y, fy.y));
    float n01 = dot(g01, vec2(fx.z, fy.z));
    float n11 = dot(g11, vec2(fx.w, fy.w));
    vec2 fade_xy = fade(Pf.xy);
    vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
    return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
  }

  void main() {
    vec2 uv = vUv;
    uv.x *= 0.8;
    uv.y *= 1.6;
    uv.y -= uTime * 0.36;

    float noise = perlin2d(uv * 3.2);
    float alpha = smoothstep(0.05, 0.72, noise + 0.45);
    alpha *= smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
    alpha *= smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
    gl_FragColor = vec4(uColor, alpha * 0.52);
  }
`;

export const FLOOR_EXTENSION_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const FLOOR_EXTENSION_FRAGMENT = /* glsl */ `
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  uniform vec3 uAccentColor;
  uniform vec3 uWarmColor;
  uniform float uGlowStrength;
  varying vec3 vWorldPos;

  void main() {
    float dist = length(vWorldPos.xz - vec2(0.0, 0.0));
    float fade = smoothstep(3.8, 15.5, dist);
    vec3 col = mix(uInnerColor, uOuterColor, fade);

    // Subtle warm desk glow bleeding outward near cutaway floor edge
    float warmDist = length(vWorldPos.xz - vec2(-0.5, -2.5));
    float warmGlow = exp(-warmDist * 0.38) * 0.16 * uGlowStrength;
    col += uWarmColor * warmGlow;

    // Subtle accent TV/RGB glow bleeding near left/right edge
    float accentDist = length(vWorldPos.xz - vec2(2.6, 0.6));
    float accentGlow = exp(-accentDist * 0.36) * 0.14 * uGlowStrength;
    col += uAccentColor * accentGlow;

    gl_FragColor = vec4(col, 1.0);
  }
`;
