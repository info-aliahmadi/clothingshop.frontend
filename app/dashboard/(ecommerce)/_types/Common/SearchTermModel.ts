export default interface SearchTermModel {
  id: number;
  keyword: string;
  count: number;
  lastSearchedOnUtc: string;
  lastResultCount: number;
  hasResults?: boolean;
}
