'use client';

import { useState } from 'react';
import { Container, Box, Typography, Alert } from '@mui/material';
import Header from '@/components/Header';
import TicketCard from '@/components/TicketCard';
import PurchaseDialog from '@/components/PurchaseDialog';
import { useAuth } from '@/lib/hooks/useAuth';
import { getTickets } from '@/lib/firebase/firestore';
import { Ticket } from '@/lib/types';
import { SportsSoccer } from '@mui/icons-material';

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const tickets = getTickets();

  const handlePurchase = (ticket: Ticket) => {
    if (!user) return;
    setSelectedTicket(ticket);
    setDialogOpen(true);
  };

  const handlePurchaseComplete = () => {
    setRefreshKey((prev) => prev + 1);
  };

  if (authLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          gap: 2,
        }}
      >
        <SportsSoccer sx={{ fontSize: 48, color: '#000' }} />
        <Typography variant="body2" color="text.secondary">
          読み込み中...
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Header key={refreshKey} />

      <Box sx={{ py: 4, textAlign: 'center', borderBottom: '1px solid #e5e5e5' }}>
        <Container maxWidth="md">
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              mb: 1,
              color: '#000',
            }}
          >
            サッカー観戦チケット
          </Typography>
          <Typography variant="body2" color="text.secondary">
            購入金額の10%をポイント還元
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 4, minHeight: 'calc(100vh - 250px)' }}>
        {!user && (
          <Alert
            severity="info"
            sx={{
              mb: 3,
              borderRadius: 2,
              bgcolor: '#fafafa',
              border: '1px solid #e5e5e5',
              '& .MuiAlert-icon': { color: '#666' },
            }}
          >
            チケットを購入するには、Googleアカウントでログインしてください。
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onPurchase={handlePurchase}
              disabled={!user}
            />
          ))}
        </Box>
      </Container>

      <PurchaseDialog
        open={dialogOpen}
        ticket={selectedTicket}
        onClose={() => setDialogOpen(false)}
        onPurchaseComplete={handlePurchaseComplete}
      />
    </>
  );
}
