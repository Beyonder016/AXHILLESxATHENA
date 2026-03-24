import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import "./billboard.css";

const PROJECT_ITEMS = [
  { label: "Achilles", image: "/project-img-1.png" },
  { label: "Athena", image: "/project-img-2.png" },
  { label: "Zeus", image: "/project-img-3.png" },
  { label: "Poseidon", image: "/project-img-4.png" },
  { label: "Hades ", image: "/project-img-5.png" },
];

const DEFAULT_IMAGE = "/default.png";
const PRODUCT_LORE =
  "Icarus was driven by the desire to rise beyond the ordinary, drawn toward something brighter, bolder, and almost untouchable. Our craft is built on that same pursuit - capturing ambition, intensity, and indulgence in a form meant to be experienced, not feared.";

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D map;
  uniform float imageAspect, planeAspect, glitchIntensity, time;
  uniform vec2 iResolution;
  varying vec2 vUv;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  vec2 coverUV(vec2 uv) {
    if (planeAspect > imageAspect) {
      float s = imageAspect / planeAspect;
      uv.y = uv.y * s + (1.0 - s) * 0.5;
    } else {
      float s = planeAspect / imageAspect;
      uv.x = uv.x * s + (1.0 - s) * 0.5;
    }
    return uv;
  }

  void main() {
    vec2 uv = vUv;
    float gi = glitchIntensity;

    uv.x += (hash(floor(uv.y * 20.0 + time * 80.0) + time * 7.0) - 0.5) * 2.0 * gi * 0.15;
    uv.y += (hash(floor(time * 50.0)) - 0.5) * gi * 0.06;

    float rs = 0.001 + gi * 0.025;

    vec3 col;
    col.r = texture2D(map, coverUV(vec2(uv.x + rs, uv.y + rs))).r + 0.05;
    col.g = texture2D(map, coverUV(vec2(uv.x, uv.y - rs * 2.0))).g + 0.05;
    col.b = texture2D(map, coverUV(vec2(uv.x - rs * 2.0, uv.y))).b + 0.05;

    col.r += 0.08 * texture2D(map, coverUV(vec2(uv.x + 0.026, uv.y - 0.026))).r;
    col.g += 0.05 * texture2D(map, coverUV(vec2(uv.x - 0.022, uv.y - 0.022))).g;
    col.b += 0.08 * texture2D(map, coverUV(vec2(uv.x - 0.022, uv.y - 0.018))).b;

    col = clamp(col * 0.93 + 0.07 * col * col, 0.0, 1.0);
    col *= vec3(pow(16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y), 0.12));
    col *= vec3(0.95, 1.05, 0.95) * 2.5;
    col *= vec3(0.6 + 0.4 * pow(clamp(0.35 + 0.35 * sin(uv.y * iResolution.y * 1.5), 0.0, 1.0), 1.2));
    col *= 1.0 - 0.65 * vec3(clamp((mod(vUv.x * iResolution.x, 2.0) - 1.0) * 2.0, 0.0, 1.0));
    col += vec3(hash(uv.x * 100.0 + uv.y * 1000.0 + time * 300.0) * gi * 0.3);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createScreenGeometry(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geometry = new THREE.ShapeGeometry(shape);
  const positions = geometry.attributes.position;
  const uvs = new Float32Array(positions.count * 2);

  for (let index = 0; index < positions.count; index += 1) {
    uvs[index * 2] = (positions.getX(index) - x) / width;
    uvs[index * 2 + 1] = (positions.getY(index) - y) / height;
  }

  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geometry;
}

