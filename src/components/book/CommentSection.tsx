"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { fetchApi } from "@/utils/api";
import { formatDate } from "@/utils/helpers";
import { DEFAULT_PHOTO } from "@/utils/constants";
import Button from "@/components/ui/Button";

interface Author {
  _id: string;
  username: string;
  photo: string;
}

interface Reply {
  _id: string;
  author: Author;
  content: string;
  createdAt: string;
  likeCount: number;
  isLiked?: boolean;
}

interface Comment {
  _id: string;
  author: Author;
  content: string;
  createdAt: string;
  likeCount: number;
  isLiked?: boolean;
  replies: Reply[];
}

interface CommentsResponse {
  comments: Comment[];
  total: number;
  page: number;
  pages: number;
}

interface CommentSectionProps {
  storyId: string;
}

export default function CommentSection({ storyId }: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const loadComments = useCallback(
    async (pageNum: number, append = false) => {
      try {
        setIsLoading(true);
        const data = await fetchApi<CommentsResponse>(
          `/stories/${storyId}/comments`,
          {
            params: { page: pageNum.toString(), limit: "10" },
          }
        );
        setComments((prev) =>
          append ? [...prev, ...data.comments] : data.comments
        );
        setTotal(data.total);
        setPage(data.page);
        setTotalPages(data.pages);
      } catch (err) {
        console.error("Failed to load comments:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [storyId]
  );

  useEffect(() => {
    loadComments(1);
  }, [loadComments]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    try {
      setIsSubmitting(true);
      const data = await fetchApi<{ comment: Comment }>(
        `/stories/${storyId}/comments`,
        {
          method: "POST",
          body: JSON.stringify({ content: newComment.trim() }),
        }
      );
      setComments((prev) => [data.comment, ...prev]);
      setTotal((prev) => prev + 1);
      setNewComment("");
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReply = async (commentId: string) => {
    if (!replyContent.trim() || !user) return;

    try {
      setIsSubmittingReply(true);
      const data = await fetchApi<{ reply: Reply }>(
        `/stories/${storyId}/comments/${commentId}/replies`,
        {
          method: "POST",
          body: JSON.stringify({ content: replyContent.trim() }),
        }
      );
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId
            ? { ...c, replies: [...c.replies, data.reply] }
            : c
        )
      );
      setReplyingTo(null);
      setReplyContent("");
    } catch (err) {
      console.error("Failed to post reply:", err);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleLike = async (commentId: string, isReply = false, parentId?: string) => {
    if (!user) return;

    try {
      await fetchApi(`/stories/${storyId}/comments/${commentId}/like`, {
        method: "POST",
      });

      if (isReply && parentId) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === parentId
              ? {
                  ...c,
                  replies: c.replies.map((r) =>
                    r._id === commentId
                      ? {
                          ...r,
                          isLiked: !r.isLiked,
                          likeCount: r.isLiked
                            ? r.likeCount - 1
                            : r.likeCount + 1,
                        }
                      : r
                  ),
                }
              : c
          )
        );
      } else {
        setComments((prev) =>
          prev.map((c) =>
            c._id === commentId
              ? {
                  ...c,
                  isLiked: !c.isLiked,
                  likeCount: c.isLiked ? c.likeCount - 1 : c.likeCount + 1,
                }
              : c
          )
        );
      }
    } catch (err) {
      console.error("Failed to like comment:", err);
    }
  };

  const loadMore = () => {
    if (page < totalPages) {
      loadComments(page + 1, true);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-foreground">
        Comments ({total})
      </h3>

      {/* Comment form */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="space-y-3">
          <div className="flex gap-3">
            <Image
              src={user.photo || DEFAULT_PHOTO}
              alt={user.username}
              width={36}
              height={36}
              className="h-9 w-9 flex-shrink-0 rounded-full"
              unoptimized
            />
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="flex-1 resize-none rounded-lg border border-border bg-muted px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmitting}
              disabled={!newComment.trim()}
            >
              Post Comment
            </Button>
          </div>
        </form>
      ) : (
        <p className="rounded-lg bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
          Sign in to leave a comment.
        </p>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div
            key={comment._id}
            className="rounded-lg border border-border bg-card p-4"
          >
            {/* Comment header */}
            <div className="flex items-center gap-3">
              <Image
                src={comment.author?.photo || DEFAULT_PHOTO}
                alt={comment.author?.username || "User"}
                width={32}
                height={32}
                className="h-8 w-8 rounded-full"
                unoptimized
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {comment.author?.username || "Anonymous"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(comment.createdAt)}
                </p>
              </div>
            </div>

            {/* Comment content */}
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              {comment.content}
            </p>

            {/* Comment actions */}
            <div className="mt-3 flex items-center gap-4">
              <button
                onClick={() => handleLike(comment._id)}
                className={`flex items-center gap-1 text-xs transition-colors ${
                  comment.isLiked
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <svg
                  className="h-4 w-4"
                  fill={comment.isLiked ? "currentColor" : "none"}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                {comment.likeCount > 0 && comment.likeCount}
              </button>
              {user && (
                <button
                  onClick={() =>
                    setReplyingTo(
                      replyingTo === comment._id ? null : comment._id
                    )
                  }
                  className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                    />
                  </svg>
                  Reply
                </button>
              )}
            </div>

            {/* Reply form */}
            {replyingTo === comment._id && (
              <div className="mt-3 flex gap-2">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write a reply..."
                  rows={2}
                  className="flex-1 resize-none rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
                <div className="flex flex-col gap-1">
                  <Button
                    size="sm"
                    onClick={() => handleSubmitReply(comment._id)}
                    isLoading={isSubmittingReply}
                    disabled={!replyContent.trim()}
                  >
                    Reply
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setReplyingTo(null);
                      setReplyContent("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Replies */}
            {comment.replies.length > 0 && (
              <div className="mt-3 space-y-3 border-l-2 border-border pl-4">
                {comment.replies.map((reply) => (
                  <div key={reply._id}>
                    <div className="flex items-center gap-2">
                      <Image
                        src={reply.author?.photo || DEFAULT_PHOTO}
                        alt={reply.author?.username || "User"}
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded-full"
                        unoptimized
                      />
                      <span className="text-sm font-medium text-foreground">
                        {reply.author?.username || "Anonymous"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(reply.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-foreground">
                      {reply.content}
                    </p>
                    <button
                      onClick={() =>
                        handleLike(reply._id, true, comment._id)
                      }
                      className={`mt-1 flex items-center gap-1 text-xs transition-colors ${
                        reply.isLiked
                          ? "text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        fill={reply.isLiked ? "currentColor" : "none"}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                      {reply.likeCount > 0 && reply.likeCount}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Loading state */}
      {isLoading && comments.length === 0 && (
        <div className="flex justify-center py-8">
          <svg
            className="h-6 w-6 animate-spin text-primary"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && comments.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No comments yet. Be the first to share your thoughts!
        </p>
      )}

      {/* Load more */}
      {page < totalPages && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={loadMore}
            isLoading={isLoading && comments.length > 0}
          >
            Load More Comments
          </Button>
        </div>
      )}
    </div>
  );
}
