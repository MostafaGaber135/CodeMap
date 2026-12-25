import AboutUs from "@/app/_components/aboutus/AboutUs";
import Hero from "@/app/_components/hero/Hero";
import LearningPaths from "@/app/_components/learningPaths/LearningPaths";

export default function Home() {
  return (
    <>
      <Hero />
      <LearningPaths id="learning-paths" />
      <AboutUs />
    </>
  );
}
