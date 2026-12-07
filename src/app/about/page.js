"use client";

import React, { useState, useEffect, useRef } from "react";
import Layout from "@/components/layout/Layout";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import Link from "next/link";
import {
    FaChevronDown,
    FaChevronLeft,
    FaChevronRight,
    FaGem,
    FaCrown,
    FaShieldAlt,
    FaFingerprint,
    FaGlobe,
    FaCertificate,
    FaAward,
    FaTruck,
    FaHistory,
    FaExchangeAlt
} from "react-icons/fa";

// Diamond Cut Shapes Data
const DIAMOND_SHAPES = [
    {
        name: "Round Brilliant",
        ratio: "1.00 - 1.03",
        facets: "57 or 58",
        desc: "The apex of fire and light return, mathematically designed to maximize scintillation and fire.",
        iconUrl: "/shape/Round.png"
    },
    {
        name: "Princess Cut",
        ratio: "1.00 - 1.04",
        facets: "50 to 58",
        desc: "A contemporary square cut with sharp, clean corners and brilliant faceting pattern.",
        iconUrl: "/shape/Princess.png"
    },
    {
        name: "Emerald Cut",
        ratio: "1.30 - 1.45",
        facets: "57 or 58",
        desc: "An elegant step-cut rectangular silhouette with cropped corners creating a hall-of-mirrors effect.",
        iconUrl: "/shape/Emerald.png"
    },
    {
        name: "Asscher Cut",
        ratio: "1.00 - 1.03",
        facets: "58",
        desc: "A classic octagonal step-cut shape with a high crown, deep pavilion, and concentric square pattern.",
        iconUrl: "/shape/Asscher.png"
    },
    {
        name: "Cushion Cut",
        ratio: "1.00 - 1.05",
        facets: "58",
        desc: "A romantic cushion-shaped cut with pillow-like corners, blending vintage allure with strong fire.",
        iconUrl: "/shape/Cushion.png"
    },
    {
        name: "Heart Cut",
        ratio: "0.95 - 1.02",
        facets: "59",
        desc: "The romantic symbol of love, requiring meticulous pavilion alignment for equal lobe reflection.",
        iconUrl: "/shape/Heart.png"
    },
    {
        name: "Marquise Cut",
        ratio: "1.85 - 2.10",
        facets: "56",
        desc: "An elongated boat-shape silhouette that maximizes perceived carat size and slims the hand.",
        iconUrl: "/shape/Marquise.png"
    },
    {
        name: "Oval Cut",
        ratio: "1.33 - 1.66",
        facets: "57 or 58",
        desc: "A brilliant elongated round silhouette, combining intense scintillation with an elegant visual outline.",
        iconUrl: "/shape/Oval.png"
    },
    {
        name: "Pear Cut",
        ratio: "1.45 - 1.75",
        facets: "58",
        desc: "A stunning teardrop shape that combines the brilliance of a round cut with the grace of a pointed end.",
        iconUrl: "/shape/Pear.png"
    },
    {
        name: "Radiant Cut",
        ratio: "1.15 - 1.35",
        facets: "70",
        desc: "A rectangular shape with cropped corners and brilliant faceting, offering the fire of a round brilliant in step-cut form.",
        iconUrl: "/shape/Radiant.png"
    },
    {
        name: "Trillion Cut",
        ratio: "1.00 - 1.05",
        facets: "43",
        desc: "A bold triangular shape with curved or straight sides, maximizing visual footprint and light return.",
        iconUrl: "/shape/Trillion.png"
    }
];

