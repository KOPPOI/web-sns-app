'use client';

import { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Chip,
} from '@mui/material';
import { Google, Logout, SportsSoccer, History, ConfirmationNumber } from '@mui/icons-material';
import { useAuth } from '@/lib/hooks/useAuth';
import { getUserPoints } from '@/lib/firebase/firestore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const { user, signInWithGoogle, signOut } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [points, setPoints] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const fetchPoints = async () => {
      if (user) {
        const userPoints = await getUserPoints(user.uid);
        setPoints(userPoints);
      } else {
        setPoints(0);
      }
    };
    fetchPoints();
  }, [user]);

  // ポイント更新を監視
  useEffect(() => {
    const handlePointsUpdate = () => {
      if (user) {
        getUserPoints(user.uid).then(setPoints);
      }
    };
    window.addEventListener('points-updated', handlePointsUpdate);
    return () => window.removeEventListener('points-updated', handlePointsUpdate);
  }, [user]);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Google sign in error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    handleClose();
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ py: 1 }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <SportsSoccer sx={{ fontSize: 28, color: '#000' }} />
          <Typography
            variant="h6"
            component="div"
            sx={{
              fontWeight: 700,
              color: '#000',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            TICKET
          </Typography>
        </Link>

        <Box sx={{ flexGrow: 1 }} />

        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 2 }}>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <Button
                size="small"
                sx={{
                  color: pathname === '/' ? '#000' : '#999',
                  fontWeight: pathname === '/' ? 700 : 500,
                  minWidth: 'auto',
                }}
              >
                チケット
              </Button>
            </Link>
            <Link href="/mypage" style={{ textDecoration: 'none' }}>
              <Button
                size="small"
                sx={{
                  color: pathname === '/mypage' ? '#000' : '#999',
                  fontWeight: pathname === '/mypage' ? 700 : 500,
                  minWidth: 'auto',
                }}
              >
                マイページ
              </Button>
            </Link>
          </Box>
        )}

        {user ? (
          <>
            <Chip
              label={`${points.toLocaleString()} pt`}
              size="small"
              sx={{
                bgcolor: '#000',
                color: '#fff',
                fontWeight: 600,
                mr: 2,
                fontSize: '0.75rem',
              }}
            />
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                p: 0.5,
                borderRadius: 2,
                '&:hover': {
                  bgcolor: 'rgba(0,0,0,0.04)',
                },
              }}
              onClick={handleMenu}
            >
              <Avatar
                src={user.photoURL || undefined}
                sx={{ width: 32, height: 32, bgcolor: '#000' }}
              >
                {user.displayName?.[0] || 'A'}
              </Avatar>
            </Box>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              PaperProps={{
                sx: {
                  mt: 1,
                  borderRadius: 2,
                  minWidth: 180,
                  border: '1px solid #e5e5e5',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                },
              }}
            >
              <MenuItem disabled sx={{ opacity: 1 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {user.displayName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem onClick={handleSignOut} sx={{ mt: 1, color: '#ef4444' }}>
                <Logout sx={{ mr: 1, fontSize: 18 }} />
                ログアウト
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Button
            variant="contained"
              startIcon={<Google />}
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              size="small"
          >
              ログイン
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
