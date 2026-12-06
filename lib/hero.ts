export interface HeroSlide {
  src: string
  alt: string
  href: string
}

export interface HeroFeatureImage {
  src: string
  alt: string
  href: string
}

export interface HeroSettings {
  slides: HeroSlide[]
  featureImage: HeroFeatureImage
}

export const defaultHeroSettings: HeroSettings = {
  slides: [
    {
      src: "https://cdn.ghorerbazar.com/banner/5YSzm1796229893-light-1000x400.jpg",
      alt: "Hatika promotional banner, slide 1",
      href: "/products/hatika-honey-box-2",
    },
    {
      src: "https://cdn.ghorerbazar.com/banner/0WMzX1796129559-dark-1000x400.png",
      alt: "Hatika promotional banner, slide 2",
      href: "/products/hatika-honey-box",
    },
  ],
  featureImage: {
    src: "https://cdn.ghorerbazar.com/banner/gfT361796230191-1583x1295.jpg",
    alt: "Featured product",
    href: "/products/hatika-honey-box",
  },
}
