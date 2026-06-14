export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  template: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  isActive: boolean;
  showInMenu: boolean;
  sortOrder: number;
  authorId: string | null;
  author?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsBanner {
  id: string;
  title: string;
  image: string;
  link: string | null;
  position: string;
  target: string;
  isActive: boolean;
  sortOrder: number;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsSlider {
  id: string;
  name: string;
  position: string;
  autoPlay: boolean;
  interval: number;
  isActive: boolean;
  items: CmsSliderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CmsSliderItem {
  id: string;
  title: string;
  image: string;
  link: string | null;
  caption: string | null;
  sortOrder: number;
  sliderId: string;
}

export interface CmsMenu {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  items: CmsMenuItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CmsMenuItem {
  id: string;
  label: string;
  url: string;
  target: string;
  parentId: string | null;
  sortOrder: number;
  menuId: string;
  children?: CmsMenuItem[];
}

export interface CmsBlock {
  id: string;
  name: string;
  identifier: string;
  content: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CmsSection =
  | 'cms'
  | 'cms-pages'
  | 'cms-banners'
  | 'cms-sliders'
  | 'cms-menus'
  | 'cms-blocks';
