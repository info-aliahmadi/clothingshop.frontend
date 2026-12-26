import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import AiSettingModel, { TestAiConnectionRequest } from '../_types/AiSettingModel';

export default class AiSettingService {
  config?: RequestInit;
  jwt: string;

  constructor(jwt: string) {
    this.jwt = jwt;
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  /**
   * Retrieves the current AI / LLM service configuration
   */
  getSettings = async (): Promise<Result<AiSettingModel>> => {
    return Fetch.Get<Result<AiSettingModel>>(
      CONFIG.API_BASEPATH + '/Ai/GetSettings',
      this.config
    );
  };

  /**
   * Saves updated AI / LLM service configuration
   */
  addOrUpdateSettings = async (setting: AiSettingModel): Promise<Result<AiSettingModel>> => {
    return Fetch.Post<Result<AiSettingModel>>(
      CONFIG.API_BASEPATH + '/Ai/AddOrUpdateSettings',
      setting,
      this.config
    );
  };

  /**
   * Tests connection to the configured or specified LLM provider
   */
  testConnection = async (request?: TestAiConnectionRequest): Promise<Result<string>> => {
    return Fetch.Post<Result<string>>(
      CONFIG.API_BASEPATH + '/Ai/TestConnection',
      request ?? {},
      this.config
    );
  };
}
