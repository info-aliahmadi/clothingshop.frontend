export type SearchHit = {
  id: string;
  title: string;
  subtitle?: string | null;
  href: string;
};

export type SearchSection = {
  type: string;
  title: string;
  hits: SearchHit[];
};

export type GlobalSearchResponse = {
  sections: SearchSection[];
};