export default function Billboard() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const setDisplayImageRef = useRef(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const canvasContainer = canvasRef.current;
    if (!root || !canvasContainer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    camera.position.set(0, 0.15, 1);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    canvasContainer.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
    directionalLight.position.set(15, 10, -5);
    scene.add(directionalLight);

    const topLight = new THREE.PointLight(0xffffff, 5, 10);
    topLight.position.set(-5, -2.5, 0);
    topLight.decay = 0.3;
    scene.add(topLight);

    const monitorGroup = new THREE.Group();
    scene.add(monitorGroup);

    let disposed = false;

    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      "/monitor.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const center = new THREE.Box3()
          .setFromObject(model)
          .getCenter(new THREE.Vector3());
        model.position.sub(center);
        monitorGroup.add(model);
      },
      undefined,
      () => {
        // Keep interaction usable even if the model fails to load.
      },
    );

    const textureLoader = new THREE.TextureLoader();
    const textureCache = new Map();
    const createdTextures = [];

    const loadTexture = (src, onLoaded) => {
      const cached = textureCache.get(src);
      if (cached) {
        if (cached.image) onLoaded(cached);
        return cached;
      }

      const texture = textureLoader.load(src, () => {
        onLoaded(texture);
      });
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      textureCache.set(src, texture);
      createdTextures.push(texture);
      return texture;
    };

    const defaultTexture = loadTexture(DEFAULT_IMAGE, () => {});

    const displayMaterial = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: defaultTexture },
        imageAspect: { value: 1 },
        planeAspect: { value: 0.28 / 0.235 },
        iResolution: { value: new THREE.Vector2(1, 1) },
        glitchIntensity: { value: 0.0 },
        time: { value: 0.0 },
      },
      vertexShader,
      fragmentShader,
    });

    const displayGeometry = createScreenGeometry(1, 1, 0.03);
    const displayPlane = new THREE.Mesh(displayGeometry, displayMaterial);
    displayPlane.scale.set(0.28, 0.235, 1);
    displayPlane.position.set(-0.008, 0.005, 0.041);
    displayPlane.rotation.set(-0.18, 0, 0);
    monitorGroup.add(displayPlane);
    loadTexture(DEFAULT_IMAGE, (loadedTexture) => {
      displayMaterial.uniforms.imageAspect.value =
        loadedTexture.image.width / loadedTexture.image.height;
    });
    if (defaultTexture.image) {
      displayMaterial.uniforms.imageAspect.value =
        defaultTexture.image.width / defaultTexture.image.height;
    }

    let glitchTween = null;
    const glitchState = { intensity: 0 };

    const setDisplayImage = (src) => {
      const texture = loadTexture(src, (loadedTexture) => {
        displayMaterial.uniforms.imageAspect.value =
          loadedTexture.image.width / loadedTexture.image.height;
      });

      displayMaterial.uniforms.map.value = texture;

      if (texture.image) {
        displayMaterial.uniforms.imageAspect.value =
          texture.image.width / texture.image.height;
      }

      if (glitchTween) {
        glitchTween.kill();
      }

      glitchState.intensity = 1;
      glitchTween = gsap.to(glitchState, {
        intensity: 0,
        duration: 0.75,
        ease: "power3.out",
        onUpdate() {
          displayMaterial.uniforms.glitchIntensity.value =
            glitchState.intensity;
        },
      });
    };
    setDisplayImageRef.current = setDisplayImage;

    const mouse = { x: 0, y: 0 };
    const lerpedMouse = { x: 0, y: 0 };
    const clock = new THREE.Clock();

    const resize = () => {
      const width = canvasContainer.clientWidth || 1;
      const height = canvasContainer.clientHeight || 1;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      camera.position.y = 0.15;
      camera.position.z = Math.max(1, 768 / width);
      camera.lookAt(0, 0, 0);
      renderer.setSize(width, height);
      displayMaterial.uniforms.iResolution.value.set(width, height);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvasContainer);
    resize();

    const onPointerMove = (event) => {
      const rect = canvasContainer.getBoundingClientRect();
      const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
      const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;
      mouse.x = normalizedX * 10;
      mouse.y = normalizedY * 5;
    };

    const onPointerLeave = () => {
      mouse.x = 0;
      mouse.y = 0;
      setDisplayImage(DEFAULT_IMAGE);
    };

    canvasContainer.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerleave", onPointerLeave);

    let animationFrameId = 0;
    let isAnimating = false;

    const renderFrame = () => {
      displayMaterial.uniforms.time.value = clock.getElapsedTime();

      lerpedMouse.x = gsap.utils.interpolate(lerpedMouse.x, mouse.x, 0.05);
      lerpedMouse.y = gsap.utils.interpolate(lerpedMouse.y, mouse.y, 0.05);
      monitorGroup.rotation.x = lerpedMouse.y * 0.15;
      monitorGroup.rotation.y = lerpedMouse.x * 0.3;

      renderer.render(scene, camera);
    };

    const animate = () => {
      if (!isAnimating) return;
      renderFrame();
      animationFrameId = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (isAnimating) return;
      isAnimating = true;
      animate();
    };

    const stopAnimation = () => {
      isAnimating = false;
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          startAnimation();
        } else {
          stopAnimation();
        }
      },
      {
        root: null,
        rootMargin: "300px 0px",
        threshold: 0,
      },
    );

    visibilityObserver.observe(root);

    return () => {
      disposed = true;
      visibilityObserver.disconnect();
      stopAnimation();
      resizeObserver.disconnect();
      canvasContainer.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      if (glitchTween) {
        glitchTween.kill();
      }

      monitorGroup.traverse((child) => {
        if (child.isMesh) {
          if (child.geometry) {
            child.geometry.dispose();
          }
          if (Array.isArray(child.material)) {
            child.material.forEach((material) => material.dispose());
          } else if (child.material) {
            child.material.dispose();
          }
        }
      });
      monitorGroup.clear();
      createdTextures.forEach((texture) => texture.dispose());
      renderer.dispose();
      setDisplayImageRef.current = () => {};

      if (renderer.domElement.parentNode === canvasContainer) {
        canvasContainer.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="billboard-root" ref={rootRef}>
      <div className="billboard-canvas" ref={canvasRef} />

      <aside className="billboard-lore">
        <p>{PRODUCT_LORE}</p>
      </aside>

      <ul className="billboard-projects">
        {PROJECT_ITEMS.map((item) => (
          <li
            key={item.label}
            onMouseEnter={() => setDisplayImageRef.current(item.image)}
            onClick={() => setDisplayImageRef.current(item.image)}
            onFocus={() => setDisplayImageRef.current(item.image)}
            onTouchStart={() => setDisplayImageRef.current(item.image)}
            tabIndex={0}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
