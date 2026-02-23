"use client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ==================== Types ====================

export interface User {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
}

export interface Recording {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: "processing" | "completed" | "failed";
  participants: string[];
  audioUrl?: string;
  user_id: number;
  created_at: string;
}

export interface RecordingCreate {
  id: string;
  title: string;
  date: string;
  duration: number;
  participants?: string[];
  audioUrl?: string;
}

export interface TranscriptSegment {
  id: number;
  speaker: string;
  text: string;
  startTime: number;
  endTime: number;
  recording_id: string;
}

export interface ActionItem {
  id: number;
  task: string;
  assignee: string;
  dueDate?: string;
  completed: boolean;
  recording_id: string;
}

export interface AudioInsight {
  id: number;
  summary: string;
  tags: string[];
  recording_id: string;
  actionItems: ActionItem[];
}

export interface ChatMessage {
  id: number;
  recording_id: string;
  user_id: number;
  sender: "user" | "ai";
  text: string;
  created_at: string;
}

export interface ChatRAGResponse {
  message: ChatMessage;
  sources: Array<{
    id: number;
    speaker: string;
    text: string;
    startTime: number;
    endTime: number;
  }>;
}

// ==================== Auth Helpers ====================

function getAuthToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token");
  }
  return null;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ==================== Auth API ====================

export async function login(
  email: string,
  password: string,
): Promise<{ access_token: string; token_type: string }> {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Login failed");
  }

  return response.json();
}

export async function register(
  email: string,
  password: string,
  full_name: string,
): Promise<User> {
  return apiRequest<User>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, full_name }),
  });
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>("/api/v1/auth/me");
}

export async function updateCurrentUser(data: {
  name?: string;
}): Promise<User> {
  return apiRequest<User>("/api/v1/users/me", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteCurrentUser(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/v1/users/me", {
    method: "DELETE",
  });
}

// ==================== Recordings API ====================

export async function fetchRecordings(
  skip = 0,
  limit = 100,
): Promise<Recording[]> {
  return apiRequest<Recording[]>(
    `/api/v1/recordings/?skip=${skip}&limit=${limit}`,
  );
}

export async function fetchRecording(recordingId: string): Promise<Recording> {
  return apiRequest<Recording>(`/api/v1/recordings/${recordingId}`);
}

export async function createRecording(
  recording: RecordingCreate,
): Promise<Recording> {
  return apiRequest<Recording>("/api/v1/recordings/", {
    method: "POST",
    body: JSON.stringify(recording),
  });
}

export async function deleteRecording(
  recordingId: string,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/v1/recordings/${recordingId}`, {
    method: "DELETE",
  });
}

// ==================== Transcripts API ====================

export async function fetchTranscript(
  recordingId: string,
): Promise<TranscriptSegment[]> {
  return apiRequest<TranscriptSegment[]>(
    `/api/v1/recordings/${recordingId}/transcript`,
  );
}

// ==================== Insights API ====================

export async function fetchInsights(
  recordingId: string,
): Promise<AudioInsight> {
  return apiRequest<AudioInsight>(`/api/v1/insights/recording/${recordingId}`);
}

// ==================== AI API ====================

export async function transcribeAudio(
  recordingId: string,
  file: File,
): Promise<{ message: string }> {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append("recording_id", recordingId);
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/v1/ai/transcribe`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Transcription failed");
  }

  return response.json();
}

export async function generateInsights(
  recordingId: string,
): Promise<AudioInsight> {
  return apiRequest<AudioInsight>(`/api/v1/ai/insights/${recordingId}`, {
    method: "POST",
  });
}

// ==================== Chat API ====================

export async function fetchChatMessages(
  recordingId: string,
): Promise<ChatMessage[]> {
  return apiRequest<ChatMessage[]>(
    `/api/v1/chat/recordings/${recordingId}/messages`,
  );
}

export async function sendChatMessage(
  recordingId: string,
  text: string,
): Promise<ChatRAGResponse> {
  return apiRequest<ChatRAGResponse>(
    `/api/v1/chat/recordings/${recordingId}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ text }),
    },
  );
}

export async function clearChatHistory(
  recordingId: string,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/api/v1/chat/recordings/${recordingId}/messages`,
    {
      method: "DELETE",
    },
  );
}
