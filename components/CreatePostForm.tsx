'use client';

import { useState } from 'react';
import { Card, CardContent, TextField, Button, Box, Avatar, Typography } from '@mui/material';
import { Send } from '@mui/icons-material';
import { useAuth } from '@/lib/hooks/useAuth';
import { createPost } from '@/lib/firebase/firestore';
import { Timestamp } from 'firebase/firestore';

interface CreatePostFormProps {
  onPostCreated: () => void;
}

export default function CreatePostForm({ onPostCreated }: CreatePostFormProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !content.trim()) return;

    setIsSubmitting(true);
    try {
      await createPost({
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhotoURL: user.photoURL,
        content: content.trim(),
        createdAt: Timestamp.now(),
        likes: [],
        commentCount: 0,
      });

      setContent('');
      onPostCreated();
    } catch (error) {
      console.error('Error creating post:', error);
      alert('投稿の作成に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <Avatar
            src={user.photoURL || undefined}
            sx={{ width: 48, height: 48, bgcolor: '#8b5cf6' }}
          >
            {user.displayName?.[0] || 'A'}
          </Avatar>
          <Box component="form" onSubmit={handleSubmit} sx={{ flex: 1 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="今何を考えていますか？"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isSubmitting}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  fontSize: '1rem',
                },
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={<Send />}
                disabled={!content.trim() || isSubmitting}
                sx={{
                  bgcolor: '#8b5cf6',
                  '&:hover': {
                    bgcolor: '#7c3aed',
                  },
                }}
              >
                {isSubmitting ? '投稿中...' : '投稿'}
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
