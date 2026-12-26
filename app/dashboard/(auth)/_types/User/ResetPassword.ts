export default interface ResetPassword {
  email: string;
  newPassword: string;
  confirmPassword: string;
  token: string;
}
