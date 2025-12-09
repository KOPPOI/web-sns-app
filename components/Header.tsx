'use client';

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Chip,
} from '@mui/material';
import { ChatBubble, GitHub, Logout } from '@mui/icons-material';
import { useAuth } from '@/lib/hooks/useAuth';
import { useState } from 'react';

export default function Header() {
  const { user, signInWithGithub, signOut } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
          <ChatBubble sx={{ fontSize: 28, color: '#8b5cf6' }} />
          <Typography
            variant="h6"
            component="div"
            sx={{
              fontWeight: 700,
              color: '#0f172a',
            }}
          >
            web-sns
          </Typography>
        </Box>

        {user ? (
          <>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
                px: 1.5,
                py: 0.5,
                borderRadius: 3,
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: 'rgba(0,0,0,0.04)',
                },
              }}
              onClick={handleMenu}
            >
              <Avatar
                src={user.photoURL || undefined}
                sx={{ width: 40, height: 40, bgcolor: '#8b5cf6' }}
              >
                {user.displayName?.[0] || 'A'}
              </Avatar>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: 'text.primary',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                {user.displayName}
              </Typography>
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
                  mt: 1.5,
                  borderRadius: 2,
                  minWidth: 200,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                },
              }}
            >
              <MenuItem disabled sx={{ opacity: 1 }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {user.displayName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem onClick={handleSignOut} sx={{ mt: 1, color: 'error.main' }}>
                <Logout sx={{ mr: 1, fontSize: 20 }} />
                ログアウト
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Button
            variant="contained"
            startIcon={<GitHub />}
            onClick={signInWithGithub}
            sx={{
              borderRadius: 3,
              px: 3,
              py: 1,
              fontWeight: 600,
              background: '#24292e',
              '&:hover': {
                background: '#1a1e22',
              },
            }}
          >
            GitHubでログイン
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
