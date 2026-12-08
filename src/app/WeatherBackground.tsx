"use client";

import type { Weather } from "@/lib/weather";

// 흰색 + 녹색 톤 안에서 날씨에 따라 화면 위쪽 배경이 은은하게 바뀐다.
const tops: Record<string, string> = {
  clear: "#e7ede9",
  cloudy: "#e8ebe9",
  fog: "#eff1f0",
  rain: "#dfe5e2",
  snow: "#f0f3f1",
  storm: "#d6ddd9",
  night: "#d9e0dc",
};

export default function WeatherBackground({ weather }: { weather: Weather | null }) {
  const key = !weather ? "clear" : !weather.isDay && weather.sky === "clear" ? "night" : weather.sky;
  const top = tops[key];
  const drops = weather && (weather.sky === "rain" || weather.sky === "storm");
  const flakes = weather?.sky === "snow";
  const sun = (!weather || weather.sky === "clear") && weather?.isDay !== false;
  const stars = key === "night";

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-white">
      <div
        className="absolute inset-x-0 top-0 h-[70vh] transition-colors duration-1000"
        style={{ background: `linear-gradient(180deg, ${top} 0%, #ffffff 100%)` }}
      />
      {sun && (
        <div
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(225,232,212,0.9) 0%, rgba(225,232,212,0) 70%)" }}
        />
      )}
      {key === "fog" && (
        <div className="absolute inset-x-0 top-24 h-40 bg-white/60 blur-2xl" />
      )}
      {drops &&
        Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="wx-drop absolute top-0 h-6 w-px bg-[#8a9a91]/40"
            style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.23}s`, animationDuration: `${1 + (i % 4) * 0.2}s` }}
          />
        ))}
      {flakes &&
        Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="wx-flake absolute top-0 h-1.5 w-1.5 rounded-full bg-[#b2c0b8]/70"
            style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 6) * 0.9}s`, animationDuration: `${6 + (i % 5)}s` }}
          />
        ))}
      {stars &&
        Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-white"
            style={{ left: `${(i * 53) % 100}%`, top: `${4 + ((i * 29) % 30)}%`, opacity: 0.8 }}
          />
        ))}
    </div>
  );
}
