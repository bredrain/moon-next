"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type {
  TimelineBlockData,
  TimelineEventData,
} from "@/lib/wordpress/pages";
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

type TimelineSceneController = {
  selectEvent: (event: TimelineEventData, animate: boolean) => void;
};

type TimelineSizing = {
  width: number;
  visibleEvents: number;
};

const zoomInPositions: Record<Place, ZoomPosition> = {
  earth: { x: -12, y: 4, z: 3, zoomOutFactor: 4 },
  iss: { x: -7, y: 0, z: 0, zoomOutFactor: 5 },
  moon: { x: 10, y: 0, z: 0, zoomOutFactor: 15 },
};

const targetLat = 46.5197;
const targetLon = 6.6323;

function getNumber(value: number | null): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function getPlace(place: string | null): Place | null {
  const normalizedPlace = place?.toLowerCase();

  return normalizedPlace === "earth" ||
    normalizedPlace === "iss" ||
    normalizedPlace === "moon"
    ? normalizedPlace
    : null;
}

function getPlaceLabel(place: string | null): string | null {
  const normalizedPlace = getPlace(place);

  if (normalizedPlace === "iss") {
    return "ISS";
  }

  if (normalizedPlace) {
    return normalizedPlace[0].toUpperCase() + normalizedPlace.slice(1);
  }

  return place?.trim() || null;
}

