import * as WebBrowser from "expo-web-browser";
import { supabase } from "./supabase";

WebBrowser.maybeCompleteAuthSession();


function extractParamsFromUrl(url: string) {
  const parsedUrl = new URL(url)
  const hash = parsedUrl.hash.substring(1) // Remove the leading '#'
  const params = new URLSearchParams(hash)
  return {
    access_token: params.get('access_token'),
    expires_in: parseInt(params.get('expires_in') || '0'),
    refresh_token: params.get('refresh_token'),
    token_type: params.get('token_type'),
    provider_token: params.get('provider_token'),
    code: params.get('code'),
  }
}

export async function signInWithGoogle() {
  const redirectTo = "matesync://auth/callback";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
    },
  });

  if (error) throw error;
  const oauthUrl = data.url;
  if (!oauthUrl) throw new Error("Missing OAuth URL");

  const result = await WebBrowser.openAuthSessionAsync(oauthUrl, redirectTo);
  console.log("Result:", result);
  if (result.type === "cancel" || result.type === "dismiss") return;
  if (result.type !== "success" || !result.url) {
    throw new Error("OAuth was not completed");
  }
  const params = extractParamsFromUrl(result.url);

  const access_token = params.access_token;
  const refresh_token = params.refresh_token;
  if (!access_token || !refresh_token) {
    throw new Error("Missing tokens from sign-in redirect");
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token,
    refresh_token,
  });
  if (sessionError) throw sessionError;
}
