import type { Course } from "./types";

// The JavaScript and React courses of the first CodeMap. Every link was checked on 2026-12-25 with
// YouTube's oEmbed endpoint (all answered), and every language label matches the channel. The numbers
// of videos are the ones YouTube showed on 2026-12-26. That list had no Arabic React course.

export const courses: Course[] = [
  {
    track: "javascript",
    title: "Learn JavaScript In Arabic",
    instructor: "Elzero Web School",
    language: "ar",
    url: "https://www.youtube.com/playlist?list=PLDoPjvoNmBAx3kiplQR_oeDqLDBUDYwVv",
    videos: 188,
  },
  {
    track: "javascript",
    title: "كورس javascript شرح لغة javascript من البداية الى النهاية",
    instructor: "Abdelrahman Gamal",
    language: "ar",
    url: "https://www.youtube.com/playlist?list=PLknwEmKsW8OsnUAj3ThlerzPeMKk9GXXR",
    videos: 25,
  },
  {
    track: "javascript",
    title: "JavaScript tutorial for beginners (2024)",
    instructor: "Bro Code",
    language: "en",
    url: "https://www.youtube.com/playlist?list=PLZPZq0r_RZOO1zkgO4bIdfuLpizCeHYKv",
    videos: 80,
  },
  {
    track: "javascript",
    title: "JavaScript Tutorials",
    instructor: "freeCodeCamp.org",
    language: "en",
    url: "https://www.youtube.com/playlist?list=PLWKjhJtqVAbleDe3_ZA8h3AO2rXar-q2V",
    videos: 9,
  },
  {
    track: "react",
    title: "Full Modern React Tutorial",
    instructor: "Net Ninja",
    language: "en",
    url: "https://www.youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d",
    videos: 32,
  },
  {
    track: "react",
    title: "ReactJS Course For Beginners 2023",
    instructor: "PedroTech",
    language: "en",
    url: "https://www.youtube.com/playlist?list=PLpPqplz6dKxW5ZfERUPoYTtNUNvrEebAR",
    videos: 19,
  },
  {
    track: "react",
    title: "ReactJS Tutorial for Beginners",
    instructor: "Codevolution",
    language: "en",
    url: "https://www.youtube.com/playlist?list=PLC3y8-rFHvwgg3vaYJgHGnModB54rxOk3",
    videos: 120,
  },
];
