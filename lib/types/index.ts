import { Timestamp } from 'firebase/firestore';

// ユーザー型定義
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// チケット型定義
export interface Ticket {
  id: string;
  matchName: string;       // 試合名
  homeTeam: string;        // ホームチーム
  awayTeam: string;        // アウェイチーム
  matchDate: Timestamp;    // 試合日時
  venue: string;           // 会場
  price: number;           // 価格（円）
  imageUrl: string;        // 試合画像URL
  availableSeats: number;  // 残席数
}

// 購入履歴型定義
export interface Purchase {
  id: string;
  userId: string;
  ticketId: string;
  matchName: string;
  matchDate: Timestamp;
  venue: string;
  price: number;
  pointsEarned: number;    // 獲得ポイント（価格の10%）
  purchasedAt: Timestamp;
}

// ユーザーポイント型定義
export interface UserPoints {
  uid: string;
  totalPoints: number;
  updatedAt: Timestamp;
}

// 購入作成時の型
export interface CreatePurchaseData {
  userId: string;
  ticketId: string;
  matchName: string;
  matchDate: Timestamp;
  venue: string;
  price: number;
  pointsEarned: number;
}
