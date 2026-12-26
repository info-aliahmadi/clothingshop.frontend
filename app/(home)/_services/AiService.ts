import CONFIG from "@root/config";
import Fetch from "@root/utils/Fetch";
import Result from "@root/app/types/Result";
import { AiStatusResponse, GiftFinderRequest, GiftFinderResponse } from "../_types/Ai/GiftFinderTypes";

export default class AiService {
  config?: RequestInit;
  baseUrl: string;

  constructor() {
    this.config = Fetch.SetDefaultHeader();
    this.baseUrl = CONFIG.API_BASEPATH ?? "";
  }

  /**
   * Calls backend AI Gift Finder endpoint
   * POST /Ai/FindGifts
   */
  async findGifts(request: GiftFinderRequest): Promise<Result<GiftFinderResponse>> {
      const response = await Fetch.Post<Result<GiftFinderResponse>>(
        `${this.baseUrl}/Ai/FindGifts`,
        request,
        this.config
      );
      return response;
  }

  /**
   * Health check for AI service
   * GET /Ai/Status
   */
  async getStatus(): Promise<Result<AiStatusResponse>> {
      const response = await Fetch.Get<Result<AiStatusResponse>>(
        `${this.baseUrl}/Ai/Status`,
        this.config
      );
      return response;
  }
}
