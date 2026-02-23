import { User, Recording, TranscriptSegment, AudioInsights } from "@/types";

export const mockUser: User = {
  id: "u-1",
  name: "Alex Sterling",
  email: "alex.sterling@example.com",
  gender: "male",
  avatarUrl: "https://avatar.iran.liara.run/public/boy",
};

export const mockRecordings: Recording[] = [
  {
    id: "r-1",
    title: "Project Alpha Overview Lecture",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    duration: 3450, // seconds
    status: "completed",
    participants: ["Alex Sterling", "Dr. Jamie Rivera"],
    audioUrl: "/dummy-audio-1.mp3",
  },
  {
    id: "r-2",
    title: "Design Interview - Taylor Swift",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
    duration: 2100,
    status: "completed",
    participants: ["Alex Sterling", "Taylor Swift"],
    audioUrl: "/dummy-audio-2.mp3",
  },
  {
    id: "r-3",
    title: "Engineering Team Standup",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    duration: 1800,
    status: "completed",
    participants: ["Alex Sterling", "Engineering Team"],
  },
  {
    id: "r-4",
    title: "Client Pitch: Acme Corp",
    date: new Date().toISOString(),
    duration: 0,
    status: "processing",
    participants: ["Alex Sterling", "Client Team"],
  },
];

export const mockTranscript: TranscriptSegment[] = [
  {
    id: "t-1",
    speaker: "Alex Sterling",
    startTime: 0,
    endTime: 15,
    text: "Alright, let's get started. Thanks everyone for joining the presentation. The main goal today is to align on the upcoming concepts for the new mobile release.",
  },
  {
    id: "t-2",
    speaker: "Jamie Rivera",
    startTime: 16,
    endTime: 32,
    text: "Yeah, totally. I think we need to prioritize the new onboarding flow before we push the dark mode update. User feedback from the beta strongly suggests onboarding is our biggest drop-off point.",
  },
  {
    id: "t-3",
    speaker: "Sam Chen",
    startTime: 33,
    endTime: 45,
    text: "I agree with Jamie. From an engineering standpoint, rearranging the onboarding screens is a lower lift and higher impact right now.",
  },
  {
    id: "t-4",
    speaker: "Alex Sterling",
    startTime: 46,
    endTime: 60,
    text: "Okay, that makes sense. So, Jamie, can you finalize the onboarding wireframes by Thursday? And Sam, I'll need a technical feasibility check on the new auth provider by Friday.",
  },
  {
    id: "t-5",
    speaker: "Jamie Rivera",
    startTime: 61,
    endTime: 65,
    text: "Will do. Wireframes by Thursday.",
  },
  {
    id: "t-6",
    speaker: "Sam Chen",
    startTime: 66,
    endTime: 72,
    text: "Got it. Auth technical feasibility by Friday. I'll ask Sarah to help me out with the backend hooks.",
  },
  {
    id: "t-7",
    speaker: "Alex Sterling",
    startTime: 73,
    endTime: 85,
    text: "Perfect. We'll also need to talk about the budget for the new marketing push, but let's table that for next week's sync when Finance is here. Anything else?",
  },
  {
    id: "t-8",
    speaker: "Jamie Rivera",
    startTime: 86,
    endTime: 90,
    text: "Nope, I think we're good.",
  },
];

export const mockInsights: AudioInsights = {
  recordingId: "r-1",
  summary:
    "The speakers aligned on prioritizing the new onboarding flow over the dark mode update for the upcoming mobile release, citing user feedback regarding drop-off rates. Tasks were assigned for wireframes and technical feasibility checks. The marketing budget discussion was postponed pending Finance's availability next week.",
  actionItems: [
    {
      id: "a-1",
      task: "Finalize new onboarding wireframes",
      assignee: "Jamie Rivera",
      dueDate: "Thursday",
      completed: false,
    },
    {
      id: "a-2",
      task: "Technical feasibility check on new auth provider",
      assignee: "Sam Chen",
      dueDate: "Friday",
      completed: false,
    },
    {
      id: "a-3",
      task: "Schedule marketing budget sync with Finance",
      assignee: "Alex Sterling",
      dueDate: "Next Week",
      completed: false,
    },
  ],
  tags: ["Q3 Strategy", "Mobile App", "Onboarding", "Action Required"],
};
