import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import CONFIG from '@root/config';
import AdminCreditTopUpModel from '../_types/Credit/AdminCreditTopUpModel';
import AdminStoreCreditAccountListModel from '../_types/Credit/AdminStoreCreditAccountListModel';
import AdminStoreCreditAccountModel from '../_types/Credit/AdminStoreCreditAccountModel';
import CreditWithdrawalRequestModel from '../_types/Credit/CreditWithdrawalRequestModel';
import AdminUserPaymentAccountsModel from '../_types/Credit/AdminUserPaymentAccountsModel';

export default class CreditService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getAdminAccountList = async (
    searchParams: GridDataBound,
  ): Promise<Result<PaginatedList<AdminStoreCreditAccountListModel>>> => {
    return Fetch.Post<Result<PaginatedList<AdminStoreCreditAccountListModel>>>(
      CONFIG.API_BASEPATH + '/Credit/GetAdminAccountList',
      searchParams,
      this.config,
    );
  };

  getAdminTopUpList = async (
    searchParams: GridDataBound,
  ): Promise<Result<PaginatedList<AdminCreditTopUpModel>>> => {
    return Fetch.Post<Result<PaginatedList<AdminCreditTopUpModel>>>(
      CONFIG.API_BASEPATH + '/Credit/GetAdminTopUpList',
      searchParams,
      this.config,
    );
  };

  getAdminTopUpById = async (
    topUpId: number,
  ): Promise<Result<AdminCreditTopUpModel>> => {
    const params = new URLSearchParams({topUpId: topUpId.toString()});
    return Fetch.Get<Result<AdminCreditTopUpModel>>(
      CONFIG.API_BASEPATH + `/Credit/GetAdminTopUpById?${params.toString()}`,
      this.config,
    );
  };

  getAdminAccountByUserId = async (
    userId: number,
    take = 50,
  ): Promise<Result<AdminStoreCreditAccountModel>> => {
    const params = new URLSearchParams({
      userId: userId.toString(),
      take: take.toString(),
    });
    return Fetch.Get<Result<AdminStoreCreditAccountModel>>(
      CONFIG.API_BASEPATH +
        `/Credit/GetAdminAccountByUserId?${params.toString()}`,
      this.config,
    );
  };

  getAdminWithdrawalList = async (
    searchParams: GridDataBound,
  ): Promise<Result<PaginatedList<CreditWithdrawalRequestModel>>> => {
    return Fetch.Post<Result<PaginatedList<CreditWithdrawalRequestModel>>>(
      CONFIG.API_BASEPATH + '/Credit/GetAdminWithdrawalList',
      searchParams,
      this.config,
    );
  };

  getAdminWithdrawalById = async (
    withdrawalId: number,
  ): Promise<Result<CreditWithdrawalRequestModel>> => {
    const params = new URLSearchParams({withdrawalId: withdrawalId.toString()});
    return Fetch.Get<Result<CreditWithdrawalRequestModel>>(
      CONFIG.API_BASEPATH +
        `/Credit/GetAdminWithdrawalById?${params.toString()}`,
      this.config,
    );
  };

  getAdminUserPaymentAccounts = async (
    userId: number,
    take = 50,
  ): Promise<Result<AdminUserPaymentAccountsModel>> => {
    const params = new URLSearchParams({
      userId: userId.toString(),
      take: take.toString(),
    });
    return Fetch.Get<Result<AdminUserPaymentAccountsModel>>(
      CONFIG.API_BASEPATH +
        `/Credit/GetAdminUserPaymentAccounts?${params.toString()}`,
      this.config,
    );
  };

  rejectWithdrawal = async (request: {
    withdrawalId: number;
    adminNote?: string | null;
  }): Promise<Result<CreditWithdrawalRequestModel>> => {
    return Fetch.Post<Result<CreditWithdrawalRequestModel>>(
      CONFIG.API_BASEPATH + '/Credit/RejectWithdrawal',
      request,
      this.config,
    );
  };

  markWithdrawalPaid = async (request: {
    withdrawalId: number;
    payoutReference?: string | null;
    adminNote?: string | null;
  }): Promise<Result<CreditWithdrawalRequestModel>> => {
    return Fetch.Post<Result<CreditWithdrawalRequestModel>>(
      CONFIG.API_BASEPATH + '/Credit/MarkWithdrawalPaid',
      request,
      this.config,
    );
  };
}
