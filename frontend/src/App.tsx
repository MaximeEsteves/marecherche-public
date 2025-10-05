import './index.css'

import Header from "./components/Header";
import Presentation from "./components/Presentation";

import featuresData from "./data/features.json"

import {
  UserIcon,
  PowerIcon,
  RocketLaunchIcon,
  BuildingOfficeIcon,
  AdjustmentsVerticalIcon,
  LightBulbIcon,
  ClipboardDocumentCheckIcon,
  BriefcaseIcon,
  PencilSquareIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  SpeakerWaveIcon,
  SparklesIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";


const iconsMap: Record<string, React.ComponentType<any>> = {
  UserIcon,
  PowerIcon,
  RocketLaunchIcon,
  BuildingOfficeIcon,
  AdjustmentsVerticalIcon,
  LightBulbIcon,
  ClipboardDocumentCheckIcon,
  BriefcaseIcon,
  PencilSquareIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  SpeakerWaveIcon,
  SparklesIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  PaperAirplaneIcon,
};


const mapFeature = (f: any) => ({
  ...f,
  icon: typeof f.icon === "string" ? iconsMap[f.icon] ?? undefined : f.icon,
});

//Normalise une section (peut contenir `features` ou `pages`)
const mapSection = (section: any) => {
  if (!section) return section;

  if (Array.isArray(section.pages)) {
    return {
      ...section,
      pages: section.pages.map((p: any) => ({
        ...p,
        images: p.images ?? [],
        features: Array.isArray(p.features) ? p.features.map(mapFeature) : [],
      })),
    };
  }
  return {
    ...section,
    features: Array.isArray(section.features) ? section.features.map(mapFeature) : [],
    images: section.images ?? [],
  };
};


function App() {
  const firstSection = mapSection(featuresData.firstSection)
  const secondSection = mapSection(featuresData.secondSection)
  const thirdSection = mapSection(featuresData.thirdSection)

  return (
    <div>
      <div className="min-h-screen">
        <Header />
      </div>
      <main id="presentation">
        <Presentation
          title={firstSection.title}
          subtitle={firstSection.subtitle}
          description={firstSection.description}
          features={firstSection.features}
          imageSrc={firstSection.images}
          imagePosition="left"
          weightImg="w-full"
          heightImg="h-auto"
          divMedia="max-lg:hidden lg:flex-1"
          divText="flex-1"
        />

        <Presentation
          title={secondSection.title}
          subtitle={secondSection.subtitle}
          description={secondSection.description}
          features={secondSection.features}
          imageSrc={secondSection.images}
          imagePosition="right"
          weightImg="w-96"
          heightImg="h-auto"
          divMedia="hidden lg:flex-1 lg:flex lg:justify-center"
          divText="flex-1 "
        />
      <div id="conseil">
        <Presentation
          pages={thirdSection.pages}
          imagePosition="left"
          weightImg="w-full"
          heightImg="h-auto"
          divMedia="lg:flex-1 max-lg:hidden"
          divText="flex-1"
        />
      </div>
      </main>
    </div>
  );
}

export default App;
