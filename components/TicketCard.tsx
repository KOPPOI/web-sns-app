'use client';

import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Chip,
} from '@mui/material';
import { CalendarMonth, LocationOn, EventSeat } from '@mui/icons-material';
import { Ticket } from '@/lib/types';

interface TicketCardProps {
  ticket: Ticket;
  onPurchase: (ticket: Ticket) => void;
  disabled?: boolean;
}

export default function TicketCard({ ticket, onPurchase, disabled }: TicketCardProps) {
  const matchDate = ticket.matchDate.toDate();
  const formattedDate = matchDate.toLocaleDateString('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  });
  const formattedTime = matchDate.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        overflow: 'hidden',
      }}
    >
      <CardMedia
        component="img"
        sx={{
          width: { xs: '100%', sm: 240 },
          height: { xs: 160, sm: 180 },
          objectFit: 'cover',
        }}
        image={ticket.imageUrl}
        alt={ticket.matchName}
      />
      <CardContent
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 2.5,
        }}
      >
        <Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              mb: 1,
              color: '#000',
            }}
          >
            {ticket.matchName}
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CalendarMonth sx={{ fontSize: 16, color: '#999' }} />
              <Typography variant="body2" color="text.secondary">
                {formattedDate} {formattedTime}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationOn sx={{ fontSize: 16, color: '#999' }} />
              <Typography variant="body2" color="text.secondary">
                {ticket.venue}
              </Typography>
            </Box>
          </Box>

          <Chip
            icon={<EventSeat sx={{ fontSize: 14 }} />}
            label={`残り ${ticket.availableSeats} 席`}
            size="small"
            sx={{
              bgcolor: ticket.availableSeats < 100 ? '#fef2f2' : '#f5f5f5',
              color: ticket.availableSeats < 100 ? '#ef4444' : '#666',
              fontWeight: 500,
              fontSize: '0.7rem',
            }}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: 2,
            pt: 2,
            borderTop: '1px solid #e5e5e5',
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#000' }}>
              ¥{ticket.price.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              +{Math.floor(ticket.price * 0.1).toLocaleString()} pt 還元
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => onPurchase(ticket)}
            disabled={disabled}
            size="small"
            sx={{ px: 3 }}
          >
            購入する
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
