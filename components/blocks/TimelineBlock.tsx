"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js";
import type {
  TimelineBlockData,
  TimelineEventData,
} from "@/lib/wordpress/pages";
import "./TimelineBlock.module.scss";

type TimelineBlockProps = {
  block: TimelineBlockData;
};

type Place = "earth" | "iss" | "moon";

type ZoomPosition = {
  x: number;
  y: number;
  z: number;
  zoomOutFactor: number;
};

const zoomInPositions: Record<Place | "origin", ZoomPosition> = {
  origin: { x: 0, y: 0, z: 30, zoomOutFactor: 0 },
  earth: { x: -12, y: 4, z: 3, zoomOutFactor: 4 },
  iss: { x: -7, y: 0, z: 0, zoomOutFactor: 5 },
  moon: { x: 10, y: 0, z: 0, zoomOutFactor: 15 },
};

const targetLat = 46.5197;
const targetLon = 6.6323;

function getNumber(value: string | number | null): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function latLonToVector3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon);

  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.cos(theta),
  );
}

function isPlace(place: string | null | undefined): place is Place {
  return place === "earth" || place === "iss" || place === "moon";
}

export function TimelineBlock({ block }: TimelineBlockProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eventsWrapperRef = useRef<HTMLDivElement>(null);
  const eventsRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  const events = useMemo(
    () =>
      (block.timelineEvents ?? []).filter((event): event is TimelineEventData =>
        Boolean(event.dateLabel || event.title || event.place),
      ),
    [block.timelineEvents],
  );

  useEffect(() => {
    const observedSection = sectionRef.current;

    if (!observedSection || !events.length) {
      return;
    }

    let initialized = false;
    let timelineCleanup: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;

    const initializeTimeline = () => {
      if (initialized) {
        return;
      }

      const parent = sectionRef.current;
      const canvas = canvasRef.current;
      const eventsWrapper = eventsWrapperRef.current;
      const eventsContainer = eventsRef.current;
      const list = listRef.current;
      const prevBtn = parent?.querySelector<HTMLAnchorElement>(".prev");
      const nextBtn = parent?.querySelector<HTMLAnchorElement>(".next");
      const header = parent?.querySelector<HTMLElement>(".header");

      if (
        !parent ||
        !canvas ||
        !eventsWrapper ||
        !eventsContainer ||
        !list ||
        !prevBtn ||
        !nextBtn ||
        !header ||
        !events.length
      ) {
        return;
      }

      initialized = true;

      let destroyed = false;
      let animationFrame = 0;
      let visibleEvents = 7;
      let eventGap = 0;
      let centeredEventIndex = 0;
      let remainingEvents = 0;
      let currentIndex = 0;

      const items = Array.from(
        list.querySelectorAll<HTMLAnchorElement>("li a"),
      );
      const lastItem = items.length - 1;
      const zoomPositions = {
        origin: { ...zoomInPositions.origin },
        earth: { ...zoomInPositions.earth },
        iss: { ...zoomInPositions.iss },
        moon: { ...zoomInPositions.moon },
      };

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x333333);

      const sizes = {
        width: parent.clientWidth,
        height: parent.clientHeight - header.offsetHeight,
      };

      const camera = new THREE.PerspectiveCamera(
        55,
        sizes.width / sizes.height,
      );
      const renderer = new THREE.WebGLRenderer({ canvas });

      renderer.setSize(sizes.width, sizes.height);
      renderer.render(scene, camera);

      const setInitialCamera = () => {
        if (window.innerHeight / window.innerWidth > 1) {
          camera.position.set(-13, 0, 30);
          camera.lookAt(-13, 0, 0);
          zoomPositions.earth.zoomOutFactor = 7;
        } else {
          camera.position.set(0, 0, 30);
          zoomPositions.earth.zoomOutFactor = 4;
        }
      };

      setInitialCamera();

      const labelRenderer = new CSS2DRenderer();
      labelRenderer.setSize(sizes.width, sizes.height);
      labelRenderer.domElement.style.position = "absolute";
      labelRenderer.domElement.style.top = "0px";
      labelRenderer.domElement.style.pointerEvents = "none";
      labelRenderer.domElement.classList.add("l2d-label");
      parent.appendChild(labelRenderer.domElement);

      const light = new THREE.AmbientLight(0x202020, 60);
      scene.add(light);

      const textureLoader = new THREE.TextureLoader();
      const earthTexture = textureLoader.load("/timeline/earth22.jpeg");
      const earthModel = new THREE.Mesh(
        new THREE.SphereGeometry(5, 64, 64),
        new THREE.MeshStandardMaterial({ map: earthTexture }),
      );

      earthModel.rotation.y = -Math.PI / 2;
      earthModel.position.set(-13, 0, 0);
      scene.add(earthModel);

      const initQuat = earthModel.quaternion.clone();
      const loader = new GLTFLoader();

      loader.load(
        "/timeline/ISS_stationary.glb",
        (gltf) => {
          if (destroyed) {
            return;
          }

          gltf.scene.scale.set(0.01, 0.01, 0.01);
          gltf.scene.rotation.y = 1.3;
          gltf.scene.position.set(-7, 0, 0);
          scene.add(gltf.scene);
        },
        undefined,
        (error) => {
          console.error(error);
        },
      );

      const moonTexture = textureLoader.load("/timeline/ldem_3_8bit.jpg");
      const moonModel = new THREE.Mesh(
        new THREE.SphereGeometry(1.6, 64, 64),
        new THREE.MeshStandardMaterial({ map: moonTexture }),
      );
      moonModel.position.set(10, 0, 0);
      scene.add(moonModel);

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.03, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      let meshAdded = false;
      let textContainer2D: CSS2DObject | undefined;

      const createText = (
        x: number,
        y: number,
        z: number,
        place: Place,
        num: number,
      ) => {
        const eventData = events[num];

        if (!eventData) {
          return;
        }

        const eventTitle = document.createElement("h2");
        eventTitle.innerHTML = eventData.title ?? "";
        eventTitle.classList.add("event__text");

        const eventLocation = document.createElement("h2");
        eventLocation.innerText = eventData.location ?? "";
        eventLocation.classList.add("event__text");

        const textContainer = document.createElement("div");
        textContainer.appendChild(eventTitle);
        textContainer.appendChild(eventLocation);

        gsap.from(textContainer, { opacity: 0, duration: 1 });
        textContainer2D = new CSS2DObject(textContainer);
        scene.add(textContainer2D);

        if (place === "moon") {
          textContainer2D.position.set(x, y + 1, 0);
        } else if (place === "earth") {
          textContainer2D.position.set(x, y + 1.5, 0);
        } else if (place === "iss") {
          textContainer2D.position.set(x, y + 1, 0);
        }
      };

      const removeText = () => {
        if (!textContainer2D) {
          return;
        }

        scene.remove(textContainer2D);
        textContainer2D.element.remove();
        textContainer2D = undefined;
      };

      const rotateEarthToPoint = (lat: number, lon: number) => {
        const fromVector = latLonToVector3(lat, lon);
        const toVector = latLonToVector3(targetLat, targetLon);
        const axis = new THREE.Vector3()
          .crossVectors(fromVector, toVector)
          .normalize();
        const angle = fromVector.angleTo(toVector);
        const rotationQuat = new THREE.Quaternion().setFromAxisAngle(
          axis,
          angle,
        );

        earthModel.quaternion.multiplyQuaternions(rotationQuat, initQuat);
      };

      const updateMarkerPosition = (lat: number, lon: number) => {
        const pinPosition = latLonToVector3(lat, lon, 5.02);
        pinPosition.x -= 13;
        mesh.position.copy(pinPosition);

        if (!meshAdded) {
          scene.add(mesh);
          meshAdded = true;
        }
      };

      const zoomInTimeline = (
        x: number,
        y: number,
        z: number,
        zoomOutFactor = 0,
      ) => {
        gsap
          .timeline({ defaults: { duration: 1.5, ease: "expo.out" } })
          .to(camera.position, { x, y, z: z + zoomOutFactor }, 0);
      };

      const selectEvent = (place: Place, num: number) => {
        removeText();
        const { x, y, z, zoomOutFactor } = zoomPositions[place];

        zoomInTimeline(x, y, z, zoomOutFactor);

        if (place === "earth") {
          const timelineEvent = events[num];
          const lat1 = getNumber(timelineEvent?.latitude ?? null);
          const lon1 = getNumber(timelineEvent?.longitude ?? null);

          rotateEarthToPoint(lat1, lon1);
          updateMarkerPosition(targetLat, targetLon);
        }

        createText(x, y, z, place, num);
        items.forEach((item) => item.classList.remove("selected"));
        items[currentIndex]?.classList.add("selected");
      };

      const positionEvents = () => {
        if (window.matchMedia("(max-width: 640px)").matches) {
          visibleEvents = 3;
        } else if (window.matchMedia("(max-width: 992px)").matches) {
          visibleEvents = 5;
        } else {
          visibleEvents = 7;
        }

        eventGap = Math.round(
          (eventsWrapper.clientWidth + 20) / (visibleEvents + 1),
        );
        const containerWidth = eventGap * (items.length + 1);
        centeredEventIndex = Math.floor(visibleEvents / 2);
        remainingEvents = (visibleEvents - 1) / 2;
        list.style.width = `${containerWidth}px`;
        currentIndex = centeredEventIndex;
        items.forEach((item) => item.classList.remove("selected"));
      };

      const updateCurrentIndex = (index: number) => {
        currentIndex = index;
        items.forEach((item) => item.classList.remove("selected"));
        items[currentIndex]?.classList.add("selected");
      };

      const handleNext = (event: MouseEvent) => {
        event.preventDefault();

        if (currentIndex < lastItem) {
          if (
            currentIndex + remainingEvents < lastItem &&
            currentIndex >= remainingEvents
          ) {
            const pixels =
              (centeredEventIndex - (currentIndex + 1)) * eventGap - 8;
            eventsContainer.style.transform = `translateX(${pixels}px)`;
          }

          updateCurrentIndex(currentIndex + 1);

          const place = items[currentIndex]?.dataset.place;
          const num = Number(items[currentIndex]?.dataset.num);

          if (isPlace(place)) {
            selectEvent(place, num);
          }
        }
      };

      const handlePrev = (event: MouseEvent) => {
        event.preventDefault();

        if (currentIndex > 0) {
          updateCurrentIndex(currentIndex - 1);

          const place = items[currentIndex]?.dataset.place;
          const num = Number(items[currentIndex]?.dataset.num);

          if (isPlace(place)) {
            selectEvent(place, num);
          }

          if (
            currentIndex >= remainingEvents &&
            currentIndex + remainingEvents < lastItem
          ) {
            const pixels = (centeredEventIndex - currentIndex) * eventGap - 8;
            eventsContainer.style.transform = `translateX(${pixels}px)`;
          }
        }
      };

      const handleListClick = (event: MouseEvent) => {
        if (!(event.target instanceof HTMLAnchorElement)) {
          return;
        }

        event.preventDefault();

        updateCurrentIndex(Number(event.target.dataset.num));

        const place = event.target.dataset.place;
        const num = Number(event.target.dataset.num);

        if (isPlace(place)) {
          selectEvent(place, num);
        }

        if (
          currentIndex >= remainingEvents &&
          currentIndex + remainingEvents <= lastItem
        ) {
          const pixels = (centeredEventIndex - currentIndex) * eventGap;
          eventsContainer.style.transform = `translateX(${pixels}px)`;
        } else if (currentIndex + remainingEvents > lastItem) {
          const pixels =
            (centeredEventIndex - (lastItem - remainingEvents)) * eventGap;
          eventsContainer.style.transform = `translateX(${pixels}px)`;
        }
      };

      const handleResize = () => {
        sizes.width = Math.min(
          document.documentElement.clientWidth,
          window.innerWidth,
        );
        sizes.height = parent.clientHeight - header.offsetHeight;

        const label2D = document.querySelector(".l2d-label");

        if (label2D) {
          label2D.innerHTML = "";
        }

        setInitialCamera();
        camera.aspect = sizes.width / sizes.height;
        camera.updateProjectionMatrix();
        removeText();
        renderer.setSize(sizes.width, sizes.height);
        labelRenderer.setSize(sizes.width, sizes.height);
        renderer.render(scene, camera);
      };

      const animate = () => {
        if (destroyed) {
          return;
        }

        animationFrame = window.requestAnimationFrame(animate);
        labelRenderer.render(scene, camera);
        renderer.render(scene, camera);
      };

      items.forEach((item, index) =>
        item.setAttribute("data-num", String(index)),
      );
      positionEvents();
      window.addEventListener("resize", positionEvents);
      prevBtn.addEventListener("click", handlePrev);
      nextBtn.addEventListener("click", handleNext);
      list.addEventListener("click", handleListClick);
      window.addEventListener("resize", handleResize);
      animate();

      return () => {
        destroyed = true;
        window.cancelAnimationFrame(animationFrame);
        window.removeEventListener("resize", positionEvents);
        window.removeEventListener("resize", handleResize);
        prevBtn.removeEventListener("click", handlePrev);
        nextBtn.removeEventListener("click", handleNext);
        list.removeEventListener("click", handleListClick);
        removeText();
        gsap.killTweensOf(camera.position);

        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();

            if (Array.isArray(object.material)) {
              object.material.forEach((material) => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });

        earthTexture.dispose();
        moonTexture.dispose();
        renderer.dispose();
        labelRenderer.domElement.remove();
      };
    };

    const startTimeline = () => {
      if (initialized) {
        return;
      }

      timelineCleanup = initializeTimeline();
      observer?.disconnect();
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            startTimeline();
          }
        },
        {
          rootMargin: "600px 0px",
          threshold: 0,
        },
      );
      observer.observe(observedSection);
    } else {
      startTimeline();
    }

    return () => {
      observer?.disconnect();
      timelineCleanup?.();
    };
  }, [events]);

  if (!events.length) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className={`flx_timeline timeline__wrapper${
        block.nobottomspacing?.length ? " noBottomSpacing" : ""
      }`}
    >
      <div className="header">
        <h2>Moon Gallery journey</h2>
      </div>
      <canvas ref={canvasRef} className="canvas"></canvas>
      <div className="timeline">
        <div className="events-wrapper" ref={eventsWrapperRef}>
          <div className="events" ref={eventsRef}>
            <ol ref={listRef}>
              {events.map((event, index) => (
                <li key={`${event.dateLabel ?? ""}-${index}`}>
                  <a href="#0" data-place={event.place?.toLowerCase() ?? ""}>
                    {event.dateLabel}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ul className="timeline-navigation">
          <li>
            <a href="#0" className="prev">
              Prev
            </a>
          </li>
          <li>
            <a href="#0" className="next">
              Next
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
