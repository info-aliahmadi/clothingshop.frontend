import {NextRequest, NextResponse} from 'next/server';
import AuthenticationService from '@root/app/dashboard/(auth)/_service/AuthenticationService';
import ResetPassword from '@root/app/dashboard/(auth)/_types/User/ResetPassword';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body?.email === 'string' ? body.email.trim() : '';
    const newPassword =
      typeof body?.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword =
      typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';
    const token = typeof body?.token === 'string' ? body.token : '';

    if (!email || !email.includes('@')) {
      return NextResponse.json({
        succeeded: false,
        status: AccountStatusEnum.Invalid,
        message: 'Valid email is required',
        errors: ['Valid email is required'],
      } as AccountResult);
    }

    if (!token) {
      return NextResponse.json({
        succeeded: false,
        status: AccountStatusEnum.InvalidCode,
        message: 'Reset token is required',
        errors: ['Reset token is required'],
      } as AccountResult);
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({
        succeeded: false,
        status: AccountStatusEnum.Invalid,
        message: 'Password must be at least 6 characters',
        errors: ['Password must be at least 6 characters'],
      } as AccountResult);
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({
        succeeded: false,
        status: AccountStatusEnum.Invalid,
        message: 'Passwords do not match',
        errors: ['Passwords do not match'],
      } as AccountResult);
    }

    const service = new AuthenticationService();
    const model: ResetPassword = {
      email,
      newPassword,
      confirmPassword,
      token,
    };
    const result = await service.resetPassword(model);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({
      succeeded: false,
      status: AccountStatusEnum.Failed,
      message: 'Failed to reset password',
      errors: ['Failed to reset password'],
    } as AccountResult);
  }
}
