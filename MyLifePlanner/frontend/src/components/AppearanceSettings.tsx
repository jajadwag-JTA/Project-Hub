
"use client";

import { useEffect, useState } from "react";
import { Check, Palette, Sparkles, Type } from "lucide-react";

type Theme = "blush" | "lavender" | "champagne" | "sage";

const themes: {
  id: Theme;
  name: string;
  subtitle: string;
  description: string;
  colors: string[];
  mood: string;
  emoji: string;
}[] = [
  {
    id: "blush",
    name: "Blush & Rose Garden",
    subtitle: "Soft pink · Dusty rose · Ivory",
    description: "A romantic collection of rose-toned stationery, elegant journals and warm champagne details.",
    colors: ["#F9E8EC", "#E8B8C4", "#C98298", "#8E536B", "#FFF9F5"],
    mood: "Romantic and elegant",
    emoji: "🌸",
  },
  {
    id: "lavender",
    name: "Lavender Dreams",
    subtitle: "Lilac · Lavender · Plum · Pearl",
    description: "A dreamy collection inspired by lavender journals, lilac flowers and delicate pearl details.",
    colors: ["#F0EAF8", "#D6C3EB", "#B49ACF", "#77618F", "#FCF9FF"],
    mood: "Dreamy and calming",
    emoji: "💜",
  },
  {
    id: "champagne",
    name: "Vanilla & Champagne",
    subtitle: "Cream · Champagne · Beige · Mocha",
    description: "A timeless collection of cream notebooks, golden stationery and understated luxury.",
    colors: ["#F7EEDC", "#E9D5B5", "#C9A77C", "#987A60", "#FFFCF6"],
    mood: "Warm and timeless",
    emoji: "🤍",
  },
  {
    id: "sage",
    name: "Pink & Sage",
    subtitle: "Petal pink · Sage · Olive · Linen",
    description: "A botanical collection with soft pink journals, leafy greens and peaceful natural details.",
    colors: ["#F8E9E5", "#E6B9B0", "#C5D2BE", "#82947C", "#FFFAF5"],
    mood: "Fresh and peaceful",
    emoji: "🌷",
  },
];

const fonts = [
  { id: "inter", name: "Inter", description: "Modern and clean", family: "var(--font-inter)" },
  { id: "poppins", name: "Poppins", description: "Soft and elegant", family: "var(--font-poppins)" },
  { id: "dm-sans", name: "DM Sans", description: "Minimal and refined", family: "var(--font-dm-sans)" },
  { id: "lora", name: "Lora", description: "Classic and editorial", family: "var(--font-lora)" },
  { id: "playfair", name: "Playfair Display", description: "Luxury and sophisticated", family: "var(--font-playfair)" },
];

export default function AppearanceSettings({
  theme,
  setTheme,
}: {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}) {
  const [font, setFont] = useState("inter");

  useEffect(() => {
    const saved = localStorage.getItem("mylifeplanner-font");
    const selected = fonts.some((item) => item.id === saved) ? saved! : "inter";
    setFont(selected);
    document.documentElement.dataset.font = selected;
  }, []);

  function changeFont(value: string) {
    setFont(value);
    localStorage.setItem("mylifeplanner-font", value);
    document.documentElement.dataset.font = value;
  }

  return (
    <section className="space-y-7">
      <div>
        <div className="flex items-center gap-2 text-sm font-semibold theme-accent">
          <Palette size={17} />
          PERSONALISE YOUR SPACE
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Appearance & Themes
        </h1>
        <p className="mt-2 max-w-2xl text-sm theme-muted">
          Choose the atmosphere you want for your personal space. Your selected
          palette will be used throughout MyLifePlanner.
        </p>
      </div>

      <div className="rounded-2xl border p-5 theme-surface">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="theme-accent" />
          <h2 className="text-sm font-bold">Your visual experience</h2>
        </div>
        <p className="mt-2 text-xs theme-muted">
          Four coordinated collections. One beautiful planner. Change your
          theme whenever you feel like a fresh start.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {themes.map((item) => (
            <div key={item.id} className="theme-book flex flex-col justify-end p-3">
              <span className="text-2xl">{item.emoji}</span>
              <span className="mt-3 text-xs font-bold">{item.name}</span>
              <span className="mt-1 text-[10px] theme-muted">{item.mood}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4">
          <h2 className="text-base font-bold">Choose your collection</h2>
          <p className="mt-1 text-xs theme-muted">
            Select a theme to apply it to your planner.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {themes.map((item) => {
            const selected = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setTheme(item.id)}
                className={`overflow-hidden rounded-2xl border text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                  selected
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/20"
                    : "theme-surface"
                }`}
              >
                <div
                  className="flex h-28 items-end justify-between p-4"
                  style={{ background: item.colors[0] }}
                >
                  <span className="text-4xl">{item.emoji}</span>
                  <div className="flex gap-1.5">
                    {item.colors.map((color) => (
                      <span
                        key={color}
                        className="h-6 w-6 rounded-full border border-black/5 shadow-sm"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{item.name}</h3>
                    {selected && (
                      <span className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold theme-accent-soft">
                        <Check size={12} /> Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[10px] theme-muted">{item.subtitle}</p>
                  <p className="mt-3 text-xs leading-5 theme-muted">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border p-5 theme-surface">
        <div className="flex items-center gap-2">
          <Type size={17} className="theme-accent" />
          <h2 className="text-base font-bold">Typography</h2>
        </div>
        <p className="mt-1 text-xs theme-muted">
          Choose a font for your entire planner.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {fonts.map((item) => {
            const selected = font === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => changeFont(item.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  selected
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/20"
                    : "theme-surface"
                }`}
              >
                <span
                  className="block text-xl font-semibold"
                  style={{ fontFamily: item.family }}
                >
                  {item.name}
                </span>
                <span className="text-xs theme-muted">{item.description}</span>
                {selected && (
                  <span className="mt-1 block text-xs font-bold theme-accent">
                    <Check size={12} className="mr-1 inline" /> Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl p-5 theme-accent-soft">
        <p className="text-sm font-bold">Your current theme</p>
        <p className="mt-1 text-xs">
          {themes.find((item) => item.id === theme)?.emoji}{" "}
          {themes.find((item) => item.id === theme)?.name}
        </p>
        <p className="mt-2 text-[10px] opacity-75">
          Your preference is saved in this browser.
        </p>
      </div>
    </section>
  );
}
