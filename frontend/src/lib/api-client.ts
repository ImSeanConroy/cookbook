import axios from "axios";
import { config } from "@/config";

/**
 * Shared axios instance for the Cookbook API. Sends the auth session cookie.
 */
export const apiClient = axios.create({
  baseURL: `${config.BASE_URL}/api`,
  withCredentials: true,
});

/**
 * Extracts a user-facing message from an API or runtime error.
 */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
};

/**
 * Runs a request and rethrows failures as an Error with a user-facing message.
 */
export const request = async <T>(
  fn: () => Promise<T>,
  fallback: string
): Promise<T> => {
  try {
    return await fn();
  } catch (err: unknown) {
    throw new Error(getErrorMessage(err, fallback));
  }
};
