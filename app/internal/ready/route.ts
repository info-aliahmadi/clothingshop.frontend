// Match the installed build and public origin without returning credentials or environment values.
export async function GET(request: Request) {
  const origin = process.env.HYDRA_PUBLIC_ORIGIN;
  const key = process.env.HYDRA_VAPID_PUBLIC_KEY;
  const ready = !!origin && !!key && !!process.env.NEXTAUTH_SECRET &&
    process.env.NEXTAUTH_URL === origin + '/internal/auth' &&
    request.headers.get('X-Hydra-Origin') === origin &&
    request.headers.get('X-Hydra-Push-Key') === key;
  return new Response(null, {status: ready ? 204 : 404, headers: {'Cache-Control':'no-store'}});
}
