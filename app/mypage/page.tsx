'use client';

import { useEffect, useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Divider,
  Chip,
} from '@mui/material';
import {
  CalendarMonth,
  LocationOn,
  CheckCircle,
} from '@mui/icons-material';
import Header from '@/components/Header';
import { useAuth } from '@/lib/hooks/useAuth';
import { getPurchaseHistory, getUserPoints } from '@/lib/firebase/firestore';
import { Purchase } from '@/lib/types';
import { useRouter } from 'next/navigation';

export default function MyPage() {
  const { user, loading: authLoading } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [purchaseData, pointsData] = await Promise.all([
          getPurchaseHistory(user.uid),
          getUserPoints(user.uid),
        ]);
        setPurchases(purchaseData);
        setPoints(pointsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <>
        <Header />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 'calc(100vh - 64px)',
            gap: 2,
          }}
        >
          <CircularProgress size={32} sx={{ color: '#000' }} />
        </Box>
      </>
    );
  }

  if (!user) {
    return null;
  }

  const totalSpent = purchases.reduce((sum, p) => sum + p.price, 0);

  return (
    <>
      <Header />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        {/* ポイント残高 */}
        <Card sx={{ mb: 3, bgcolor: '#000', color: '#fff' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="body2" sx={{ opacity: 0.7, mb: 0.5 }}>
              ポイント残高
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 800 }}>
              {points.toLocaleString()}
              <Typography component="span" variant="body1" sx={{ ml: 0.5 }}>
                pt
              </Typography>
            </Typography>
          </CardContent>
        </Card>

        {/* 購入履歴 */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
          購入履歴
        </Typography>

        {purchases.length === 0 ? (
          <Alert
            severity="info"
            sx={{
              borderRadius: 2,
              bgcolor: '#fafafa',
              border: '1px solid #e5e5e5',
              '& .MuiAlert-icon': { color: '#666' },
            }}
          >
            まだ購入履歴がありません
          </Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {purchases.map((purchase) => {
              const purchaseDate = purchase.purchasedAt.toDate();
              const matchDate = purchase.matchDate.toDate();
              return (
                <Card key={purchase.id}>
                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {purchase.matchName}
                      </Typography>
                      <Chip
                        icon={<CheckCircle sx={{ fontSize: 12 }} />}
                        label="購入済"
                        size="small"
                        sx={{
                          bgcolor: '#f5f5f5',
                          fontSize: '0.65rem',
                          height: 20,
                        }}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarMonth sx={{ fontSize: 14, color: '#999' }} />
                        <Typography variant="caption" color="text.secondary">
                          {matchDate.toLocaleDateString('ja-JP', {
                            month: 'numeric',
                            day: 'numeric',
                          })}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <LocationOn sx={{ fontSize: 14, color: '#999' }} />
                        <Typography variant="caption" color="text.secondary">
                          {purchase.venue}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, borderTop: '1px solid #f0f0f0' }}>
                      <Typography variant="caption" color="text.secondary">
                        {purchaseDate.toLocaleDateString('ja-JP')} 購入
                      </Typography>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          ¥{purchase.price.toLocaleString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          +{purchase.pointsEarned.toLocaleString()} pt
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}

            {/* 合計 */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 2, px: 1 }}>
              <Typography variant="body2" color="text.secondary">
                合計
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 700 }}>
                ¥{totalSpent.toLocaleString()}
              </Typography>
            </Box>
          </Box>
        )}
      </Container>
    </>
  );
}
