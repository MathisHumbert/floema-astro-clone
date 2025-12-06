export interface PrismicImage {
  url: string;
  alt: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface PrismicLink {
  url: string;
  link_type: string;
  target?: string;
}

export type PrismicRichText = any[];

export interface ProductHighlight {
  highlights_icon: string;
  highlights_text: string;
}

export interface ProductInformation {
  informations_label: string;
  informations_description: string;
}

export interface ProductData {
  image: PrismicImage;
  model?: PrismicImage;
  title: string;
  collection: {
    data: {
      title: string;
    };
  };
  highlights: ProductHighlight[];
  informations: ProductInformation[];
  link_url: PrismicLink;
  link_text: string;
}

export interface CollectionProductLink {
  products_product: {
    id: string;
    type: string;
    tags: string[];
    lang: string;
    slug: string;
    first_publication_date: string;
    last_publication_date: string;
    uid: string;
    link_type: string;
    isBroken: boolean;
    data: ProductData;
  };
}

export interface CollectionData {
  title: string;
  description: string;
  products: CollectionProductLink[];
}

export interface ProductLink {
  product: {
    id: string;
    type: string;
    tags: string[];
    lang: string;
    slug: string;
    first_publication_date: string;
    last_publication_date: string;
    uid: string;
    link_type: string;
    isBroken: boolean;
    data: {
      image?: any;
      model?: any;
    };
  };
}

export interface CollectionOrder {
  collection: {
    id: string;
    type: string;
    tags: string[];
    lang: string;
    slug: string;
    first_publication_date: string;
    last_publication_date: string;
    uid: string;
    link_type: string;
    isBroken: boolean;
  };
}

export interface GalleryItem {
  image: {
    url: string;
    alt: string;
    dimensions?: {
      width: number;
      height: number;
    };
  };
}

export interface HomeData {
  collection?: string;
  gallery: GalleryItem[];
  button: string;
}

export interface CollectionsData {
  list: CollectionOrder[];
}

export interface NavigationItem {
  text: string;
  link: {
    id: string;
    type: string;
    tags: string[];
    slug: string;
    lang: string;
    uid: string;
    link_type: string;
    isBroken: boolean;
  };
}

export interface NavigationData {
  list: NavigationItem[];
}

export interface MetaData {
  title: string;
  description?: string;
}

export interface AboutGalleryItem {
  image: PrismicImage;
}

export interface AboutTitleSlice {
  slice_type: "title";
  primary: {
    text: string;
  };
}

export interface AboutContentSlice {
  slice_type: "content";
  primary: {
    type: "Left" | "Right";
    label: string;
    description: PrismicRichText;
    image: PrismicImage;
  };
}

// Type pour un item de highlight
export interface AboutHighlightItem {
  image: PrismicImage;
}

export interface AboutHighlightSlice {
  slice_type: "highlight";
  primary: {
    link: PrismicLink;
    label?: string;
    title: string;
  };
  items: AboutHighlightItem[];
}

export interface AboutGallerySlice {
  slice_type: "gallery";
  items: AboutGalleryItem[];
}

export type AboutSlice =
  | AboutTitleSlice
  | AboutContentSlice
  | AboutHighlightSlice
  | AboutGallerySlice;

export interface AboutData {
  gallery: AboutGalleryItem[];
  body: AboutSlice[];
  footer_copyright: string;
  footer_credits: PrismicRichText;
}
