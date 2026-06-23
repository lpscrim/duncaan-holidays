import Hero from "@/components/Home/Hero";
import About from "@/components/Home/About";

export default function Home() {
  return (
    <div className="flex w-lvw font-sans">
      <main className="flex min-h-lvh w-full flex-col items-center justify-between px-4 lg:px-16 ">
        <Hero />
        <About />
      </main>
    </div>
  );
}
