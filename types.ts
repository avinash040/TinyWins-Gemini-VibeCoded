export enum UserRole {
  Parent = 'parent',
  Child = 'child',
}

export enum ChallengeMode {
  ChildFacing = 'child-facing',
  ParentFacing = 'parent-facing',
}

export enum ChallengeStatus {
  Pending = 'pending',
  Completed = 'completed',
}

// --- Child Facing ---
export enum ChildFacingContentType {
  Comic = 'comic',
  VideoCartoon = 'video-cartoon',
  VideoGame = 'video-game',
}

export interface ComicContent {
  type: ChildFacingContentType.Comic;
  imageUrl: string; // base64 string
  title: string;
}

export interface VideoCartoonContent {
  type: ChildFacingContentType.VideoCartoon;
  title:string;
  videoUrl?: string; // Populated when generation is done
  operation?: any; // Stores the video generation operation object for polling
}

export interface GeneratedGameContent {
  type: ChildFacingContentType.VideoGame;
  title: string;
  htmlContent: string; // The full HTML/CSS/JS for the game
}

export type ChildFacingContent = ComicContent | VideoCartoonContent | GeneratedGameContent;

// --- Parent Facing ---
export enum ParentFacingContentType {
    ExpertPlan = 'expert-plan',
    GameIdea = 'game-idea',
    Story = 'story',
    Song = 'song',
}

export interface ExpertPlanContent {
  type: ParentFacingContentType.ExpertPlan;
  tips: string[];
  activity: { name: string; description: string; };
  script: string;
}

export interface ParentGameIdeaContent {
    type: ParentFacingContentType.GameIdea;
    title: string;
    description: string;
    materials: string[];
}

export interface ParentStoryContent {
    type: ParentFacingContentType.Story;
    title: string;
    content: string;
}

export interface ParentSongContent {
    type: ParentFacingContentType.Song;
    title: string;
    lyrics: string;
    tuneSuggestion: string;
}

export type ParentFacingContent = ExpertPlanContent | ParentGameIdeaContent | ParentStoryContent | ParentSongContent;


// --- Combined ---
export type AIContent = ChildFacingContent | ParentFacingContent;

export interface Challenge {
  id: string;
  text: string;
  mode: ChallengeMode;
  childContentMode?: ChildFacingContentType;
  parentContentMode?: ParentFacingContentType;
  status: ChallengeStatus;
  aiContent: AIContent | null;
}
