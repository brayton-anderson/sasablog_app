export interface Profile {
  id: string
  email: string
  avatar_url?: string
  display_name?: string
  created_at: string
}

export interface Post {
  id: string
  user_id: string
  title: string
  slug: string
  content: string
  image_url?: string
  published: boolean
  word_count?: number
  created_at: string
  updated_at: string
  // joined
  author?: { email: string; display_name?: string }
  comments?: { count: number }[]
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  body: string
  created_at: string
  // joined
  author?: { email: string; display_name?: string }
}

export interface WordCountResult {
  words: number
  characters: number
  reading_time_minutes: number
}
