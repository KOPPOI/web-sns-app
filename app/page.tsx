'use client';

import { useEffect, useState } from 'react';
import { Container, Box, Typography, CircularProgress, Alert } from '@mui/material';
import Header from '@/components/Header';
import CreatePostForm from '@/components/CreatePostForm';
import PostCard from '@/components/PostCard';
import { useAuth } from '@/lib/hooks/useAuth';
import { getPosts } from '@/lib/firebase/firestore';
import { Post } from '@/lib/types';

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedPosts = await getPosts();
      setPosts(fetchedPosts);
    } catch (err) {
      console.error('Error loading posts:', err);
      setError('投稿の読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      loadPosts();
    }
  }, [authLoading]);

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
        <CircularProgress size={48} sx={{ color: '#8b5cf6' }} />
        <Typography variant="body2" color="text.secondary">
          読み込み中...
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Header />
      <Container
        maxWidth="md"
        sx={{
          py: 4,
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        {!user && (
          <Alert
            severity="info"
            sx={{
              mb: 4,
              borderRadius: 2,
              border: '1px solid #bfdbfe',
              bgcolor: '#eff6ff',
            }}
          >
            投稿やコメントをするには、GitHubアカウントでログインしてください。
          </Alert>
        )}

        {user && <CreatePostForm onPostCreated={loadPosts} />}

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}>
            <CircularProgress size={40} sx={{ color: '#8b5cf6' }} />
            <Typography variant="body2" color="text.secondary">
              投稿を読み込んでいます...
            </Typography>
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        ) : posts.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 12,
              px: 4,
              bgcolor: 'background.paper',
              borderRadius: 3,
              border: '2px dashed #e2e8f0',
            }}
          >
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              まだ投稿がありません
            </Typography>
            {user && (
              <Typography variant="body2" color="text.secondary">
                最初の投稿をしてみましょう！
              </Typography>
            )}
          </Box>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} onUpdate={loadPosts} />)
        )}
      </Container>
    </>
  );
}
