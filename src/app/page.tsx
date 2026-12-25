import AboutUs from "./_components/aboutus/AboutUs";
import Hero from "./_components/hero/Hero";
import LearningPaths from "./_components/learningPaths/LearningPaths";

export default function Home() {
  return (
    <>
      <Hero />
      <LearningPaths id="learning-paths" />
      <AboutUs />
    </>
  );
}
