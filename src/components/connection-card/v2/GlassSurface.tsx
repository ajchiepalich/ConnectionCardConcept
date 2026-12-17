"use client";

import { useEffect, useRef, useState } from "react";

/** Full-bleed photograph the glass buttons sit on. */
export const GLASS_BACKDROP = "/images/summer-blast.webp";

/**
 * Figma Glass, tuned from the Liquid preset.
 * Light is measured from the top, clockwise. Depth is the share of half
 * the shorter side that the curved bevel covers.
 */
const LIGHT_ANGLE_DEG = -45;
const LIGHT_INTENSITY = 0.32;
const REFRACTION = 58;
const DEPTH = 0.81;
const DISPERSION = 43;
const FROST_BLUR_PX = 0.8;
const SATURATION = 1.2;
const SPLAY = 23;

const TINTS = {
  blue: [11 / 255, 81 / 255, 122 / 255, 0.2],
  clear: [1, 1, 1, 0.1],
} as const;

const VERT = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform sampler2D uPhoto;
uniform vec2 uCanvas;
uniform vec2 uOrigin;
uniform vec2 uViewport;
uniform vec2 uImage;
uniform vec4 uTint;
uniform float uDpr;

float pillDistance(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - (halfSize - radius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

vec2 coverUv(vec2 viewportPx) {
  vec2 uv = viewportPx / uViewport;
  float viewportAspect = uViewport.x / uViewport.y;
  float imageAspect = uImage.x / uImage.y;
  if (imageAspect > viewportAspect) {
    float scale = viewportAspect / imageAspect;
    uv.x = (uv.x - 0.5) * scale + 0.5;
  } else {
    float scale = imageAspect / viewportAspect;
    uv.y = (uv.y - 0.5) * scale + 0.5;
  }
  return vec2(uv.x, 1.0 - uv.y);
}

vec3 samplePhoto(vec2 viewportPx) {
  vec2 uv = coverUv(viewportPx);
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
    return vec3(1.0);
  }
  return texture2D(uPhoto, uv).rgb;
}

vec3 frost(vec2 viewportPx) {
  vec3 color = samplePhoto(viewportPx);
  color += samplePhoto(viewportPx + vec2(${FROST_BLUR_PX.toFixed(1)}, 0.0));
  color += samplePhoto(viewportPx + vec2(-${FROST_BLUR_PX.toFixed(1)}, 0.0));
  color += samplePhoto(viewportPx + vec2(0.0, ${FROST_BLUR_PX.toFixed(1)}));
  color += samplePhoto(viewportPx + vec2(0.0, -${FROST_BLUR_PX.toFixed(1)}));
  color /= 5.0;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(luma), color, ${SATURATION.toFixed(1)});
}

void main() {
  vec2 local = vec2(gl_FragCoord.x / uDpr, (uCanvas.y - gl_FragCoord.y) / uDpr);
  vec2 size = uCanvas / uDpr;
  vec2 center = size * 0.5;
  float radius = min(size.x, size.y) * 0.5;
  vec2 p = local - center;
  float distOutside = pillDistance(p, size * 0.5, radius);
  if (distOutside > 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float distEdge = -distOutside;
  float bevel = ${DEPTH.toFixed(2)} * radius;
  float t = clamp(1.0 - distEdge / bevel, 0.0, 1.0);
  float curve = 1.0 - cos(t * 1.5707963);

  vec2 cap = vec2(sign(p.x) * max(size.x * 0.5 - radius, 0.0), 0.0);
  vec2 fromCap = p - cap;
  float capLength = length(fromCap);
  vec2 outward = abs(p.x) > size.x * 0.5 - radius - 0.001
    ? (capLength > 0.001 ? fromCap / capLength : vec2(1.0, 0.0))
    : vec2(0.0, p.y < 0.0 ? -1.0 : 1.0);

  float shift = (${REFRACTION.toFixed(1)} / 100.0) * bevel * curve;
  float fringe = shift * (${DISPERSION.toFixed(1)} / 100.0);
  vec2 at = uOrigin + local;
  float redShift = shift + fringe;
  float blueShift = max(shift - fringe, 0.0);
  vec3 color = vec3(
    frost(at + outward * redShift).r,
    frost(at + outward * shift).g,
    frost(at + outward * blueShift).b
  );

  color = mix(color, uTint.rgb, uTint.a);

  vec2 lightDir = normalize(vec2(
    sin(${LIGHT_ANGLE_DEG.toFixed(1)} * 0.0174533),
    -cos(${LIGHT_ANGLE_DEG.toFixed(1)} * 0.0174533)
  ));
  float facing = max(dot(outward, lightDir), 0.0);
  float tight = pow(facing, ${((100 - SPLAY) * 0.7).toFixed(1)});
  float rim = smoothstep(bevel * ${(SPLAY / 100).toFixed(2)}, 0.0, distEdge);
  color += vec3(tight * rim * ${LIGHT_INTENSITY.toFixed(2)});

  float alpha = smoothstep(0.0, 1.0, distEdge);
  gl_FragColor = vec4(color, alpha);
}
`;

interface GlassSurfaceProps {
  tint: keyof typeof TINTS;
}

export function GlassSurface({ tint }: GlassSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vertex = gl.createShader(gl.VERTEX_SHADER);
    const fragment = gl.createShader(gl.FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      setFallback(true);
      return;
    }
    gl.shaderSource(vertex, VERT);
    gl.shaderSource(fragment, FRAG);
    gl.compileShader(vertex);
    gl.compileShader(fragment);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (
      !gl.getShaderParameter(vertex, gl.COMPILE_STATUS) ||
      !gl.getShaderParameter(fragment, gl.COMPILE_STATUS) ||
      !gl.getProgramParameter(program, gl.LINK_STATUS)
    ) {
      setFallback(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const photo = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, photo);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([255, 255, 255, 255])
    );

    const image = new Image();
    let imageSize = { width: 1, height: 1 };
    let ready = false;
    let cancelled = false;
    image.onload = () => {
      if (cancelled) return;
      imageSize = { width: image.naturalWidth, height: image.naturalHeight };
      gl.bindTexture(gl.TEXTURE_2D, photo);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      ready = true;
      draw();
    };
    image.onerror = () => setFallback(true);

    const uniforms = {
      canvas: gl.getUniformLocation(program, "uCanvas"),
      origin: gl.getUniformLocation(program, "uOrigin"),
      viewport: gl.getUniformLocation(program, "uViewport"),
      image: gl.getUniformLocation(program, "uImage"),
      tint: gl.getUniformLocation(program, "uTint"),
      dpr: gl.getUniformLocation(program, "uDpr"),
    };

    const draw = () => {
      if (!ready) return;
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uniforms.canvas, canvas.width, canvas.height);
      gl.uniform2f(uniforms.origin, rect.left, rect.top);
      gl.uniform2f(uniforms.viewport, window.innerWidth, window.innerHeight);
      gl.uniform2f(uniforms.image, imageSize.width, imageSize.height);
      gl.uniform4fv(uniforms.tint, TINTS[tint]);
      gl.uniform1f(uniforms.dpr, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    image.src = GLASS_BACKDROP;

    const observer = new ResizeObserver(draw);
    observer.observe(host);
    window.addEventListener("resize", draw);
    draw();

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", draw);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(photo);
    };
  }, [tint]);

  const tintClass =
    tint === "blue" ? "bg-[#0b517a33]" : "bg-white/10";

  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
      {fallback && (
        <span
          className={`absolute inset-0 rounded-full backdrop-blur-[0.8px] backdrop-saturate-[1.2] ${tintClass}`}
        />
      )}
    </span>
  );
}
