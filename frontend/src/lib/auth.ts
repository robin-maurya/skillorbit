export type AuthUser = {
  id: number;
  name: string;
  email: string;
  profileImageUrl?: string | null;
};

export type UserProfile = {
  id: number;
  fullName: string;
  email: string;
  company: string | null;
  jobTitle: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  profileImageUrl: string | null;
};

export type ProfileUpdate = Omit<UserProfile, "id" | "email">;

function responseMessage(result: unknown, status: number, path: string) {
  const problem = result && typeof result === "object"
    ? result as { detail?: unknown; message?: unknown; error?: unknown }
    : null;
  if (typeof problem?.detail === "string") return problem.detail;
  if (typeof problem?.message === "string") return problem.message;
  if (path === "/api/auth/login" && status === 403) return "Incorrect email or password.";
  if (typeof problem?.error === "string" && problem.error !== "Forbidden") return problem.error;
  return `Request failed (${status}).`;
};

export class AuthApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "AuthApiError";
  }
}

function getApiBaseUrl() {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    return process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:8080`;
  }
  return "http://localhost:8080";
}

export function profileImageSrc(value: string | null | undefined) {
  if (value === "/api/profile/image") return `${getApiBaseUrl()}${value}`;
  return value?.match(/^https?:\/\/\S+$/i) ? value : null;
}

async function readResponse(response: Response): Promise<unknown> {
  const body = await response.text();
  if (!body) return null;
  try {
    return JSON.parse(body) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      if (!response.ok) return body;
      throw new Error("The server returned an invalid response.");
    }
    throw error;
  }
}

async function backendRequest(path: string, method: "GET" | "POST" | "PUT", data?: object): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers: data ? { "Content-Type": "application/json" } : undefined,
      credentials: "include",
      cache: method === "GET" ? "no-store" : undefined,
      body: data ? JSON.stringify(data) : undefined,
    });
  } catch {
    throw new Error("Can't reach the SkillOrbit server. Make sure the backend is running, then try again.");
  }

  const result = await readResponse(response);
  if (!response.ok) {
    throw new AuthApiError(responseMessage(result, response.status, path), response.status);
  }
  return result;
}

const authPost = (path: string, data?: object) => backendRequest(`/api/auth/${path}`, "POST", data);

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;
  const user = value as Record<string, unknown>;
  return typeof user.id === "number"
    && typeof user.name === "string"
    && typeof user.email === "string"
    && (user.profileImageUrl === undefined || user.profileImageUrl === null || typeof user.profileImageUrl === "string");
}

function isUserProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  const optionalFields = ["company", "jobTitle", "bio", "location", "website", "profileImageUrl"];
  return typeof profile.id === "number"
    && typeof profile.fullName === "string"
    && typeof profile.email === "string"
    && optionalFields.every((field) => profile[field] === null || typeof profile[field] === "string");
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const response = await authPost("login", { email, password });
  if (!isAuthUser(response)) throw new Error("The server returned invalid account details.");
  return response;
}

export async function register(fullName: string, email: string, password: string): Promise<AuthUser> {
  const response = await authPost("register", { fullName, email, password });
  if (!isAuthUser(response)) throw new Error("The server returned invalid account details.");
  return response;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const result = await backendRequest("/api/auth/me", "GET");
  if (!isAuthUser(result)) throw new Error("The server returned invalid account details.");
  return result;
}

export async function getProfile(): Promise<UserProfile> {
  const result = await backendRequest("/api/profile", "GET");
  if (!isUserProfile(result)) throw new Error("The server returned invalid profile details.");
  return result;
}

export async function updateProfile(profile: ProfileUpdate): Promise<UserProfile> {
  const result = await backendRequest("/api/profile", "PUT", profile);
  if (!isUserProfile(result)) throw new Error("The server returned invalid profile details.");
  return result;
}

async function profileImageRequest(method: "PUT" | "DELETE", file?: File): Promise<UserProfile> {
  let response: Response;
  try {
    const formData = new FormData();
    if (file) formData.append("file", file);
    response = await fetch(`${getApiBaseUrl()}/api/profile/image`, {
      method,
      body: file ? formData : undefined,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error("Can't reach the SkillOrbit server. Make sure the backend is running, then try again.");
  }

  const result = await readResponse(response);
  if (!response.ok) {
    throw new AuthApiError(responseMessage(result, response.status, "/api/profile/image"), response.status);
  }
  if (!isUserProfile(result)) throw new Error("The server returned invalid profile details.");
  return result;
}

export function uploadProfileImage(file: File) {
  return profileImageRequest("PUT", file);
}

export function removeProfileImage() {
  return profileImageRequest("DELETE");
}

export async function logoutFromServer(): Promise<void> {
  await authPost("logout");
}
