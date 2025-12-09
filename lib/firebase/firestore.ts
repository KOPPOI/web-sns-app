import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
  limit,
  Timestamp,
  where,
  increment,
  arrayUnion,
  arrayRemove,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import { Post, Comment, CreatePostData, CreateCommentData } from '@/lib/types';

// コレクション名
const POSTS_COLLECTION = 'posts';
const COMMENTS_COLLECTION = 'comments';

// 投稿関連の関数

// 新規投稿を作成
export const createPost = async (data: CreatePostData): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, POSTS_COLLECTION), {
      ...data,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
};

// 全ての投稿を取得（新しい順）
export const getPosts = async (limitCount: number = 50): Promise<Post[]> => {
  try {
    const q = query(
      collection(db, POSTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Post[];
  } catch (error) {
    console.error('Error getting posts:', error);
    throw error;
  }
};

// 投稿をリアルタイムで監視（新しい順）
export const subscribeToPostsRealtime = (
  callback: (posts: Post[]) => void,
  limitCount: number = 50
): Unsubscribe => {
  const q = query(
    collection(db, POSTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const posts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Post[];
      callback(posts);
    },
    (error) => {
      console.error('Error in posts realtime listener:', error);
    }
  );

  return unsubscribe;
};

// 特定の投稿を取得
export const getPost = async (postId: string): Promise<Post | null> => {
  try {
    const docRef = doc(db, POSTS_COLLECTION, postId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as Post;
    }
    return null;
  } catch (error) {
    console.error('Error getting post:', error);
    throw error;
  }
};

// 投稿を削除
export const deletePost = async (postId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, POSTS_COLLECTION, postId));
  } catch (error) {
    console.error('Error deleting post:', error);
    throw error;
  }
};

// いいねを追加
export const likePost = async (postId: string, userId: string): Promise<void> => {
  try {
    const postRef = doc(db, POSTS_COLLECTION, postId);
    await updateDoc(postRef, {
      likes: arrayUnion(userId),
    });
  } catch (error) {
    console.error('Error liking post:', error);
    throw error;
  }
};

// いいねを削除
export const unlikePost = async (postId: string, userId: string): Promise<void> => {
  try {
    const postRef = doc(db, POSTS_COLLECTION, postId);
    await updateDoc(postRef, {
      likes: arrayRemove(userId),
    });
  } catch (error) {
    console.error('Error unliking post:', error);
    throw error;
  }
};

// コメント関連の関数

// 新規コメントを作成
export const createComment = async (data: CreateCommentData): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COMMENTS_COLLECTION), {
      ...data,
      createdAt: Timestamp.now(),
    });

    // 投稿のコメント数をインクリメント
    const postRef = doc(db, POSTS_COLLECTION, data.postId);
    await updateDoc(postRef, {
      commentCount: increment(1),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating comment:', error);
    throw error;
  }
};

// 特定の投稿のコメントを取得
export const getComments = async (postId: string): Promise<Comment[]> => {
  try {
    const q = query(
      collection(db, COMMENTS_COLLECTION),
      where('postId', '==', postId),
      orderBy('createdAt', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Comment[];
  } catch (error) {
    console.error('Error getting comments:', error);
    throw error;
  }
};

// コメントを削除
export const deleteComment = async (commentId: string, postId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COMMENTS_COLLECTION, commentId));

    // 投稿のコメント数をデクリメント
    const postRef = doc(db, POSTS_COLLECTION, postId);
    await updateDoc(postRef, {
      commentCount: increment(-1),
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
};
