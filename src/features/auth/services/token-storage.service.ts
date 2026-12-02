import * as Keychain from "react-native-keychain";

const TOKEN_SERVICE = "event-booking-auth";

export async function saveToken(token: string): Promise<void> {
  await Keychain.setGenericPassword("auth-token", token, {
    service: TOKEN_SERVICE,
  });
}

export async function getToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: TOKEN_SERVICE,
  });

  if (!credentials) {
    return null;
  }

  return credentials.password;
}

export async function removeToken(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: TOKEN_SERVICE,
  });
}
