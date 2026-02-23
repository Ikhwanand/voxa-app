export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  gender?: "male" | "female";
}

export type RecordingStatus = "processing" | "completed" | "failed";

export interface Recording {
  id: string;
  title: string;
  date: string;
  duration: number; // in seconds
  status: RecordingStatus;
  participants: string[];
  audioUrl?: string;
}

export interface TranscriptSegment {
  id: string;
  speaker: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

export interface ActionItem {
  id: string;
  task: string;
  assignee?: string;
  dueDate?: string;
  completed: boolean;
}

export interface AudioInsights {
  recordingId: string;
  summary: string;
  actionItems: ActionItem[];
  tags: string[];
}
