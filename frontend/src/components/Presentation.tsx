// src/components/Presentation.tsx
import { useState, useEffect, useRef } from "react";

type Feature = {
  name: string;
  description: string;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};
type Page = {
  title?: string;
  subtitle?: string;
  description?: string;
  images?: string[];
  features: Feature[];
};
type PresentationProps = {
  title?: string;
  subtitle?: string;
  description?: string;
  features?: Feature[];
  imageSrc?: string[];
  imagePosition?: "left" | "right";
  weightImg?: string;
  heightImg?: string;
  divMedia?: string;
  divText?: string;
  pages?: Page[];
};

export default function Presentation({
  title,
  subtitle,
  description,
  features = [],
  imageSrc = [],
  imagePosition = "right",
  weightImg,
  heightImg,
  divMedia,
  divText,
  pages,
}: PresentationProps) {

  const mergedFeatures = pages && pages.length > 0
    ? pages.flatMap((p) => p.features)
    : features;

  const mergedPages = pages && pages.length > 0
    ? pages
    : [{ title, subtitle, description, images: imageSrc, features }];

  const featuresCount = Math.max(1, mergedFeatures.length);

  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentImages = mergedPages.flatMap((p) => p.images || []);
  const currentImage = currentImages[activeIndex] ?? currentImages[0] ?? "";

  const renderMedia = (src?: string) => {
    if (!src) {
      return <div className={`rounded-xl shadow-xl ${weightImg} ${heightImg}`} />;
    }
    if (src.endsWith(".mp4")) {
      return (
        <video
          key={src}
          src={src}
          autoPlay
          loop
          muted
          playsInline
          className={`rounded-xl shadow-xl transition-all duration-700 ${weightImg ?? ""} ${heightImg ?? ""}`}
        />
      );
    }
    return (
      <img
        key={src}
        src={src}
        alt={`Media ${activeIndex + 1}`}
        className={`rounded-xl shadow-xl transition-all duration-700 ${weightImg ?? ""} ${heightImg ?? ""}`}
      />
    );
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const containerRect = container.getBoundingClientRect();
      const containerTop = containerRect.top;
      const viewportHeight = window.innerHeight;

      const progress = (viewportHeight - containerTop) / (viewportHeight * featuresCount);

      let idx = Math.floor(progress * featuresCount);
      if (idx < 0) idx = 0;
      if (idx >= featuresCount) idx = featuresCount - 1;

      setActiveIndex(idx);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [featuresCount]);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-gray-900">
      <div className="sticky top-0 flex items-center justify-center h-screen px-6 lg:px-8">
        <div
          className={`flex flex-col lg:flex-row items-center gap-12 w-[85%] ${
            imagePosition === "left" ? "lg:flex-row-reverse" : ""
          }`}
        >
          <div className={`${divMedia ?? "hidden lg:flex-1 lg:flex lg:justify-center"}`}>
            {renderMedia(currentImage)}
          </div>

          <div className={`${divText ?? "flex-1"} text-white flex gap-6`}>
            <div className="relative flex flex-col items-center">
              <div className="absolute top-0 bottom-0 w-[2px] bg-gray-700" />
              {mergedFeatures.map((_, idx) => (
                <div
                  key={idx}
                  className={`relative z-10 w-4 h-4 rounded-full border-2 mt-6 first:mt-0 ${
                    idx === activeIndex
                      ? "bg-indigo-500 border-indigo-500 scale-110"
                      : "bg-gray-900 border-gray-500"
                  }`}
                />
              ))}
            </div>
            <div className="flex-1">
              {mergedPages.map((page, pageIdx) => {
                const pageFeaturesStart = mergedPages
                  .slice(0, pageIdx)
                  .reduce((acc, p) => acc + p.features.length, 0);

                const pageFeaturesEnd = pageFeaturesStart + page.features.length;

                // On affiche uniquement la page correspondant à l’index actif
                if (activeIndex >= pageFeaturesStart && activeIndex < pageFeaturesEnd) {
                  return (
                    <div key={pageIdx}>
                      <h2 className="text-indigo-400 font-semibold text-base">
                        {page.subtitle ?? subtitle}
                      </h2>
                      <p className="text-2xl sm:text-4xl font-bold mt-2">
                        {page.title ?? title}
                      </p>
                      <p className="mt-6 text-gray-300">
                        {page.description ?? description}
                      </p>

                      <div className="mt-10 space-y-10 xs:text-base text-xs">
                        {page.features.map((feature, idx) => {
                          const globalIdx = pageFeaturesStart + idx;
                          const Icon = feature.icon;
                          return (
                            <div
                              key={feature.name + idx}
                              className={`transition-all duration-500 ${
                                globalIdx === activeIndex ? "text-white" : "text-gray-500"
                              }`}
                            >
                              <dt className="font-semibold flex items-center gap-2">
                                {Icon ? (
                                  <Icon className="w-5 h-5 text-indigo-400" />
                                ) : null}
                                {feature.name}
                              </dt>
                              <dd>{feature.description}</dd>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Spacer : en fonction du nombre total de features */}
      <div style={{ height: `${featuresCount * 100}vh` }} />
    </div>
  );
}
