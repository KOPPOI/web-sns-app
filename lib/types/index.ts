import { Timestamp } from 'firebase/firestore';

// ユーザー型定義
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// 投稿型定義
export interface Post {
  id: string;
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  content: string;
  createdAt: Timestamp;
  likes: string[]; // ユーザーIDの配列
  commentCount: number;
}

// コメント型定義
export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  content: string;
  createdAt: Timestamp;
}

// 投稿作成時の型
export interface CreatePostData {
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  content: string;
  createdAt: Timestamp;
  likes: string[];
  commentCount: number;
}

// コメント作成時の型
export interface CreateCommentData {
  postId: string;
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  content: string;
  createdAt: Timestamp;
}