function formatTimelineDate(date: string | null): string | null {
  if (!date) {
    return null;
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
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

export function TimelineBlock({ block }: TimelineBlockProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eventsWrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sceneControllerRef = useRef<TimelineSceneController | null>(null);
  const activeEventRef = useRef<TimelineEventData | undefined>(undefined);
  const hasMountedSelectionRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [timelineSizing, setTimelineSizing] = useState<TimelineSizing>({
    width: 0,
    visibleEvents: 1,
  });

  const events = useMemo(
    () =>
      (block.timelineEvents ?? []).filter((event) =>
        Boolean(
          event.title?.trim() ||
            event.date ||
            event.dateLabel?.trim() ||
            event.shortLabel?.trim() ||
            event.place?.trim() ||
            event.location?.trim() ||
            event.comment?.trim() ||
            event.description?.trim(),
        ),
      ),
    [block.timelineEvents],
  );

  const activeEvent = events[selectedIndex] ?? events[0];
  const activeDate = formatTimelineDate(activeEvent?.date ?? null);
  const activeCategory = activeEvent?.shortLabel?.trim() || null;

  useEffect(() => {
    activeEventRef.current = activeEvent;
  }, [activeEvent]);

  useEffect(() => {
    if (!activeEvent) {
      return;
    }

    if (!hasMountedSelectionRef.current) {
      hasMountedSelectionRef.current = true;
      return;
    }

    sceneControllerRef.current?.selectEvent(activeEvent, true);

    const content = contentRef.current;
    const targets = content?.querySelectorAll<HTMLElement>("[data-content]");

    if (targets?.length) {
      gsap.killTweensOf(targets);
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: 8 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.04,
        },
      );
    }
  }, [activeEvent]);

  useEffect(() => {
    const wrapper = eventsWrapperRef.current;

    if (!wrapper || !events.length) {
      return;
    }

    const layoutTimeline = () => {
      const width = wrapper.clientWidth;

      if (!width) {
        return;
      }

      let visibleEvents: number;

      if (window.matchMedia("(max-width: 640px)").matches) {
        visibleEvents = Math.min(events.length, 9);
      } else {
        visibleEvents = Math.floor(width / 120);
        visibleEvents = Math.max(3, Math.min(6, visibleEvents));
        visibleEvents = Math.min(visibleEvents, events.length);
      }

      setTimelineSizing({ width, visibleEvents });
    };

    const resizeObserver = new ResizeObserver(layoutTimeline);
    resizeObserver.observe(wrapper);
    layoutTimeline();

    return () => resizeObserver.disconnect();
  }, [events.length]);

  useEffect(() => {
    const observedSection = sectionRef.current;

    if (!observedSection || !events.length) {
      return;
    }

    let initialized = false;
    let destroyed = false;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | undefined;
    let visibilityObserver: IntersectionObserver | undefined;
    let timelineCleanup: (() => void) | undefined;

    const initializeTimeline = () => {
      if (initialized) {
        return;
      }

      const canvas = canvasRef.current;
      const canvasBox = canvasBoxRef.current;

      if (!canvas || !canvasBox) {
        return;
      }

      initialized = true;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      });

      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      scene.add(new THREE.AmbientLight(0x202020, 60));

      const textureLoader = new THREE.TextureLoader();
      const earthTexture = textureLoader.load("/timeline/earth22.jpeg");
      const earthModel = new THREE.Mesh(
        new THREE.SphereGeometry(5, 64, 64),
        new THREE.MeshStandardMaterial({ map: earthTexture }),
      );
      earthModel.rotation.y = -Math.PI / 2;
      earthModel.position.set(-13, 0, 0);
      scene.add(earthModel);

      const initialEarthQuaternion = earthModel.quaternion.clone();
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
        (error) => console.error(error),
      );

      const moonTexture = textureLoader.load("/timeline/ldem_3_8bit.jpg");
      const moonModel = new THREE.Mesh(
        new THREE.SphereGeometry(1.6, 64, 64),
        new THREE.MeshStandardMaterial({ map: moonTexture }),
      );
      moonModel.position.set(10, 0, 0);
      scene.add(moonModel);

      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.03, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      marker.visible = false;
      scene.add(marker);

      const rotateEarthToPoint = (lat: number, lon: number) => {
        const fromVector = latLonToVector3(lat, lon);
        const toVector = latLonToVector3(targetLat, targetLon);
        const axis = new THREE.Vector3().crossVectors(fromVector, toVector);

        if (axis.lengthSq() < 1e-10) {
          earthModel.quaternion.copy(initialEarthQuaternion);
          return;
        }

        axis.normalize();
        const angle = fromVector.angleTo(toVector);
        const rotationQuaternion = new THREE.Quaternion().setFromAxisAngle(
          axis,
          angle,
        );

        earthModel.quaternion.multiplyQuaternions(
          rotationQuaternion,
          initialEarthQuaternion,
        );
      };

      const updateMarkerPosition = () => {
        const markerPosition = latLonToVector3(targetLat, targetLon, 5.02);
        markerPosition.x -= 13;
        marker.position.copy(markerPosition);
        marker.visible = true;
      };

      const selectSceneEvent = (
        event: TimelineEventData,
        animate: boolean,
      ) => {
        const place = getPlace(event.place) ?? "earth";
        const position = zoomInPositions[place];
        const target = {
          x: position.x,
          y: position.y,
          z: position.z + position.zoomOutFactor,
        };

        if (animate) {
          gsap.killTweensOf(camera.position);
          gsap.to(camera.position, {
            ...target,
            duration: 1.5,
            ease: "expo.out",
          });
        } else {
          camera.position.set(target.x, target.y, target.z);
        }

        if (place === "earth") {
          rotateEarthToPoint(
            getNumber(event.latitude),
            getNumber(event.longitude),
          );
          updateMarkerPosition();
        }
      };

      const resizeCanvas = () => {
        const width = canvasBox.clientWidth;
        const height = canvasBox.clientHeight;

        if (!width || !height) {
          return;
        }

        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };

      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(canvasBox);
      resizeCanvas();

      sceneControllerRef.current = {
        selectEvent: selectSceneEvent,
      };

      if (activeEventRef.current) {
        selectSceneEvent(activeEventRef.current, false);
      }

      let isVisible = true;

      if ("IntersectionObserver" in window) {
        visibilityObserver = new IntersectionObserver(([entry]) => {
          isVisible = entry.isIntersecting;
        });
        visibilityObserver.observe(canvasBox);
      }

      const animate = () => {
        if (destroyed) {
          return;
        }

        animationFrame = window.requestAnimationFrame(animate);

        if (isVisible) {
          renderer.render(scene, camera);
        }
      };

      animate();

      timelineCleanup = () => {
        destroyed = true;
        window.cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();
        visibilityObserver?.disconnect();
        gsap.killTweensOf(camera.position);
        sceneControllerRef.current = null;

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
      };
    };

    const startTimeline = () => {
      initializeTimeline();
      observer?.disconnect();
    };

    let observer: IntersectionObserver | undefined;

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

  if (!events.length || !activeEvent) {
    return null;
  }

  const itemWidth =
    timelineSizing.width > 0
      ? timelineSizing.width / timelineSizing.visibleEvents
      : 0;
  const totalWidth = itemWidth * events.length;
  const maxShift = Math.max(0, events.length - timelineSizing.visibleEvents);
  const shift = Math.min(
    Math.max(
      selectedIndex - Math.floor(timelineSizing.visibleEvents / 2),
      0,
    ),
    maxShift,
  );
  const eventListStyle = {
    "--item-width": `${itemWidth}px`,
    width: `${totalWidth}px`,
  } as CSSProperties & { "--item-width": string };

  const selectEvent = (index: number) => {
    setSelectedIndex(Math.max(0, Math.min(index, events.length - 1)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      selectEvent(selectedIndex + 1);
    } else if (event.key === "ArrowLeft") {
      selectEvent(selectedIndex - 1);
    }
  };

  const activePlace = getPlaceLabel(activeEvent.place);

  return (
    <section
      ref={sectionRef}
      className={`${styles.wrapper}${
        block.nobottomspacing?.length ? " noBottomSpacing" : ""
      }`}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.container}>
        <div className={styles.inner}>
          <div className={styles.header}>
            <h2>Moon Gallery journey</h2>
            <span className={styles.places}>Earth · ISS · Moon</span>
          </div>

          {activeCategory || activeDate ? (
            <div className={styles.mobileCurrent} aria-live="polite">
              {activeCategory ? (
                <p className={styles.mobileCategory} data-content>
                  {activeCategory}
                </p>
              ) : null}
              {activeDate ? (
                <p className={styles.mobileDate} data-content>
                  {activeDate}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className={styles.navigation}>
            <button
              type="button"
              className={styles.arrow}
              aria-label="Previous event"
              disabled={selectedIndex === 0}
              onClick={() => selectEvent(selectedIndex - 1)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M13 7H1M6 2L1 7l5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className={styles.eventsWrapper} ref={eventsWrapperRef}>
              <div
                className={styles.events}
                style={{
                  width: `${totalWidth}px`,
                  transform: `translateX(${-shift * itemWidth}px)`,
                }}
              >
                <ol className={styles.eventList} style={eventListStyle}>
                  {events.map((event, index) => {
                    const eventDate = formatTimelineDate(event.date);
                    const eventLabel = event.shortLabel?.trim() || null;
                    const accessibleLabel = [
                      eventDate,
                      eventLabel,
                      event.title?.trim(),
                    ]
                      .filter(Boolean)
                      .join(" - ");

                    return (
                      <li
                        className={styles.eventItem}
                        key={`${event.date ?? ""}-${index}`}
                      >
                        <button
                          type="button"
                          className={`${styles.eventButton}${
                            selectedIndex === index
                              ? ` ${styles.selected}`
                              : ""
                          }`}
                          aria-label={accessibleLabel || `Event ${index + 1}`}
                          aria-current={
                            selectedIndex === index ? "step" : undefined
                          }
                          onClick={() => selectEvent(index)}
                        >
                          {eventDate ? (
                            <span className={styles.eventDate}>
                              {eventDate}
                            </span>
                          ) : null}
                          {eventLabel ? (
                            <span className={styles.eventLabel}>
                              {eventLabel}
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            <button
              type="button"
              className={styles.arrow}
              aria-label="Next event"
              disabled={selectedIndex === events.length - 1}
              onClick={() => selectEvent(selectedIndex + 1)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M1 7h12M8 2l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className={styles.content} ref={contentRef} aria-live="polite">
            <div className={styles.left}>
              {activePlace ? (
                <p className={styles.eyebrow} data-content>
                  {activePlace}
                </p>
              ) : null}
              {activeEvent.location?.trim() ? (
                <h3 className={styles.location} data-content>
                  {activeEvent.location}
                </h3>
              ) : null}
              <div className={styles.canvasBox} ref={canvasBoxRef}>
                <canvas
                  ref={canvasRef}
                  className={styles.canvas}
                  aria-label="Interactive Earth, International Space Station, and Moon scene"
                />
              </div>
              {activeEvent.comment?.trim() ? (
                <p className={styles.comment} data-content>
                  {activeEvent.comment}
                </p>
              ) : null}
            </div>

            <div className={styles.right}>
              {activeCategory ? (
                <p
                  className={`${styles.eyebrow} ${styles.category}`}
                  data-content
                >
                  {activeCategory}
                </p>
              ) : null}
              {activeEvent.title?.trim() ? (
                <h3
                  className={styles.title}
                  data-content
                  dangerouslySetInnerHTML={{ __html: activeEvent.title }}
                />
              ) : null}
              {activeDate ? (
                <p className={styles.date} data-content>
                  {activeDate}
                </p>
              ) : null}
              {activeEvent.description?.trim() ? (
                <p
                  className={styles.description}
                  data-content
                  dangerouslySetInnerHTML={{
                    __html: activeEvent.description,
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
