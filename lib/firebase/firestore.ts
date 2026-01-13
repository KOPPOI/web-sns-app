import {
  Timestamp,
} from 'firebase/firestore';
import { Ticket, Purchase, CreatePurchaseData, UserPoints } from '@/lib/types';

// コレクション名
const PURCHASES_KEY = 'demo_purchases';
const POINTS_KEY = 'demo_points';

// サンプルチケットデータ
export const sampleTickets: Omit<Ticket, 'id'>[] = [
  {
    matchName: '東京FC vs 大阪ユナイテッド',
    homeTeam: '東京FC',
    awayTeam: '大阪ユナイテッド',
    matchDate: Timestamp.fromDate(new Date('2026-02-15T14:00:00')),
    venue: '国立競技場',
    price: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?w=800',
    availableSeats: 150,
  },
  {
    matchName: '横浜マリナーズ vs 名古屋グランパス',
    homeTeam: '横浜マリナーズ',
    awayTeam: '名古屋グランパス',
    matchDate: Timestamp.fromDate(new Date('2026-02-22T15:00:00')),
    venue: '横浜スタジアム',
    price: 8500,
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
    availableSeats: 200,
  },
  {
    matchName: '川崎フロンターレ vs 鹿島アントラーズ',
    homeTeam: '川崎フロンターレ',
    awayTeam: '鹿島アントラーズ',
    matchDate: Timestamp.fromDate(new Date('2026-03-01T13:00:00')),
    venue: '等々力陸上競技場',
    price: 15000,
    imageUrl: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800',
    availableSeats: 80,
  },
  {
    matchName: '浦和レッズ vs ガンバ大阪',
    homeTeam: '浦和レッズ',
    awayTeam: 'ガンバ大阪',
    matchDate: Timestamp.fromDate(new Date('2026-03-08T16:00:00')),
    venue: '埼玉スタジアム2002',
    price: 18000,
    imageUrl: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800',
    availableSeats: 50,
  },
  {
    matchName: 'サガン鳥栖 vs 清水エスパルス',
    homeTeam: 'サガン鳥栖',
    awayTeam: '清水エスパルス',
    matchDate: Timestamp.fromDate(new Date('2026-03-15T14:00:00')),
    venue: '駅前不動産スタジアム',
    price: 9000,
    imageUrl: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800',
    availableSeats: 300,
  },
];

// チケット一覧を取得（サンプルデータを使用）
export const getTickets = (): Ticket[] => {
  return sampleTickets.map((ticket, index) => ({
    ...ticket,
    id: `ticket-${index + 1}`,
  }));
};

// 特定のチケットを取得
export const getTicketById = (ticketId: string): Ticket | null => {
  const tickets = getTickets();
  return tickets.find(t => t.id === ticketId) || null;
};

// デモ購入処理（ローカルストレージ使用）
export const createPurchaseDemo = async (data: CreatePurchaseData): Promise<string> => {
  // 少し遅延を入れてリアルな感じに
  await new Promise(resolve => setTimeout(resolve, 800));

  const purchaseId = `purchase-${Date.now()}`;
  const purchase: Purchase = {
    id: purchaseId,
    ...data,
    purchasedAt: Timestamp.now(),
  };

  // 購入履歴を保存
  const purchases = getPurchaseHistoryDemo(data.userId);
  purchases.unshift(purchase);
  if (typeof window !== 'undefined') {
    localStorage.setItem(`${PURCHASES_KEY}_${data.userId}`, JSON.stringify(purchases));
  }

  // ポイントを加算
  addUserPointsDemo(data.userId, data.pointsEarned);

  return purchaseId;
};

// ユーザーの購入履歴を取得（デモ）
export const getPurchaseHistoryDemo = (userId: string): Purchase[] => {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(`${PURCHASES_KEY}_${userId}`);
  if (!stored) return [];

  try {
    const purchases = JSON.parse(stored);
    // Timestampを復元
    return purchases.map((p: Record<string, unknown>) => ({
      ...p,
      matchDate: new Timestamp(
        (p.matchDate as Record<string, number>).seconds,
        (p.matchDate as Record<string, number>).nanoseconds
      ),
      purchasedAt: new Timestamp(
        (p.purchasedAt as Record<string, number>).seconds,
        (p.purchasedAt as Record<string, number>).nanoseconds
      ),
    }));
  } catch {
    return [];
  }
};

// 旧API互換
export const getPurchaseHistory = async (userId: string): Promise<Purchase[]> => {
  return getPurchaseHistoryDemo(userId);
};

// ユーザーのポイント残高を取得（デモ）
export const getUserPoints = async (userId: string): Promise<number> => {
  if (typeof window === 'undefined') return 0;

  const stored = localStorage.getItem(`${POINTS_KEY}_${userId}`);
  if (!stored) return 0;

  try {
    return parseInt(stored, 10);
  } catch {
    return 0;
  }
};

// ポイントを加算（デモ）
export const addUserPointsDemo = (userId: string, points: number): void => {
  if (typeof window === 'undefined') return;

  const current = parseInt(localStorage.getItem(`${POINTS_KEY}_${userId}`) || '0', 10);
  localStorage.setItem(`${POINTS_KEY}_${userId}`, String(current + points));
};
