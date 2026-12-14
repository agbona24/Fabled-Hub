"use client";

import { useEffect, useRef } from "react";

// A sheet of plum satin rendered in real 3D with WebGL: the cloth ripples on its own,
// follows the pointer and drifts closer as the hero scrolls away. three.js loads after
// the page, so the hero's photo and words never wait for it. Without WebGL the plum
// background behind it shows instead; with reduced motion one still frame is drawn.
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vHeight;
  varying vec3 vWorld;
  varying vec3 vNormal;

  float folds(vec2 p, float t) {
    float h = sin(p.x * 1.25 + t * 0.55 + sin(p.y * 0.85 + t * 0.32) * 1.7) * 0.3;
    h += sin(p.y * 2.05 - t * 0.42 + p.x * 0.75) * 0.14;
    h += sin((p.x + p.y) * 3.3 + t * 0.85) * 0.045;
    return h;
  }

  float surface(vec2 p) {
    float h = folds(p, uTime);
    float d = distance(p, uPointer);
    return h + 0.16 * exp(-d * d * 0.9) * sin(d * 4.5 - uTime * 2.2);
  }

  void main() {
    vec3 p = position;
    float h = surface(p.xy);
    // Smooth normal from the slope of the cloth, so the light glides like on real satin.
    float e = 0.02;
    vec3 tx = vec3(e, 0.0, surface(p.xy + vec2(e, 0.0)) - h);
    vec3 ty = vec3(0.0, e, surface(p.xy + vec2(0.0, e)) - h);
    vNormal = normalize(mat3(modelMatrix) * normalize(cross(tx, ty)));
    p.z += h;
    vHeight = h;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uSheen;
  uniform vec3 uLight;
  varying float vHeight;
  varying vec3 vWorld;
  varying vec3 vNormal;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorld);
    if (dot(n, viewDir) < 0.0) n = -n;
    vec3 l = normalize(uLight);
    float diffuse = max(dot(n, l), 0.0);
    float spec = pow(max(dot(n, normalize(l + viewDir)), 0.0), 42.0);
    float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.4);
    vec3 color = mix(uDeep, uMid, clamp(smoothstep(-0.4, 0.4, vHeight) * 0.75 + diffuse * 0.4, 0.0, 1.0));
    color += uSheen * (spec * 0.85 + rim * 0.22);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export function SilkScene({ className = "" }: { className?: string }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = holder.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      } catch {
        return; // No WebGL: the plum background stays.
      }
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.setClearColor("#340a26");
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "absolute inset-0 size-full opacity-0 transition-opacity duration-[1.6s]";
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.set(0, 0, 4.2);

      const geometry = new THREE.PlaneGeometry(16, 12, small ? 110 : 200, small ? 72 : 130);
      const uniforms = {
        uTime: { value: 2 },
        uPointer: { value: new THREE.Vector2(10, 10) },
        uDeep: { value: new THREE.Color("#2a0820") },
        uMid: { value: new THREE.Color("#8a2448") },
        uSheen: { value: new THREE.Color("#f3cdd4") },
        uLight: { value: new THREE.Vector3(-0.6, 0.9, 1.1) },
      };
      const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: THREE.DoubleSide });
      const cloth = new THREE.Mesh(geometry, material);
      cloth.rotation.set(-0.62, 0.12, -0.18);
      scene.add(cloth);

      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // Keep the cloth filling narrow phone screens too.
        camera.fov = camera.aspect < 1 ? 52 : 35;
        camera.updateProjectionMatrix();
        if (still) draw();
      };

      // Pointer position, eased, mapped onto the cloth.
      const target = new THREE.Vector2(10, 10);
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const rect = host.getBoundingClientRect();
        target.set(((e.clientX - rect.left) / rect.width - 0.5) * 7, -((e.clientY - rect.top) / rect.height - 0.5) * 4.5);
      };

      const section = host.closest("[data-hero]");
      const draw = () => {
        // Scrolling through the hero pushes the camera into the folds.
        const rect = section?.getBoundingClientRect();
        const progress = rect ? Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight * 0.6))) : 0;
        camera.position.z = 4.2 - progress * 1.4;
        camera.position.y = progress * 0.35;
        cloth.rotation.z = -0.18 + progress * 0.22;
        renderer.render(scene, camera);
      };

      let frame = 0;
      let visible = true;
      const clock = new THREE.Timer();
      const loop = (time: number) => {
        frame = requestAnimationFrame(loop);
        if (!visible || document.hidden) return;
        clock.update(time);
        uniforms.uTime.value += Math.min(clock.getDelta(), 0.05);
        uniforms.uPointer.value.lerp(target, 0.06);
        draw();
      };

      const observer = new ResizeObserver(resize);
      observer.observe(host);
      const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      seen.observe(host);
      resize();
      draw();
      requestAnimationFrame(() => (canvas.style.opacity = "1"));
      if (!still) {
        window.addEventListener("pointermove", onPointer, { passive: true });
        frame = requestAnimationFrame(loop);
      }

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onPointer);
        observer.disconnect();
        seen.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        canvas.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={holder} aria-hidden="true" className={className} />;
}
