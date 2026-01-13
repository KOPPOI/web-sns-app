'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  Divider,
} from '@mui/material';
import { CheckCircle, CalendarMonth, LocationOn } from '@mui/icons-material';
import { Ticket } from '@/lib/types';
import { createPurchaseDemo } from '@/lib/firebase/firestore';
import { useAuth } from '@/lib/hooks/useAuth';

interface PurchaseDialogProps {
  open: boolean;
  ticket: Ticket | null;
  onClose: () => void;
  onPurchaseComplete: () => void;
}

export default function PurchaseDialog({
  open,
  ticket,
  onClose,
  onPurchaseComplete,
}: PurchaseDialogProps) {
  const { user } = useAuth();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  if (!ticket) return null;

  const matchDate = ticket.matchDate.toDate();
  const formattedDate = matchDate.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });
  const formattedTime = matchDate.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const pointsEarned = Math.floor(ticket.price * 0.1);

  const handlePurchase = async () => {
    if (!user) return;

    setIsPurchasing(true);

    // デモ購入処理（ローカルストレージに保存）
    await createPurchaseDemo({
      userId: user.uid,
      ticketId: ticket.id,
      matchName: ticket.matchName,
      matchDate: ticket.matchDate,
      venue: ticket.venue,
      price: ticket.price,
      pointsEarned,
    });

    setIsPurchasing(false);
    setIsComplete(true);
  };

  const handleClose = () => {
    if (isComplete) {
      onPurchaseComplete();
      // ポイント更新イベント発火
      window.dispatchEvent(new Event('points-updated'));
    }
    setIsComplete(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: '1px solid #e5e5e5',
        },
      }}
    >
      {isComplete ? (
        <>
          <DialogContent sx={{ textAlign: 'center', py: 5 }}>
            <CheckCircle
              sx={{
                fontSize: 64,
                color: '#000',
                mb: 2,
              }}
            />
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              購入完了
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              チケットの購入が完了しました
            </Typography>
            <Box
              sx={{
                display: 'inline-block',
                px: 2,
                py: 1,
                bgcolor: '#f5f5f5',
                borderRadius: 2,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                +{pointsEarned.toLocaleString()} pt 獲得
              </Typography>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, pt: 0 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleClose}
            >
              閉じる
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle sx={{ fontWeight: 700, pb: 1, fontSize: '1rem' }}>
            購入確認
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{
                p: 2,
                bgcolor: '#fafafa',
                borderRadius: 2,
                mb: 2,
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                }}
              >
                {ticket.matchName}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <CalendarMonth sx={{ fontSize: 14, color: '#999' }} />
                <Typography variant="caption" color="text.secondary">
                  {formattedDate} {formattedTime}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <LocationOn sx={{ fontSize: 14, color: '#999' }} />
                <Typography variant="caption" color="text.secondary">
                  {ticket.venue}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                チケット代金
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                ¥{ticket.price.toLocaleString()}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                p: 1.5,
                bgcolor: '#f5f5f5',
                borderRadius: 1,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 500 }}>
                ポイント還元（10%）
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                +{pointsEarned.toLocaleString()} pt
              </Typography>
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2.5, pt: 1, gap: 1 }}>
            <Button
              variant="outlined"
              onClick={handleClose}
              disabled={isPurchasing}
              sx={{ flex: 1 }}
              size="small"
            >
              キャンセル
            </Button>
            <Button
              variant="contained"
              onClick={handlePurchase}
              disabled={isPurchasing}
              sx={{ flex: 1 }}
              size="small"
            >
              {isPurchasing ? (
                <CircularProgress size={20} sx={{ color: 'white' }} />
              ) : (
                '購入する'
              )}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
