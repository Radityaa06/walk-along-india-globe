export const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uIndiaDetailMap;
  uniform sampler2D uBumpMap;
  uniform sampler2D uWaterMap;
  uniform sampler2D uNightMap;
  uniform vec3 uSunDir;
  uniform float uDetailBlend;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  vec3 acesFilm(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    vec3 globalDay = texture2D(uDayMap, vUv).rgb;
    float waterMask = texture2D(uWaterMap, vUv).r;

    // 4K NASA Shaded Relief & Bathymetry patch: lon [65..100], lat [4..39]
    float uMin = 245.0 / 360.0;
    float uSpan = 35.0 / 360.0;
    float vMin = 94.0 / 180.0;
    float vSpan = 35.0 / 180.0;

    vec2 indiaUv = vec2(
      (vUv.x - uMin) / uSpan,
      (vUv.y - vMin) / vSpan
    );

    float inIndiaBounds =
      step(0.0, indiaUv.x) * step(indiaUv.x, 1.0) *
      step(0.0, indiaUv.y) * step(indiaUv.y, 1.0);

    vec3 dayColor = globalDay;
    float detailBumpX = 0.0;
    float detailBumpY = 0.0;

    if (inIndiaBounds > 0.5 && uDetailBlend > 0.01) {
      vec2 clampedUv = clamp(indiaUv, 0.001, 0.999);
      vec3 indiaTex = texture2D(uIndiaDetailMap, clampedUv).rgb;

      // Soft edge feathering across both land & ocean bathymetry
      float featherX = smoothstep(0.0, 0.12, indiaUv.x) * (1.0 - smoothstep(0.88, 1.0, indiaUv.x));
      float featherY = smoothstep(0.0, 0.12, indiaUv.y) * (1.0 - smoothstep(0.88, 1.0, indiaUv.y));
      float patchWeight = featherX * featherY * uDetailBlend;

      // Crisp 4K satellite land & bathymetry blend
      vec3 balancedIndia = indiaTex * 1.08;
      dayColor = mix(globalDay, balancedIndia, patchWeight * 0.92);

      // Fast 2-tap directional micro-relief from 4K imagery for Himalayan & Western Ghats ridges
      if (uDetailBlend > 0.15) {
        float eps = 1.0 / 4096.0;
        float hC = dot(indiaTex, vec3(0.299, 0.587, 0.114));
        float hR = dot(texture2D(uIndiaDetailMap, clamp(clampedUv + vec2(eps, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
        float hU = dot(texture2D(uIndiaDetailMap, clamp(clampedUv + vec2(0.0, eps), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
        float landWeight = patchWeight * (1.0 - waterMask);
        detailBumpX = (hC - hR) * landWeight * 1.4;
        detailBumpY = (hC - hU) * landWeight * 1.4;
      }
    }

    // Global topography bump perturbation
    vec2 bumpEps = vec2(1.0 / 2048.0, 1.0 / 1024.0);
    float bC = texture2D(uBumpMap, vUv).r;
    float bX = texture2D(uBumpMap, vUv + vec2(bumpEps.x, 0.0)).r;
    float bY = texture2D(uBumpMap, vUv + vec2(0.0, bumpEps.y)).r;

    vec3 upRef = abs(N.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, N));
    vec3 B = normalize(cross(N, T));

    float bumpStrength = mix(2.2, 3.4, uDetailBlend) * (1.0 - waterMask * 0.85);
    vec3 perturbedN = normalize(
      N + T * ((bC - bX) * bumpStrength + detailBumpX)
        + B * ((bC - bY) * bumpStrength * 1.1 + detailBumpY)
    );

    float rawNdotL = dot(perturbedN, L);
    float sphereNdotL = dot(N, L);
    float diffuse = smoothstep(-0.14, 0.88, rawNdotL);
    float daylight = pow(diffuse, 0.85);

    vec3 ambient = dayColor * vec3(0.055, 0.07, 0.11);

    // Realistic ocean specular glint & Fresnel sky bounce
    vec3 H = normalize(L + V);
    float specAngle = max(dot(perturbedN, H), 0.0);
    float oceanSpec = pow(specAngle, 48.0) * waterMask * smoothstep(-0.05, 0.25, sphereNdotL) * 0.36;
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
    vec3 oceanFresnel = vec3(0.14, 0.42, 0.78) * fresnel * waterMask * 0.34 * smoothstep(-0.2, 0.3, sphereNdotL);

    vec3 sunTint = vec3(1.04, 1.01, 0.97);
    vec3 litColor = dayColor * daylight * sunTint * 1.26 + ambient + vec3(1.0, 0.95, 0.86) * oceanSpec + oceanFresnel;

    // Night side city lights
    vec3 nightLights = texture2D(uNightMap, vUv).rgb;
    float nightMask = 1.0 - smoothstep(-0.24, 0.08, sphereNdotL);
    litColor += nightLights * vec3(1.15, 0.88, 0.52) * nightMask * 0.85;

    // Atmospheric Rayleigh limb scatter
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    float sunRim = smoothstep(-0.25, 0.45, sphereNdotL);
    vec3 scatterColor = mix(vec3(0.16, 0.44, 0.88), vec3(0.45, 0.75, 1.0), sunRim);
    litColor += scatterColor * rim * (0.35 + 0.55 * sunRim);

    // Subtle warm terminator band
    float terminator = exp(-pow(sphereNdotL * 7.5, 2.0)) * 0.12;
    litColor += vec3(0.75, 0.36, 0.16) * terminator * (1.0 - waterMask * 0.4);

    vec3 finalColor = acesFilm(litColor);
    gl_FragColor = vec4(finalColor, 1.0);
    #include <colorspace_fragment>
  }
`;

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uGlowIntensity;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    float viewDot = dot(-N, V);
    float rim = pow(clamp(0.74 - viewDot, 0.0, 1.0), 3.6);

    float sunFactor = smoothstep(-0.35, 0.55, dot(N, L));
    vec3 dayGlow = vec3(0.28, 0.64, 1.0);
    vec3 twilightGlow = vec3(0.10, 0.25, 0.55);
    vec3 glowColor = mix(twilightGlow, dayGlow, sunFactor);

    float alpha = rim * (0.28 + 0.72 * sunFactor) * uGlowIntensity;
    gl_FragColor = vec4(glowColor, clamp(alpha, 0.0, 0.88));
  }
`;
