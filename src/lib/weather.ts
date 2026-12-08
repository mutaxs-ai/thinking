"use client";

// 서울의 지금 날씨를 Open-Meteo(무료, 키 없음)에서 가져온다. 위치 권한은 묻지 않는다.
import { useEffect, useState } from "react";

export type Sky = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";
export type Weather = { sky: Sky; isDay: boolean; temp: number };

const URL =
  "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current=temperature_2m,weather_code,is_day&timezone=Asia%2FSeoul";

// WMO 날씨 코드 → 단순한 하늘 상태
export function skyFromCode(code: number): Sky {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  if (code >= 51) return "rain";
  return "cloudy";
}

export const skyLabel: Record<Sky, string> = {
  clear: "맑음",
  cloudy: "흐림",
  fog: "안개",
  rain: "비",
  snow: "눈",
  storm: "뇌우",
};

const CACHE_KEY = "thinking-app:weather";
const TEN_MIN = 10 * 60 * 1000;

export function useSeoulWeather() {
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    let alive = true;
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
      if (cached && Date.now() - cached.at < TEN_MIN) {
        queueMicrotask(() => alive && setWeather(cached.weather));
        return () => {
          alive = false;
        };
      }
    } catch {}

    fetch(URL)
      .then((r) => r.json())
      .then((d) => {
        const w: Weather = {
          sky: skyFromCode(d.current.weather_code),
          isDay: d.current.is_day === 1,
          temp: Math.round(d.current.temperature_2m),
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), weather: w }));
        if (alive) setWeather(w);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return weather;
}
