import { CartDrawer, Footer, Header } from "@/components/site-shell"
import {
  AboutCta,
  AboutHero,
  CoreValues,
  HowWeWork,
  MissionVision,
  OurStory,
  WhyTiltil,
  type AboutContent,
} from "./about-sections"

const aboutContent = {
  hero: {
    badge: "আমাদের গল্প",
    title: "প্রকৃতির কাছ থেকে আপনার টেবিলে।",
    description:
      "বিশুদ্ধ খাবার, স্বচ্ছ উৎস আর যত্নের গল্প—আপনার পরিবারের প্রতিদিনের জন্য।",
    imageAlt: "বাংলাদেশের কৃষিজমিতে উৎপাদিত তাজা ও প্রাকৃতিক খাবার",
  },
  story: {
    eyebrow: "আমাদের যাত্রা",
    title: "একটি ছোট ভাবনা, একটি বড় প্রতিশ্রুতি",
    text: "বাজারে খাবারের অভাব নেই, কিন্তু কোনটা সত্যিই খাঁটি, তা বোঝা কঠিন। এই চিন্তা থেকেই Tiltil-এর যাত্রা। আমরা চেয়েছি এমন একটি জায়গা তৈরি করতে, যেখানে আপনি চোখ বন্ধ করে ভরসা করতে পারেন। প্রতিটি পণ্য কোথা থেকে আসছে, কীভাবে প্যাক হচ্ছে, তা আমরা নিজেরা জানি এবং আপনাকেও জানাই।",
  },
  missionVision: {
    mission: {
      title: "আমাদের লক্ষ্য",
      text: "প্রতিটি পরিবারের টেবিলে বিশুদ্ধ, নিরাপদ ও ন্যায্যমূল্যের খাবার পৌঁছে দেওয়া।",
    },
    vision: {
      title: "আমাদের স্বপ্ন",
      text: "এমন একটি বাংলাদেশ, যেখানে ভালো খাবার কারও জন্য বিলাসিতা নয়, বরং প্রতিদিনের অভ্যাস।",
    },
  },
  values: {
    eyebrow: "Tiltil",
    title: "আমাদের মূল্যবোধ",
    items: [
      {
        title: "বিশুদ্ধতার প্রতিশ্রুতি",
        description:
          "প্রতিটি পণ্য বাছাই ও প্যাক করার সময় আমরা স্বচ্ছতা এবং মানকে সবার আগে রাখি।",
        icon: "leaf",
      },
      {
        title: "যত্নে বাছাই",
        description:
          "বিশ্বস্ত কৃষক ও ছোট উৎপাদকদের কাছ থেকে সরাসরি সংগ্রহ করি, যাতে স্বাদ থাকে আসল।",
        icon: "shield",
      },
      {
        title: "আপনার জন্য",
        description:
          "প্রতিটি অর্ডার আমাদের কাছে একটি সম্পর্ক—আপনার সুস্থতা ও আনন্দই আমাদের অনুপ্রেরণা।",
        icon: "heart",
      },
    ],
  },
  howWeWork: {
    eyebrow: "আমাদের কাজের ধারা",
    title: "যত্নের প্রতিটি ধাপ",
    steps: [
      {
        number: "০১",
        title: "সরাসরি সংগ্রহ",
        description:
          "বিশ্বস্ত কৃষক ও ছোট উৎপাদকদের কাছ থেকে সরাসরি পণ্য নিই, মাঝখানে কোনো অপ্রয়োজনীয় হাত নেই।",
        icon: "source",
      },
      {
        number: "০২",
        title: "মান যাচাই",
        description:
          "প্রতিটি পণ্য প্যাক করার আগে গুণমান, ঘ্রাণ ও স্বাদ পরীক্ষা করা হয়।",
        icon: "quality",
      },
      {
        number: "০৩",
        title: "পরিচ্ছন্ন প্যাকেজিং",
        description:
          "স্বাস্থ্যসম্মত পরিবেশে যত্ন করে মোড়কজাত করি, যাতে পণ্য সতেজ থাকে।",
        icon: "packaging",
      },
      {
        number: "০৪",
        title: "দ্রুত ডেলিভারি",
        description: "অর্ডার করার পর [২–৩ দিনের মধ্যে] আপনার দরজায় পৌঁছে দিই।",
        icon: "delivery",
      },
    ],
  },
  whyTiltil: {
    eyebrow: "আপনার আস্থাই আমাদের শক্তি",
    title: "কেন Tiltil?",
    description:
      "প্রতিটি অর্ডারে যত্ন, মান এবং স্বচ্ছতা—যে কারণে আপনার পাশে Tiltil।",
    items: [
      "খাঁটি ও ভেজালমুক্ত পণ্য",
      "কৃষকের কাছ থেকে সরাসরি সংগ্রহ",
      "ন্যায্য ও স্বচ্ছ দাম",
      "[ক্যাশ অন ডেলিভারি / সারা দেশে ডেলিভারি]",
      "অর্ডার ট্র্যাক করার সুবিধা",
      "যেকোনো সমস্যায় দ্রুত সহায়তা",
    ],
  },
  stats: {
    title: "বিশুদ্ধতার পথে আমাদের যাত্রা",
    items: [
      { value: "[১০০০+]", label: "সন্তুষ্ট গ্রাহক" },
      { value: "[৫০+]", label: "খাঁটি পণ্য" },
      { value: "[২০+]", label: "বিশ্বস্ত উৎপাদক" },
      { value: "[৬৪]", label: "জেলায় ডেলিভারি" },
    ],
  },
  testimonial: {
    quote:
      "পণ্যের মান আর স্বাদে সত্যিই পার্থক্য বোঝা যায়। প্যাকেজিংও খুব পরিচ্ছন্ন।",
    attribution: "[গ্রাহকের নাম], [শহর]",
  },
  cta: {
    title: "স্বাস্থ্যকর অভ্যাস শুরু হোক আজই",
    subtitle:
      "আপনার পছন্দের পণ্যগুলো দেখে নিন, প্রথম অর্ডারেই বুঝবেন পার্থক্যটা।",
    primaryLabel: "পণ্য দেখুন",
    primaryHref: "/products",
    secondaryLabel: "আমাদের সাথে কথা বলুন",
    secondaryHref: "/contact",
  },
} satisfies AboutContent

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header solid />
      <main className="pt-20">
        <AboutHero content={aboutContent.hero} />
        <OurStory content={aboutContent.story} />
        <MissionVision content={aboutContent.missionVision} />
        <CoreValues content={aboutContent.values} />
        <HowWeWork content={aboutContent.howWeWork} />
        <WhyTiltil content={aboutContent.whyTiltil} />
        {/* <AboutStats content={aboutContent.stats} />
        <Testimonial content={aboutContent.testimonial} /> */}
        <AboutCta content={aboutContent.cta} />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
