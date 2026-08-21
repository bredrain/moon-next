"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js";
import type { TimelineBlockData } from "@/lib/wordpress/pages";
import styles from "./TimelineBlock.module.scss";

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
  origin: {
    x: 0,
    y: 0,
    z: 30,
    zoomOutFactor: 0,
  },
  earth: {
    x: -12,
    y: 4,
    z: 3,
    zoomOutFactor: 4,
  },
  iss: {
    x: -7,
    y: 0,
    z: 0,
    zoomOutFactor: 5,
  },
  moon: {
    x: 10,
    y: 0,
    z: 0,
    zoomOutFactor: 15,
  },
};

const targetLat = 46.5197;
const targetLon = 6.6323;

function getNumber(value: string | number | null): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function latLonToVector3(
  lat: number,
  lon: number,
  radius = 1,
): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon);

  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.cos(theta),
  );
}

export function TimelineBlock({ block }: TimelineBlockProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleEvents, setVisibleEvents] = useState(7);
  const [eventGap, setEventGap] = useState(0);
  const [eventsOffset, setEventsOffset] = useState(0);

  const events = useMemo(
    () =>
      (block.timelineEvents ?? []).filter(
        (event) => event.dateLabel || event.title || event.place,
      ),
    [block.timelineEvents],
  );

  useEffect(() => {
    const updateTimeline = () => {
      let visible = 7;

      if (window.matchMedia("(max-width: 640px)").matches) {
        visible = 3;
      } else if (window.matchMedia("(max-width: 992px)").matches) {
        visible = 5;
      }

      const wrapper = containerRef.current?.querySelector<HTMLElement>(
        `.${styles.eventsWrapper}`,
      );

      if (!wrapper || !events.length) {
        return;
      }

      const gap = Math.round(
        (wrapper.clientWidth + 20) / (visible + 1),
      );

      const centeredIndex = Math.floor(visible / 2);

      setVisibleEvents(visible);
      setEventGap(gap);

      setCurrentIndex((prev) => {
        if (prev === 0 && events.length > centeredIndex) {
          return centeredIndex;
        }

        return Math.min(prev, events.length - 1);
      });
    };

    updateTimeline();

    window.addEventListener("resize", updateTimeline);

    return () => {
      window.removeEventListener("resize", updateTimeline);
    };
  }, [events.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = containerRef.current;

    if (!canvas || !parent || !events.length) {
      return;
    }

    let destroyed = false;
    let animationFrame = 0;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x333333);

    const getSizes = () => ({
      width: Math.max(1, canvas.clientWidth),
      height: Math.max(1, canvas.clientHeight),
    });

    let sizes = getSizes();

    const camera = new THREE.PerspectiveCamera(
      55,
      sizes.width / sizes.height,
      0.1,
      1000,
    );

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(sizes.width, sizes.height, false);

    const labelRenderer = new CSS2DRenderer();

    labelRenderer.setSize(sizes.width, sizes.height);

    labelRenderer.domElement.style.position = "absolute";
    labelRenderer.domElement.style.top = "0";
    labelRenderer.domElement.style.left = "0";
    labelRenderer.domElement.style.width = "100%";
    labelRenderer.domElement.style.height = "100%";
    labelRenderer.domElement.style.pointerEvents = "none";
    labelRenderer.domElement.className = styles.labelRenderer;

    parent.appendChild(labelRenderer.domElement);

    const setInitialCamera = () => {
      if (window.innerHeight / window.innerWidth > 1) {
        camera.position.set(-13, 0, 30);
        camera.lookAt(-13, 0, 0);
      } else {
        camera.position.set(0, 0, 30);
        camera.lookAt(0, 0, 0);
      }
    };

    setInitialCamera();

    const light = new THREE.AmbientLight(0x202020, 60);
    scene.add(light);

    const textureLoader = new THREE.TextureLoader();
    const gltfLoader = new GLTFLoader();

    const earthTexture = textureLoader.load(
      "/timeline/earth22.jpeg",
      undefined,
      undefined,
      (error) => {
        console.error("Earth texture error:", error);
      },
    );

    const earthModel = new THREE.Mesh(
      new THREE.SphereGeometry(5, 64, 64),
      new THREE.MeshStandardMaterial({
        map: earthTexture,
      }),
    );

    earthModel.rotation.y = -Math.PI / 2;
    earthModel.position.set(-13, 0, 0);

    scene.add(earthModel);

    const moonTexture = textureLoader.load(
      "/timeline/ldem_3_8bit.jpg",
      undefined,
      undefined,
      (error) => {
        console.error("Moon texture error:", error);
      },
    );

    const moonModel = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 64, 64),
      new THREE.MeshStandardMaterial({
        map: moonTexture,
      }),
    );

    moonModel.position.set(10, 0, 0);

    scene.add(moonModel);

    let issModel: THREE.Object3D | null = null;

    gltfLoader.load(
      "/timeline/ISS_stationary.glb",
      (gltf) => {
        if (destroyed) {
          return;
        }

        issModel = gltf.scene;

        issModel.scale.set(0.01, 0.01, 0.01);
        issModel.rotation.y = 1.3;
        issModel.position.set(-7, 0, 0);

        scene.add(issModel);
      },
      undefined,
      (error) => {
        console.error("ISS model error:", error);
      },
    );

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 20, 20),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
      }),
    );

    let markerAdded = false;
    let textObject: CSS2DObject | null = null;

    const removeText = () => {
      if (!textObject) {
        return;
      }

      scene.remove(textObject);
      textObject.element.remove();
      textObject = null;
    };

    const createText = (
      x: number,
      y: number,
      z: number,
      place: Place,
      index: number,
    ) => {
      const event = events[index];

      if (!event) {
        return;
      }

      const container = document.createElement("div");
      container.className = styles.eventText;

      if (event.title) {
        const title = document.createElement("h2");

        title.textContent = event.title;
        title.className = styles.eventTitle;

        container.appendChild(title);
      }

      if (event.location) {
        const location = document.createElement("p");

        location.textContent = event.location;
        location.className = styles.eventLocation;

        container.appendChild(location);
      }

      textObject = new CSS2DObject(container);

      if (place === "earth") {
        textObject.position.set(x, y + 1.5, z);
      } else {
        textObject.position.set(x, y + 1, z);
      }

      scene.add(textObject);

      gsap.fromTo(
        container,
        {
          opacity: 0,
        },
        {
          opacity: 1,
          duration: 1,
        },
      );
    };

    const rotateEarthToPoint = (
      lat: number,
      lon: number,
    ) => {
      const fromVector = latLonToVector3(lat, lon);
      const toVector = latLonToVector3(
        targetLat,
        targetLon,
      );

      const axis = new THREE.Vector3().crossVectors(
        fromVector,
        toVector,
      );

      if (axis.lengthSq() < 0.000001) {
        return;
      }

      axis.normalize();

      const angle = fromVector.angleTo(toVector);

      const rotationQuat =
        new THREE.Quaternion().setFromAxisAngle(
          axis,
          angle,
        );

      earthModel.quaternion.copy(rotationQuat);
      earthModel.rotateY(-Math.PI / 2);
    };

    const updateMarkerPosition = (
      lat: number,
      lon: number,
    ) => {
      const position = latLonToVector3(
        lat,
        lon,
        5.02,
      );

      position.x -= 13;

      marker.position.copy(position);

      if (!markerAdded) {
        scene.add(marker);
        markerAdded = true;
      }
    };

    const zoomTo = (
      place: Place,
      index: number,
    ) => {
      const position = zoomInPositions[place];

      gsap.killTweensOf(camera.position);

      gsap.to(camera.position, {
        x: position.x,
        y: position.y,
        z: position.z + position.zoomOutFactor,
        duration: 1.5,
        ease: "expo.out",
      });

      removeText();

      if (place === "earth") {
        const event = events[index];

        if (event) {
          const latitude = getNumber(event.latitude);
          const longitude = getNumber(event.longitude);

          rotateEarthToPoint(
            latitude,
            longitude,
          );

          updateMarkerPosition(
            latitude,
            longitude,
          );
        }
      }

      createText(
        position.x,
        position.y,
        position.z,
        place,
        index,
      );
    };

    const handleTimelineSelect = (event: Event) => {
      const customEvent = event as CustomEvent<{
        index: number;
        place: Place;
      }>;

      const index = customEvent.detail.index;
      const timelineEvent = events[index];

      if (!timelineEvent) {
        return;
      }

      const place =
        timelineEvent.place?.toLowerCase() as Place;

      if (
        place !== "earth" &&
        place !== "iss" &&
        place !== "moon"
      ) {
        return;
      }

      zoomTo(place, index);
    };

    window.addEventListener(
      "timeline:select",
      handleTimelineSelect,
    );

    const firstEvent = events[0];

    

    const handleResize = () => {
      if (destroyed) {
        return;
      }

      sizes = getSizes();

      camera.aspect =
        sizes.width / sizes.height;

      camera.updateProjectionMatrix();

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2),
      );

      renderer.setSize(
        sizes.width,
        sizes.height,
        false,
      );

      labelRenderer.setSize(
        sizes.width,
        sizes.height,
      );
    };

    window.addEventListener(
      "resize",
      handleResize,
    );

    const animate = () => {
      if (destroyed) {
        return;
      }

      animationFrame =
        window.requestAnimationFrame(animate);

      labelRenderer.render(
        scene,
        camera,
      );

      renderer.render(
        scene,
        camera,
      );
    };

    animate();

    return () => {
      destroyed = true;

      window.removeEventListener(
        "resize",
        handleResize,
      );

      window.removeEventListener(
        "timeline:select",
        handleTimelineSelect,
      );

      window.cancelAnimationFrame(
        animationFrame,
      );

      removeText();

      gsap.killTweensOf(
        camera.position,
      );

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();

          if (Array.isArray(object.material)) {
            object.material.forEach(
              (material) => {
                material.dispose();
              },
            );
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
  }, [events]);

  if (!events.length) {
    return null;
  }

  const getEventsOffset = (
    index: number,
  ) => {
    if (!eventGap || !events.length) {
      return 0;
    }

    const centeredEventIndex =
      Math.floor(
        visibleEvents / 2,
      );

    const remainingEvents =
      (visibleEvents - 1) / 2;

    const lastItem =
      events.length - 1;

    if (
      index >= remainingEvents &&
      index + remainingEvents <= lastItem
    ) {
      return (
        (centeredEventIndex - index) *
        eventGap
      );
    }

    if (
      index + remainingEvents >
      lastItem
    ) {
      return (
        (centeredEventIndex -
          (lastItem - remainingEvents)) *
        eventGap
      );
    }

    return 0;
  };

  const selectEvent = (
    index: number,
  ) => {
    const event = events[index];

    if (!event) {
      return;
    }

    const place =
      event.place?.toLowerCase() as Place;

    if (
      place !== "earth" &&
      place !== "iss" &&
      place !== "moon"
    ) {
      return;
    }

    setCurrentIndex(index);
    setEventsOffset(
      getEventsOffset(index),
    );

    window.dispatchEvent(
      new CustomEvent(
        "timeline:select",
        {
          detail: {
            index,
            place,
          },
        },
      ),
    );
  };

  const goNext = () => {
    if (
      currentIndex <
      events.length - 1
    ) {
      selectEvent(
        currentIndex + 1,
      );
    }
  };

  const goPrevious = () => {
    if (currentIndex > 0) {
      selectEvent(
        currentIndex - 1,
      );
    }
  };

  return (
    <section
      ref={containerRef}
      className={[
        styles.timeline,
        block.nobottomspacing?.length
          ? styles.noBottomSpacing
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.header}>
        <h2>
          Moon Gallery journey
        </h2>
      </div>

      <canvas
        ref={canvasRef}
        className={styles.canvas}
      />

      <div className={styles.navigation}>
        <button
          type="button"
          aria-label="Previous event"
          className={styles.prev}
          disabled={
            currentIndex === 0
          }
          onClick={goPrevious}
        />

        <div
          className={
            styles.eventsWrapper
          }
        >
          <div
            className={styles.events}
            style={{
              width: `${eventGap * (events.length + 1)}px`,
              transform: `translateX(${eventsOffset}px)`,
            }}
          >
            {events.map(
              (event, index) => (
                <button
                  key={`${event.dateLabel}-${index}`}
                  type="button"
                  aria-label={
                    event.dateLabel ||
                    event.title ||
                    `Event ${index + 1}`
                  }
                  className={[
                    styles.event,
                    currentIndex === index
                      ? styles.selected
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{
                    width: `${eventGap}px`,
                    flexBasis: `${eventGap}px`,
                  }}
                  onClick={() =>
                    selectEvent(index)
                  }
                >
                  <span
                    className={styles.dot}
                  />

                  <span
                    className={styles.date}
                  >
                    {event.dateLabel}
                  </span>
                </button>
              ),
            )}
          </div>
        </div>

        <button
          type="button"
          aria-label="Next event"
          className={styles.next}
          disabled={
            currentIndex ===
            events.length - 1
          }
          onClick={goNext}
        />
      </div>
    </section>
  );
}