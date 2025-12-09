'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Avatar,
  IconButton,
  Typography,
  Box,
  Collapse,
  Button,
  TextField,
} from '@mui/material';
import {
  Favorite,
  FavoriteBorder,
  ChatBubbleOutline,
  Delete,
} from '@mui/icons-material';
import { Post, Comment } from '@/lib/types';
import { useAuth } from '@/lib/hooks/useAuth';
import { likePost, unlikePost, deletePost, createComment, getComments, deleteComment } from '@/lib/firebase/firestore';
import { Timestamp } from 'firebase/firestore';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  const isLiked = user ? post.likes.includes(user.uid) : false;
  const isOwner = user?.uid === post.userId;

  const handleLike = async () => {
    if (!user) return;

    try {
      if (isLiked) {
        await unlikePost(post.id, user.uid);
      } else {
        await likePost(post.id, user.uid);
      }
      // リアルタイムリスナーが自動的に更新
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleDelete = async () => {
    if (!isOwner || !confirm('この投稿を削除しますか？')) return;

    try {
      await deletePost(post.id);
      // リアルタイムリスナーが自動的に更新
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const handleToggleComments = async () => {
    if (!showComments && comments.length === 0) {
      setLoadingComments(true);
      try {
        const fetchedComments = await getComments(post.id);
        setComments(fetchedComments);
      } catch (error) {
        console.error('Error fetching comments:', error);
      } finally {
        setLoadingComments(false);
      }
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async () => {
    if (!user || !commentText.trim()) return;

    try {
      await createComment({
        postId: post.id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhotoURL: user.photoURL,
        content: commentText,
        createdAt: Timestamp.now(),
      });

      setCommentText('');
      const fetchedComments = await getComments(post.id);
      setComments(fetchedComments);
      // 投稿のコメント数はリアルタイムリスナーが自動的に更新
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('このコメントを削除しますか？')) return;

    try {
      await deleteComment(commentId, post.id);
      const fetchedComments = await getComments(post.id);
      setComments(fetchedComments);
      // 投稿のコメント数はリアルタイムリスナーが自動的に更新
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const formatDate = (timestamp: Timestamp) => {
    const date = timestamp.toDate();
    return date.toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardHeader
        avatar={
          <Avatar
            src={post.userPhotoURL || undefined}
            sx={{
              width: 48,
              height: 48,
              bgcolor: '#8b5cf6',
            }}
          >
            {post.userName[0]}
          </Avatar>
        }
        action={
          isOwner && (
            <IconButton
              onClick={handleDelete}
              sx={{
                color: 'error.main',
                '&:hover': {
                  background: 'rgba(239, 68, 68, 0.1)',
                },
              }}
            >
              <Delete />
            </IconButton>
          )
        }
        title={
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {post.userName}
          </Typography>
        }
        subheader={
          <Typography variant="caption" color="text.secondary">
            {formatDate(post.createdAt)}
          </Typography>
        }
      />
      <CardContent sx={{ pt: 0 }}>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', color: 'text.primary', lineHeight: 1.7 }}>
          {post.content}
        </Typography>
      </CardContent>
      <CardActions disableSpacing sx={{ px: 2, pb: 2 }}>
        <IconButton onClick={handleLike} disabled={!user} color="error">
          {isLiked ? <Favorite /> : <FavoriteBorder />}
        </IconButton>
        <Typography variant="body2" color="text.secondary">
          {post.likes.length}
        </Typography>
        <IconButton onClick={handleToggleComments} sx={{ ml: 1 }}>
          <ChatBubbleOutline />
        </IconButton>
        <Typography variant="body2" color="text.secondary">
          {post.commentCount}
        </Typography>
      </CardActions>
      <Collapse in={showComments} timeout="auto" unmountOnExit>
        <CardContent>
          {user && (
            <Box sx={{ mb: 2, display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="コメントを追加..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
              />
              <Button variant="contained" onClick={handleAddComment} disabled={!commentText.trim()}>
                投稿
              </Button>
            </Box>
          )}
          {loadingComments ? (
            <Typography>読み込み中...</Typography>
          ) : (
            comments.map((comment) => (
              <Box
                key={comment.id}
                sx={{
                  mb: 1,
                  p: 1.5,
                  bgcolor: 'background.default',
                  borderRadius: 1,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}
              >
                <Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
                  <Avatar
                    src={comment.userPhotoURL || undefined}
                    sx={{ width: 32, height: 32 }}
                  >
                    {comment.userName[0]}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2">{comment.userName}</Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {comment.content}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(comment.createdAt)}
                    </Typography>
                  </Box>
                </Box>
                {user?.uid === comment.userId && (
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteComment(comment.id)}
                    color="error"
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                )}
              </Box>
            ))
          )}
        </CardContent>
      </Collapse>
    </Card>
  );
}
