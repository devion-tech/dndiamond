"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaLinkedin,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "@/redux/categorySlice";
import { useStore } from "@/context/StoreContext";
import DottedWordmark from "../ui/DottedWordmark";

const getDisplayCategoryName = (apiName) => {
  if (!apiName) return "";
  const lower = apiName.toLowerCase();
  if (lower === "ring") return "Rings";
  if (lower === "earring") return "Earrings";
  if (lower === "bracelets" || lower === "bracelet")
    return "Bracelets & Bangles";
  if (lower === "necklace") return "Necklaces";
  return apiName.charAt(0).toUpperCase() + apiName.slice(1);
};

export default function Footer() {
  const dispatch = useDispatch();
  const { items: apiCategories, loading: categoriesLoading } = useSelector(
    (state) => state.categories
  );
  const { region, saveRegion } = useStore();
  const mounted = useSyncExternalStore(
    () => () => { },
    () => true,
    () => false
  );

  useEffect(() => {
    if (!apiCategories || apiCategories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, apiCategories]);

  const activeRegion = mounted ? region : "HK";

  // Accordion toggle state for mobile view
  const [openSections, setOpenSections] = useState({
    shop: false,
    diamonds: false,
    about: false,
    services: false,
    locations: false,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const getLocations = () => {
    switch (activeRegion) {
      case "AU":
        return [
          "Sydney, NSW (Primary Showroom)",
          "Chicago, IL",
          "New York, NY",
          "San Francisco, CA",
        ];
      case "NZ":
        return [
          "Auckland, NZ (Primary Showroom)",
          "Chicago, IL",
          "New York, NY",
          "San Francisco, CA",
        ];
      case "HK":
      default:
        return [
          "T.S.T, Hong Kong (Office & Showroom)",
          "Chicago, IL",
          "New York, NY",
          "San Francisco, CA",
        ];
    }
  };

  const categoriesList =
    apiCategories && apiCategories.length > 0
      ? apiCategories.map((cat) => ({
        name: getDisplayCategoryName(cat.name),
        slug: cat.slug,
      }))
      : [];

  return (
    <footer className="bg-[#0B0B0B] text-white font-sans pt-16 pb-10 text-left">
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Footer Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 border-b border-[#1A1A1A] pb-16">
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-3">
              <Link href="/" className="inline-block">
                <span className="text-xl sm:text-2xl font-light tracking-[0.35em] text-white uppercase">
                  DNDIAMONDS
                </span>
              </Link>
              <p className="text-xs font-light leading-relaxed max-w-sm text-neutral-400">
                Ethically sourced diamonds, masterfully crafted bespoke jewelry,
                and extraordinary designs created to celebrate your life&apos;s most
                meaningful moments.
              </p>
            </div>
            {/* Social Links */}
            <div className="flex items-center gap-5 pt-2">
              <a
                href="#"
                className="text-neutral-500 hover:text-white transition-colors duration-300"
                aria-label="Instagram"
              >
                <FaInstagram size={16} />
              </a>
              <a
                href="#"
                className="text-neutral-500 hover:text-white transition-colors duration-300"
                aria-label="Twitter"
              >
                <FaTwitter size={16} />
              </a>
              <a
                href="#"
                className="text-neutral-500 hover:text-white transition-colors duration-300"
                aria-label="Facebook"
              >
                <FaFacebook size={16} />
              </a>
              <a
                href="#"
                className="text-neutral-500 hover:text-white transition-colors duration-300"
                aria-label="YouTube"
              >
                <FaYoutube size={16} />
              </a>
              <a
                href="#"
                className="text-neutral-500 hover:text-white transition-colors duration-300"
                aria-label="LinkedIn"
              >
                <FaLinkedin size={16} />
              </a>
            </div>
          </div>

          {/* Collapsible/Grid Columns (Columns 2-5) */}
          <div className="lg:col-span-6 grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
            {/* Column 2: Shop Jewelry (Dynamic API Categories) */}
            <div className="border-b border-[#1A1A1A] md:border-b-0 pb-4 md:pb-0">
              <button
                onClick={() => toggleSection("shop")}
                className="w-full flex justify-between items-center py-2 text-left md:pointer-events-none focus:outline-none group"
              >
                <h4 className="text-[10px] font-sans font-bold tracking-[0.25em] text-white uppercase">
                  Jewelry
                </h4>
                <span className="text-sm font-light text-neutral-500 md:hidden">
                  {openSections.shop ? "−" : "+"}
                </span>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 md:max-h-none md:opacity-100 ${openSections.shop
                  ? "max-h-96 opacity-100 mt-4"
                  : "max-h-0 opacity-0 md:mt-5"
                  }`}
              >
                <ul className="space-y-3.5 text-xs font-light text-neutral-400">
                  {categoriesLoading && categoriesList.length === 0 ? (
                    <li className="text-neutral-500 py-0.5">Loading...</li>
                  ) : (
                    categoriesList.map((cat) => (
                      <li key={cat.slug || cat.name}>
                        <Link
                          href={`/category/${cat.slug}`}
                          className="hover:text-white transition-colors duration-300 block py-0.5"
                        >
                          {cat.name}
                        </Link>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>

            {/* Column 3: Diamonds (Matches Header Diamond Submenu) */}
            <div className="border-b border-[#1A1A1A] md:border-b-0 pb-4 md:pb-0">
              <button
                onClick={() => toggleSection("diamonds")}
                className="w-full flex justify-between items-center py-2 text-left md:pointer-events-none focus:outline-none group"
              >
                <h4 className="text-[10px] font-sans font-bold tracking-[0.25em] text-white uppercase">
                  Diamonds
                </h4>
                <span className="text-sm font-light text-neutral-500 md:hidden">
                  {openSections.diamonds ? "−" : "+"}
                </span>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 md:max-h-none md:opacity-100 ${openSections.diamonds
                  ? "max-h-96 opacity-100 mt-4"
                  : "max-h-0 opacity-0 md:mt-5"
                  }`}
              >
                <ul className="space-y-3.5 text-xs font-light text-neutral-400">
                  <li>
                    <Link
                      href="/diamonds?origin=natural"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      Natural Diamond
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/diamonds?origin=labgrown"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      Lab Grown Diamond
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Column 4: About Us */}
            <div className="border-b border-[#1A1A1A] md:border-b-0 pb-4 md:pb-0">
              <button
                onClick={() => toggleSection("about")}
                className="w-full flex justify-between items-center py-2 text-left md:pointer-events-none focus:outline-none"
              >
                <h4 className="text-[10px] font-sans font-bold tracking-[0.25em] text-white uppercase">
                  About
                </h4>
                <span className="text-sm font-light text-neutral-500 md:hidden">
                  {openSections.about ? "−" : "+"}
                </span>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 md:max-h-none md:opacity-100 ${openSections.about
                  ? "max-h-96 opacity-100 mt-4"
                  : "max-h-0 opacity-0 md:mt-5"
                  }`}
              >
                <ul className="space-y-3.5 text-xs font-light text-neutral-400">
                  <li>
                    <Link
                      href="/about"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/our-story"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      Our Story
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/certification"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      Certification
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      Journal
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Column 5: Customer Services */}
            <div className="border-b border-[#1A1A1A] md:border-b-0 pb-4 md:pb-0">
              <button
                onClick={() => toggleSection("services")}
                className="w-full flex justify-between items-center py-2 text-left md:pointer-events-none focus:outline-none"
              >
                <h4 className="text-[10px] font-sans font-bold tracking-[0.25em] text-white uppercase">
                  Services
                </h4>
                <span className="text-sm font-light text-neutral-500 md:hidden">
                  {openSections.services ? "−" : "+"}
                </span>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 md:max-h-none md:opacity-100 ${openSections.services
                  ? "max-h-96 opacity-100 mt-4"
                  : "max-h-0 opacity-0 md:mt-5"
                  }`}
              >
                <ul className="space-y-3.5 text-xs font-light text-neutral-400">
                  <li>
                    <Link
                      href="/contact"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#faq"
                      className="hover:text-white transition-colors duration-300 block py-0.5"
                    >
                      FAQs
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 6: Locations & Region Selector */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <button
                onClick={() => toggleSection("locations")}
                className="w-full flex justify-between items-center py-2 text-left lg:pointer-events-none focus:outline-none"
              >
                <h4 className="text-[10px] font-sans font-bold tracking-[0.25em] text-white uppercase">
                  Showrooms
                </h4>
                <span className="text-sm font-light text-neutral-500 lg:hidden">
                  {openSections.locations ? "−" : "+"}
                </span>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 lg:max-h-none lg:opacity-100 ${openSections.locations
                  ? "max-h-96 opacity-100 mt-4"
                  : "max-h-0 opacity-0 lg:mt-5"
                  }`}
              >
                <ul className="space-y-2.5 text-xs font-light text-neutral-400">
                  {getLocations().map((loc, idx) => (
                    <li key={idx} className="block py-0.5">
                      {loc}
                    </li>
                  ))}
                </ul>
                {activeRegion === "HK" && (
                  <div className="text-[11px] font-light text-neutral-500 space-y-1 pt-3.5 mt-3.5 border-t border-[#1A1A1A]">
                    <p>Tel: +852 3693 4141</p>
                    <p>Email: dndiamondshk@yahoo.com</p>
                  </div>
                )}
                {mounted && (
                  <div className="flex items-center gap-2 pt-4 mt-4 border-t border-[#1A1A1A]">
                    <span className="text-[9px] uppercase tracking-[0.2em] text-neutral-500">
                      Region:
                    </span>
                    {[
                      { code: "HK", label: "HK" },
                      { code: "AU", label: "AU" },
                      { code: "NZ", label: "NZ" },
                    ].map((reg) => (
                      <button
                        key={reg.code}
                        type="button"
                        onClick={() => saveRegion(reg.code)}
                        className={`px-2 py-0.5 text-[10px] tracking-wider uppercase rounded-xs border transition-colors cursor-pointer ${activeRegion === reg.code
                          ? "border-white text-white bg-white/10"
                          : "border-neutral-800 text-neutral-500 hover:text-white hover:border-neutral-600"
                          }`}
                      >
                        {reg.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Block */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-[9px] font-medium text-neutral-500 tracking-widest uppercase">
          {/* Copyright & Trademark */}
          <div>
            <span>© D.n.diamonds (HK) Ltd. All rights reserved.</span>
          </div>
          {/* Legal and Contact Links */}
          <div className="flex flex-wrap items-center gap-6 justify-center md:justify-end">
            <Link
              href="/privacy-policy"
              className="hover:text-white transition-colors duration-300"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-of-service"
              className="hover:text-white transition-colors duration-300"
            >
              Terms of Service
            </Link>
            <Link
              href="/contact"
              className="hover:text-white transition-colors duration-300"
            >
              Support & Inquiries
            </Link>
          </div>
        </div>
      </div>

      {/* Full-Width Dotted Brand Wordmark */}
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <DottedWordmark text="DNDIAMONDS" />
      </div>
    </footer>
  );
}