export default function AboutPage() {
    const [activeShapeIdx, setActiveShapeIdx] = useState(0);
    const [isOrbitPaused, setIsOrbitPaused] = useState(false);
    const [gsapLoaded, setGsapLoaded] = useState(false);

    // GSAP library reference refs
    const gsapRef = useRef(null);
    const scrollTriggerRef = useRef(null);

    const orbitSectionRef = useRef(null);
    const orbitTrackRef = useRef({ rotation: -90 });
    const orbitSpinRef = useRef(null);
    const orbitTrackValRef = useRef(null);
    const updateOrbitFnRef = useRef(null);
    const resumeTimeoutRef = useRef(null);
    const activeShapeIdxRef = useRef(0);



    // Dynamic GSAP Loader for SSR safety
    useEffect(() => {
        let ctx;
        const loadGSAP = async () => {
            try {
                const { gsap } = await import("gsap");
                const { ScrollTrigger } = await import("gsap/ScrollTrigger");

                gsap.registerPlugin(ScrollTrigger);
                gsapRef.current = gsap;
                scrollTriggerRef.current = ScrollTrigger;

                setGsapLoaded(true);
            } catch (error) {
                console.error("Failed to dynamically load GSAP plugins", error);
            }
        };
        loadGSAP();

        return () => {
            if (ctx) ctx.revert();
        };
    }, []);

    const startContinuousSpin = (gsap, trackObj, onUpdateFn) => {
        if (!gsap || !trackObj) return;
        if (orbitSpinRef.current) orbitSpinRef.current.kill();
        const curVal = trackObj.rotation;
        orbitSpinRef.current = gsap.to(trackObj, {
            rotation: curVal + 360,
            duration: 66,
            repeat: -1,
            ease: "none",
            onUpdate: onUpdateFn
        });
    };

    const handleShapeClick = (idx) => {
        const gsap = gsapRef.current;
        const trackTarget = orbitTrackValRef.current || orbitTrackRef.current;
        if (!gsap || !trackTarget) {
            activeShapeIdxRef.current = idx;
            setActiveShapeIdx(idx);
            return;
        }

        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
        }

        if (orbitSpinRef.current) {
            orbitSpinRef.current.pause();
        }

        const currentRot = trackTarget.rotation;
        const targetRot = -90 - (idx * 360) / DIAMOND_SHAPES.length;
        const diff = ((((targetRot - currentRot) % 360) + 540) % 360) - 180;
        const finalTargetRot = currentRot + diff;

        selectShape(idx);

        gsap.killTweensOf(trackTarget);
        gsap.to(trackTarget, {
            rotation: finalTargetRot,
            duration: 1.15,
            ease: "power3.inOut",
            onUpdate: updateOrbitFnRef.current || undefined,
            onComplete: () => {
                resumeTimeoutRef.current = setTimeout(() => {
                    const activeTrack = orbitTrackValRef.current || orbitTrackRef.current;
                    if (activeTrack && !isOrbitPaused) {
                        startContinuousSpin(gsap, activeTrack, updateOrbitFnRef.current);
                    }
                }, 5500);
            }
        });
    };

    const handleStepShape = (dir) => {
        const nextIdx =
            (activeShapeIdxRef.current + dir + DIAMOND_SHAPES.length) %
            DIAMOND_SHAPES.length;
        handleShapeClick(nextIdx);
    };

    const selectShape = (idx) => {
        if (idx === activeShapeIdxRef.current) return;
        activeShapeIdxRef.current = idx;

        const gsap = gsapRef.current;
        if (!gsap) {
            setActiveShapeIdx(idx);
            return;
        }

        const detailsEl = document.querySelector(".js-shape-details");
        if (detailsEl) {
            gsap.killTweensOf(detailsEl);
            gsap.to(detailsEl, {
                opacity: 0,
                y: 10,
                duration: 0.22,
                ease: "power2.in",
                onComplete: () => {
                    setActiveShapeIdx(idx);
                    gsap.fromTo(
                        detailsEl,
                        { opacity: 0, y: -10 },
                        { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }
                    );
                }
            });
        } else {
            setActiveShapeIdx(idx);
        }
    };

    useEffect(() => {
        if (!gsapLoaded) return;

        const gsap = gsapRef.current;
        const ScrollTrigger = scrollTriggerRef.current;

        const ctx = gsap.context(() => {
            const heroContent = document.querySelector(".js-about-hero-content");
            if (heroContent) {
                gsap.fromTo(Array.from(heroContent.children),
                    { opacity: 0, y: 35 },
                    { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.25 }
                );
            }

            // Diamond Cuts Orbit Animation (Silky continuous rotation synced with 12 o'clock spotlight)
            const orbitTrack = orbitTrackRef.current;
            const orbitItems = document.querySelectorAll(".js-orbit-item");
            const stepDeg = 360 / DIAMOND_SHAPES.length;

            const updateOrbit = () => {
                const radius = window.innerWidth < 640 ? 115 : window.innerWidth < 1024 ? 175 : 230;
                let closestIdx = 0;
                let smallestDist = 360;

                orbitItems.forEach((item, idx) => {
                    const deg = idx * stepDeg + orbitTrack.rotation;
                    const rad = (deg * Math.PI) / 180;
                    const x = Math.cos(rad) * radius;
                    const y = Math.sin(rad) * radius;

                    gsap.set(item, {
                        x: x,
                        y: y,
                        rotation: 0
                    });

                    const dist = Math.abs((((deg + 90) % 360) + 540) % 360 - 180);
                    if (dist < smallestDist) {
                        smallestDist = dist;
                        closestIdx = idx;
                    }
                });

                if (!gsap.isTweening(orbitTrack) && closestIdx !== activeShapeIdxRef.current) {
                    selectShape(closestIdx);
                }
            };

            // Initial render
            updateOrbit();

            window.addEventListener("resize", updateOrbit);

            // Auto spin setup
            orbitTrackValRef.current = orbitTrack;
            updateOrbitFnRef.current = updateOrbit;
            startContinuousSpin(gsap, orbitTrack, updateOrbit);

            // Pause auto-rotation on hover
            const orbitContainer = document.querySelector(".js-orbit-container");
            const onEnter = () => {
                setIsOrbitPaused(true);
                if (orbitSpinRef.current) orbitSpinRef.current.pause();
            };
            const onLeave = () => {
                setIsOrbitPaused(false);
                if (!gsap.isTweening(orbitTrack) && orbitSpinRef.current) {
                    orbitSpinRef.current.play();
                }
            };
            if (orbitContainer) {
                orbitContainer.addEventListener("mouseenter", onEnter);
                orbitContainer.addEventListener("mouseleave", onLeave);
            }



            // Section 8 (Final CTA) Content reveal
            const ctaContent = document.querySelector(".js-cta-content");
            if (ctaContent) {
                gsap.fromTo(Array.from(ctaContent.children),
                    { opacity: 0, y: 40 },
                    {
                        opacity: 1,
                        y: 0,
                        stagger: 0.15,
                        duration: 1.2,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: ctaContent,
                            start: "top 80%",
                            once: true
                        }
                    }
                );
            }
        });

        return () => {
            if (resumeTimeoutRef.current) {
                clearTimeout(resumeTimeoutRef.current);
            }
            if (updateOrbitFnRef.current) {
                window.removeEventListener("resize", updateOrbitFnRef.current);
            }
            ctx.revert();
        };
    }, [gsapLoaded]);

    return (
        <Layout>
            <div className="w-full font-sans  overflow-x-hidden">
                {/* ==================================================
                    SECTION 1: EDITORIAL MINIMALIST HERO (Discover World's Best Jewelry)
                    ================================================== */}
                <section className="relative w-full pt-8 pb-12 sm:pt-16 sm:pb-20">
                    <div className="container mx-auto px-4 sm:px-8 lg:px-16 flex flex-col items-center">

                        {/* Title Header with inline oval image */}
                        <div className="w-full text-center space-y-4 js-about-hero-content">
                            <h1 className="text-3xl sm:text-6xl lg:text-[80px]  font-light text-neutral-900 tracking-[0.05em] leading-none uppercase flex flex-wrap justify-center items-center">
                                <span>DISC</span>
                                <span className="inline-flex w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden align-middle border border-neutral-300 mx-2  transform translate-y-[-2px] sm:translate-y-[2px]">
                                    <img
                                        src="/about/diamond-ring-isolated-black-background-3d-render.jpg"
                                        className="w-full h-full object-cover rounded-xl"
                                        alt="Discover"
                                    />
                                </span>
                                <span>VER</span>
                            </h1>
                            <h1 className="text-4xl sm:text-7xl lg:text-[90px] font-light text-neutral-900 tracking-[0.05em] leading-none uppercase">
                                WORLD&apos;S BEST
                            </h1>
                            <h1 className="text-4xl sm:text-7xl lg:text-[90px] font-light text-neutral-900 tracking-[0.05em] leading-none uppercase">
                                JEWELRY*
                            </h1>
                        </div>

                        {/* Image Layout Grid (Left, Middle Portrait, Right with spin badge and horizontal image) */}
                        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-10 items-center mt-12 sm:mt-20">

                            {/* Left Column: Square profile image & Shop Now pill button */}
                            <div className="col-span-1 md:col-span-3 flex flex-col items-center md:items-start space-y-6">
                                <div className="relative group overflow-hidden  w-full aspect-square max-w-[240px] bg-neutral-100 shadow-sm">
                                    <span className="absolute top-3 left-3 text-[10px] font-mono text-neutral-500 z-10 font-medium">/01</span>
                                    <img
                                        src="/about/close-up-brunette-woman-hand-pushing-her-hair-back-her-ear-baring-silver-earring.jpg"
                                        alt="Earrings close-up"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 rounded-xl"
                                    />
                                </div>
                                <Link href="/shop" className="inline-block">
                                    <button className="px-6 py-2 border border-neutral-800 rounded-xl text-xs font-semibold uppercase tracking-widest text-neutral-800 hover:bg-neutral-800 hover:text-white transition-all duration-300 flex items-center gap-2 cursor-pointer bg-transparent">
                                        Shop Now <span className="text-sm">→</span>
                                    </button>
                                </Link>
                            </div>

                            {/* Middle Column: Dominant Portrait Necklaces Image */}
                            <div className="col-span-1 md:col-span-6 flex justify-center">
                                <div className="relative group overflow-hidden  w-full aspect-[3/4] max-w-[380px] bg-neutral-100 shadow-sm">
                                    <img
                                        src="/about/retro-style-portrait-young-woman-dark-background.jpg"
                                        alt="Dainty gold necklaces display"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 rounded-xl"
                                    />
                                </div>
                            </div>

                            {/* Right Column: Spinning Badge & Rectangular image */}
                            <div className="col-span-1 md:col-span-3 flex flex-col items-center md:items-end space-y-12">

                                {/* Rotating circular text stamp */}
                                <div className="relative w-28 h-28 flex items-center justify-center">
                                    <svg className="w-full h-full animate-[spin_16s_linear_infinite]" viewBox="0 0 100 100">
                                        <path id="circleTextPath" d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0" fill="none" />
                                        <text className="fill-neutral-800 text-[8px] tracking-[0.14em] font-sans uppercase font-semibold">
                                            <textPath href="#circleTextPath" startOffset="0%">
                                                Fashion Brand • Fashion Brand •
                                            </textPath>
                                        </text>
                                    </svg>
                                    <div className="absolute w-2 h-2 bg-neutral-900 rounded-full" />
                                </div>

                                {/* Small horizontal close-up image */}
                                <div className="relative group overflow-hidden  w-full aspect-[16/10] max-w-[240px] bg-neutral-100 shadow-sm">
                                    <img
                                        src="/about/luxury-white-gold-diamond-necklace-dark-background.jpg"
                                        alt="Gold ring and necklace details close-up"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 rounded-xl"
                                    />
                                </div>

                            </div>

                        </div>

                        {/* About Us section content */}
                        <div className="w-full max-w-2xl text-center mt-20 sm:mt-28 space-y-6">
                            <h2 className="text-xl sm:text-2xl  tracking-[0.25em] text-neutral-800 uppercase">
                                About Us
                            </h2>
                            <p className="text-neutral-600 font-sans font-light text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
                                DN Diamond designs modern, unisex jewellery pieces that are handcrafted from recycled precious metals. In an industry that&apos;s focused on trends, we believe in timelessness.
                            </p>
                        </div>

                    </div>
                </section>


                {/* ==================================================
                    SECTION 3.5: THE GEOMETRY OF LIGHT (Signature Cuts Circular Orbit Carousel)
                    ================================================== */}
                <section
                    ref={orbitSectionRef}
                    className="py-16 sm:py-24 bg-gradient-to-b from-[#FAF9F6] via-[#F4F1EA] to-[#FAF9F6] relative border-t border-neutral-200 overflow-hidden"
                >
                    {/* Ambient glow orbs for luxury depth */}
                    <div className="pointer-events-none absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-white/80 blur-3xl" />
                    <div className="pointer-events-none absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-amber-100/35 blur-3xl" />

                    <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                        {/* Left Column: Interactive Circular Orbit Widget */}
                        <div className="lg:col-span-7 flex justify-center items-center h-[390px] sm:h-[580px] relative">
                            {/* Outer Architectural Halo Ring with 12 O'Clock Spotlight Marker */}
                            <div className="pointer-events-none absolute w-[308px] h-[308px] sm:w-[440px] sm:h-[440px] lg:w-[564px] lg:h-[564px] rounded-full border border-neutral-300/50 flex items-start justify-center">
                                <span className="-mt-1.5 w-2.5 h-2.5 rotate-45 bg-neutral-900 border-2 border-[#F4F1EA] block shadow-xs" />
                            </div>

                            {/* Circular Track Line */}
                            <div className="js-orbit-container w-[230px] h-[230px] sm:w-[350px] sm:h-[350px] lg:w-[460px] lg:h-[460px] rounded-full border border-neutral-300/90 border-dashed relative flex items-center justify-center">
                                {/* Central Frosted-Glass Medallion */}
                                <div className="absolute w-[134px] h-[134px] sm:w-[205px] sm:h-[205px] rounded-full bg-white/80 backdrop-blur-xl border border-white flex flex-col items-center justify-center p-4 shadow-[0_14px_45px_rgba(18,18,18,0.08)] z-10 transition-all duration-500">
                                    <span className="text-[8px] font-sans font-bold tracking-[0.25em] text-neutral-400 uppercase mb-1 hidden sm:block">
                                        {String(activeShapeIdx + 1).padStart(2, "0")} / {String(DIAMOND_SHAPES.length).padStart(2, "0")}
                                    </span>
                                    <div className="w-11 h-11 sm:w-16 sm:h-16 text-neutral-800 transition-transform duration-500 hover:scale-105 flex items-center justify-center">
                                        <img
                                            src={DIAMOND_SHAPES[activeShapeIdx].iconUrl}
                                            alt={DIAMOND_SHAPES[activeShapeIdx].name}
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                    <span className="text-[9px] sm:text-[10px] font-sans font-bold tracking-[0.25em] text-neutral-900 uppercase mt-2 text-center max-w-[110px] sm:max-w-none">
                                        {DIAMOND_SHAPES[activeShapeIdx].name}
                                    </span>
                                    <span className="text-[8px] font-sans tracking-[0.2em] text-neutral-400 uppercase mt-0.5 hidden sm:block">
                                        {DIAMOND_SHAPES[activeShapeIdx].facets} Facets
                                    </span>
                                </div>

                                {/* Floating Orbit Cards */}
                                {DIAMOND_SHAPES.map((shape, idx) => {
                                    const isActive = idx === activeShapeIdx;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => handleShapeClick(idx)}
                                            className={`js-orbit-item absolute w-11 h-11 sm:w-16 sm:h-16 rounded-full bg-white/95 backdrop-blur-sm border flex items-center justify-center cursor-pointer transition-all duration-300 focus:outline-none ${isActive
                                                ? "border-neutral-900 shadow-lg scale-115 ring-4 ring-neutral-900/10 z-20"
                                                : "border-neutral-200/90 opacity-75 hover:opacity-100 hover:border-neutral-500 hover:scale-105 z-10"
                                                }`}
                                            aria-label={`Show details of ${shape.name}`}
                                        >
                                            <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center">
                                                <img
                                                    src={shape.iconUrl}
                                                    alt={shape.name}
                                                    className={`w-full h-full object-contain transition-opacity ${isActive ? "opacity-100" : "opacity-75 hover:opacity-100"}`}
                                                />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right Column: Editorial Detailed Information Text */}
                        <div className="lg:col-span-5 text-left space-y-6 sm:space-y-8">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-[11px] font-bold tracking-[0.3em] text-neutral-500 uppercase">
                                    THE GEOMETRY OF LIGHT
                                </span>
                                {/* Prev / Next Step Controls */}
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleStepShape(-1)}
                                        className="w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-neutral-200 hover:border-neutral-900 text-neutral-800 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
                                        aria-label="Previous diamond shape"
                                    >
                                        <FaChevronLeft size={10} />
                                    </button>
                                    <button
                                        onClick={() => handleStepShape(1)}
                                        className="w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-neutral-200 hover:border-neutral-900 text-neutral-800 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
                                        aria-label="Next diamond shape"
                                    >
                                        <FaChevronRight size={10} />
                                    </button>
                                </div>
                            </div>

                            <div className="js-shape-details space-y-6">
                                <div className="space-y-4">
                                    <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-wide text-[#111111] leading-tight">
                                        {DIAMOND_SHAPES[activeShapeIdx].name}
                                    </h2>
                                    <div className="w-16 h-[1px] bg-neutral-800" />
                                </div>

                                {/* Facet, Ratio & Grade Specs */}
                                <div className="grid grid-cols-3 gap-4 py-4 border-y border-black/10">
                                    <div>
                                        <span className="text-[10px] font-sans text-neutral-400 uppercase tracking-widest block">Facet Count</span>
                                        <span className="text-base sm:text-xl font-serif text-[#111111] mt-1 block">{DIAMOND_SHAPES[activeShapeIdx].facets}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-sans text-neutral-400 uppercase tracking-widest block">L/W Ratio</span>
                                        <span className="text-base sm:text-xl font-serif text-[#111111] mt-1 block">{DIAMOND_SHAPES[activeShapeIdx].ratio}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-sans text-neutral-400 uppercase tracking-widest block">Grading</span>
                                        <span className="text-base sm:text-xl font-serif text-[#111111] mt-1 block">GIA · IGI</span>
                                    </div>
                                </div>

                                <p className="text-neutral-700 font-sans font-light text-sm sm:text-base leading-relaxed">
                                    {DIAMOND_SHAPES[activeShapeIdx].desc}
                                </p>
                                <p className="text-neutral-500 font-sans font-light text-xs sm:text-sm leading-relaxed">
                                    Our master lapidaries select cut dimensions that yield the ultimate light dispersion, capturing and refracting light in deep volumetric facets built for maximum brilliance.
                                </p>

                                <div className="pt-2">
                                    <Link
                                        href={`/diamonds?shape=${DIAMOND_SHAPES[activeShapeIdx].name.split(" ")[0]}`}
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 text-[10px] font-bold uppercase tracking-[0.22em] transition-all duration-300 shadow-xs"
                                    >
                                        <span>Explore {DIAMOND_SHAPES[activeShapeIdx].name.split(" ")[0]} Stones</span>
                                        <span>→</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ==================================================
                    SECTION: LOOSE STONES (Curated Diamonds & Gemstones)
                    ================================================== */}
                <section className="relative py-14 sm:py-24 bg-white border-t border-neutral-200/80 overflow-hidden">
                    <div className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-neutral-100 blur-3xl" />

                    <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                        {/* Left Column: Editorial Narrative & Highlights */}
                        <div className="lg:col-span-6 text-left space-y-6">
                            <AnimateOnScroll direction="up" delay={100}>
                                <span className="text-[11px] font-bold tracking-[0.3em] text-neutral-400 uppercase block">
                                    Natural Treasures
                                </span>
                                <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-wide text-[#111111] leading-tight mt-2">
                                    Loose Stones
                                </h2>
                                <p className="text-sm sm:text-base font-serif italic text-neutral-500 mt-2">
                                    Your masterpiece starts here.
                                </p>
                                <div className="w-16 h-[1px] bg-neutral-900/20 my-6" />
                                <p className="text-neutral-600 font-sans font-light text-sm sm:text-base leading-relaxed">
                                    Our Loose Stones collection features a curated selection of GIA-certified natural diamonds and vibrant gemstones like sapphires and emeralds. From classic round brilliants to trendy marquise and oval cuts, each stone is hand-selected by our founders for its exceptional fire. Whether seeking the perfect center stone for a bespoke project or a unique investment, these natural treasures provide a brilliant foundation for your dreams.
                                </p>

                                {/* Key Pillars Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
                                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-neutral-200/70 space-y-1.5">
                                        <span className="text-[10px] font-sans font-bold tracking-[0.2em] text-neutral-400 uppercase block">
                                            01 · Provenance
                                        </span>
                                        <h3 className="text-sm font-serif text-neutral-900">
                                            GIA Certified
                                        </h3>
                                        <p className="text-xs text-neutral-500 font-light leading-relaxed">
                                            Independently graded natural diamonds with verified report dossiers.
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-neutral-200/70 space-y-1.5">
                                        <span className="text-[10px] font-sans font-bold tracking-[0.2em] text-neutral-400 uppercase block">
                                            02 · Curation
                                        </span>
                                        <h3 className="text-sm font-serif text-neutral-900">
                                            Founder Selected
                                        </h3>
                                        <p className="text-xs text-neutral-500 font-light leading-relaxed">
                                            Hand-picked for superior brilliance, color saturation, and fire.
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-neutral-200/70 space-y-1.5">
                                        <span className="text-[10px] font-sans font-bold tracking-[0.2em] text-neutral-400 uppercase block">
                                            03 · Purpose
                                        </span>
                                        <h3 className="text-sm font-serif text-neutral-900">
                                            Bespoke &amp; Investment
                                        </h3>
                                        <p className="text-xs text-neutral-500 font-light leading-relaxed">
                                            Ideal center stones for custom settings or enduring asset value.
                                        </p>
                                    </div>
                                </div>

                                {/* CTAs */}
                                <div className="pt-6 flex flex-wrap items-center gap-4">
                                    <Link
                                        href="/diamonds"
                                        className="inline-flex items-center gap-2 px-7 py-3.5 bg-neutral-900 text-white hover:bg-neutral-800 rounded-xl text-[11px] font-bold uppercase tracking-[0.22em] transition-all duration-300 shadow-xs"
                                    >
                                        <span>Explore Loose Stones</span>
                                        <span>→</span>
                                    </Link>
                                    <Link
                                        href="/bespoke"
                                        className="inline-flex items-center gap-2 px-7 py-3.5 border border-neutral-300 text-neutral-900 hover:border-neutral-900 rounded-xl text-[11px] font-bold uppercase tracking-[0.22em] transition-all duration-300"
                                    >
                                        <span>Start Bespoke Design</span>
                                    </Link>
                                </div>
                            </AnimateOnScroll>
                        </div>

                        {/* Right Column: Dual Visual Showcase */}
                        <div className="lg:col-span-6">
                            <AnimateOnScroll direction="up" delay={200}>
                                <div className="relative pb-8 sm:pb-12 pr-0 sm:pr-8">
                                    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-neutral-100 shadow-md border border-neutral-200/60 group">
                                        <img
                                            src="/about/diamond-forjewelry.jpg"
                                            alt="GIA-certified natural loose diamonds"
                                            className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                                        <div className="absolute bottom-4 left-4 bg-black/40 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2.5 text-white">
                                            <span className="block text-[9px] font-sans font-bold tracking-[0.25em] uppercase text-white/80">
                                                Round · Marquise · Oval
                                            </span>
                                            <span className="block text-xs font-serif font-light tracking-wide mt-0.5">
                                                Natural Diamonds &amp; Precious Gems
                                            </span>
                                        </div>
                                    </div>

                                    {/* Floating Gemstone Inset Card */}
                                    <div className="hidden sm:block absolute bottom-0 right-0 w-48 md:w-56 aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-neutral-100 group">
                                        <img
                                            src="/about/sapphire-yellowsapphire-gems.jpg"
                                            alt="Vibrant sapphires and natural gemstones"
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    </div>
                                </div>
                            </AnimateOnScroll>
                        </div>
                    </div>
                </section>





                {/* ==================================================
                    SECTION: OUR PROMISE
                    ================================================== */}
                <section className="py-12 sm:py-20 bg-[#FAF9F6] border-t border-neutral-200 text-center">
                    <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-16 space-y-8">
                        <div className="max-w-2xl mx-auto space-y-4">
                            <AnimateOnScroll direction="up" delay={100}>
                                <h2 className="font-serif text-3xl sm:text-4xl font-light tracking-wide text-neutral-900">
                                    Our Promise
                                </h2>
                                <p className="text-neutral-500 font-sans font-light text-xs sm:text-sm leading-relaxed mt-4">
                                    At DN Diamond, we&apos;re committed to sustainable luxury and transparent craftsmanship. Every diamond jewellery piece reflects our dedication to quality, ethics, and customer satisfaction.
                                </p>
                            </AnimateOnScroll>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 pt-6">
                            {/* Promise 1 */}
                            <AnimateOnScroll direction="up" delay={150}>
                                <div className="flex flex-col items-center p-6 space-y-4 lg:border-r lg:border-neutral-200/50 last:border-r-0 h-full">
                                    <div className="text-neutral-800 text-3xl mb-1">
                                        <FaCertificate />
                                    </div>
                                    <span className="text-xs sm:text-sm font-serif font-light text-neutral-900 uppercase tracking-wider text-center max-w-[200px]">
                                        Certified Diamond Jewellery
                                    </span>
                                </div>
                            </AnimateOnScroll>

                            {/* Promise 2 */}
                            <AnimateOnScroll direction="up" delay={250}>
                                <div className="flex flex-col items-center p-6 space-y-4 lg:border-r lg:border-neutral-200/50 last:border-r-0 h-full">
                                    <div className="text-neutral-800 text-3xl mb-1">
                                        <FaTruck />
                                    </div>
                                    <span className="text-xs sm:text-sm font-serif font-light text-neutral-900 uppercase tracking-wider text-center max-w-[200px]">
                                        Free Shipping with Insurance
                                    </span>
                                </div>
                            </AnimateOnScroll>

                            {/* Promise 3 */}
                            <AnimateOnScroll direction="up" delay={350}>
                                <div className="flex flex-col items-center p-6 space-y-4 lg:border-r lg:border-neutral-200/50 last:border-r-0 h-full">
                                    <div className="text-neutral-800 text-3xl mb-1">
                                        <FaShieldAlt />
                                    </div>
                                    <span className="text-xs sm:text-sm font-serif font-light text-neutral-900 uppercase tracking-wider text-center max-w-[200px]">
                                        Lifetime Warranty
                                    </span>
                                </div>
                            </AnimateOnScroll>

                            {/* Promise 4 */}
                            <AnimateOnScroll direction="up" delay={450}>
                                <div className="flex flex-col items-center p-6 space-y-4 h-full">
                                    <div className="text-neutral-800 text-3xl mb-1">
                                        <FaGlobe />
                                    </div>
                                    <span className="text-xs sm:text-sm font-serif font-light text-neutral-900 uppercase tracking-wider text-center max-w-[200px]">
                                        Conflict-Free Sourcing
                                    </span>
                                </div>
                            </AnimateOnScroll>
                        </div>
                    </div>
                </section>



                {/* ==================================================
                    SECTION 8: FINAL CTA (Luxury Dark Section)
                    ================================================== */}
                <section className="bg-[#0B0B0B] py-14 sm:py-24 lg:py-28 text-center relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />

                    <div className="relative z-10 max-w-3xl mx-auto px-6 js-cta-content space-y-6 sm:space-y-8">
                        <span className="text-[11px] font-bold tracking-[0.3em] text-neutral-400 uppercase block">
                            THE NEXT CHAPTER
                        </span>
                        <h2 className="text-4xl sm:text-6xl font-serif font-light tracking-wide text-white leading-tight">
                            Crafting Tomorrow&apos;s Heirlooms.
                        </h2>
                        <p className="text-neutral-400 font-sans font-light text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
                            Discover jewellery that reflects timeless elegance and extraordinary craftsmanship. Connect with our concierge to reserve a private atelier consultation.
                        </p>

                        <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href="/shop">
                                <button className="group relative rounded-xl overflow-hidden px-10 py-4 bg-white border border-white text-black text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-500 focus:outline-none cursor-pointer">
                                    <span className="relative z-10 group-hover:text-white transition-colors duration-500">
                                        Explore Collection
                                    </span>
                                    <span className="absolute inset-0 bg-neutral-900 origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover:scale-y-100 -z-0" />
                                </button>
                            </Link>
                            <Link href="/contact">
                                <button className="group relative overflow-hidden rounded-xl px-10 py-4 border border-white text-white text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-500 focus:outline-none cursor-pointer bg-transparent">
                                    <span className="relative z-10 group-hover:text-[#111111] transition-colors duration-500">
                                        Book Atelier Visit
                                    </span>
                                    <span className="absolute inset-0 bg-white origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover:scale-y-100 -z-0" />
                                </button>
                            </Link>
                        </div>
                    </div>
                </section>

            </div>
        </Layout>
    );
}
