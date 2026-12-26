import {NextRequest, NextResponse} from 'next/server';
import AuthenticationService from '@root/app/dashboard/(auth)/_service/AuthenticationService';
import ForgotPassword from '@root/app/dashboard/(auth)/_types/User/ForgotPassword';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';
import Result from '@root/app/types/Result';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body?.email === 'string' ? body.email.trim() : '';

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        {
          succeeded: false,
          status: ResultStatusEnum.InvalidValidation,
          message: 'Valid email is required',
          errors: [],
        } as Result<boolean>,
        {status: 400},
      );
    }

    const service = new AuthenticationService();
    const forgotModel: ForgotPassword = {email};
    const result = await service.forgotPassword(forgotModel);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      {
        succeeded: false,
        status: ResultStatusEnum.ExceptionThrowed,
        message: 'Failed to send password reset email',
        errors: [],
      } as Result<boolean>,
      {status: 500},
    );
  }
}
