"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import { formatDate, formatNumber } from "@/utils/helpers";
import { FREE_CHAPTERS } from "@/utils/constants";

interface StoryDetail {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  image: string;
  tags: string[];
  author: { _id: string; username: string; photo: string };
  averageRating: number;
  ratingCount: number;
  likeCount: number;
  commentCount: number;
  contentCount: number;
  contentTitles: string[];
  free: boolean;
  prizePerChapter: number;
  completed: boolean;
  views: number;
  createdAt: string;
  likeStatus: boolean;
  isInReadingList: boolean;
  userRating: number;
}

interface Comment {
  _id: string;
  content: string;
  author: { _id: string; username: string; photo: string };
  likeCount: number;
  isLikedByCurrentUser: boolean;
  replies: Comment[];
  createdAt: string;
}

function timeAgo(dateStr: string) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
}

export default function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [likeLoading, setLikeLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"about" | "chapters" | "comments">("about");

  // Comments state
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentPage, setCommentPage] = useState(1);
  const [commentPages, setCommentPages] = useState(1);
  const [postingComment, setPostingComment] = useState(false);
  const [showAllChapters, setShowAllChapters] = useState(false);

  useEffect(() => {
    const fetchStory = async () => {
      try {
        const res = await fetch(`/api/stories/${slug}`, { credentials: "include" });
        const data = await res.json();
        if (data.success) setStory(data.data);
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStory();
  }, [slug]);

  // Fetch comments when tab switches or page changes
  useEffect(() => {
    if (activeTab !== "comments" || !story) return;
    fetchComments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, commentPage, story?._id]);

  const fetchComments = async () => {
    if (!story) return;
    setCommentsLoading(true);
    try {
      const res = await fetch(
        `/api/stories/${story._id}/comments?page=${commentPage}&limit=10`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (data.success) {
        setComments(data.data);
        setCommentPages(data.pages);
      }
    } catch {}
    setCommentsLoading(false);
  };

  const handleLike = async () => {
    if (!user || !story) return;
    setLikeLoading(true);
    try {
      const res = await fetch(`/api/stories/${story._id}/like`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setStory((prev) =>
          prev ? { ...prev, likeStatus: data.likeStatus, likeCount: data.likeCount } : null
        );
      }
    } catch {}
    setLikeLoading(false);
  };

  const handleToggleReadList = async () => {
    if (!user || !story) return;
    setListLoading(true);
    try {
      const res = await fetch(`/api/user/readlist/${story._id}`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setStory((prev) =>
          prev ? { ...prev, isInReadingList: data.isInReadingList } : null
        );
      }
    } catch {}
    setListLoading(false);
  };

  const handleRate = async (rating: number) => {
    if (!user || !story) return;
    try {
      const res = await fetch(`/api/stories/${story._id}/rate`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating }),
      });
      const data = await res.json();
      if (data.success) {
        setStory((prev) =>
          prev
            ? { ...prev, averageRating: data.averageRating, ratingCount: data.ratingCount, userRating: data.userRating }
            : null
        );
      }
    } catch {}
  };

  const handlePostComment = async () => {
    if (!user || !story || !commentText.trim()) return;
    setPostingComment(true);
    try {
      const res = await fetch(`/api/stories/${story._id}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setComments((prev) => [data.data, ...prev]);
        setCommentText("");
        setStory((prev) => prev ? { ...prev, commentCount: prev.commentCount + 1 } : null);
      }
    } catch {}
    setPostingComment(false);
  };

  const handleLikeComment = async (commentId: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/comments/${commentId}/like`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === commentId
              ? { ...c, likeCount: data.likeCount, isLikedByCurrentUser: data.likeStatus }
              : c
          )
        );
      }
    } catch {}
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="animate-pulse">
          <div className="relative h-64 rounded-2xl bg-muted md:h-80" />
          <div className="mt-6 space-y-3">
            <div className="h-8 w-2/3 rounded bg-muted" />
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="py-20 text-center text-muted-foreground">Story not found</div>
    );
  }

  const displayedChapters = showAllChapters
    ? Array.from({ length: story.contentCount })
    : Array.from({ length: Math.min(story.contentCount, 10) });

  return (
    <div className="pb-12">
      {/* Hero banner with cover */}
      <div className="relative overflow-hidden bg-gradient-to-b from-card to-background">
        {/* Blurred background image */}
        <div className="absolute inset-0 opacity-20">
          <Image
            src={story.image}
            alt=""
            fill
            className="object-cover blur-2xl"
            unoptimized
          />
        </div>

        <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 pb-8 pt-10 md:flex-row md:items-end md:pb-10">
          {/* Book cover */}
          <div className="relative aspect-[3/4] w-44 shrink-0 overflow-hidden rounded-xl shadow-2xl ring-4 ring-background/50 md:w-52">
            <Image
              src={story.image}
              alt={story.title}
              fill
              className="object-cover"
              unoptimized
              priority
            />
            {story.free && (
              <span className="absolute left-2 top-2 rounded bg-green-500 px-2 py-0.5 text-xs font-bold text-white">
                FREE
              </span>
            )}
          </div>

          {/* Book info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold md:text-4xl">{story.title}</h1>
            <div className="mt-2 flex items-center justify-center gap-2 md:justify-start">
              <Image
                src={story.author.photo}
                alt={story.author.username}
                width={24}
                height={24}
                className="rounded-full"
                unoptimized
              />
              <span className="text-sm text-muted-foreground">
                by <span className="font-medium text-foreground">{story.author.username}</span>
              </span>
            </div>

            {/* Stats row */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground md:justify-start">
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                <span className="font-medium text-foreground">{story.averageRating.toFixed(1)}</span>
                <span>({story.ratingCount})</span>
              </span>
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7Z"/></svg>
                {formatNumber(story.views)}
              </span>
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/></svg>
                {formatNumber(story.likeCount)}
              </span>
              <span>{story.contentCount} chapters</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${story.completed ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>
                {story.completed ? "Completed" : "Ongoing"}
              </span>
            </div>

            {/* Tags */}
            <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">
              {story.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?tags=${tag}`}
                  className="rounded-full bg-muted/80 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  {tag}
                </Link>
              ))}
            </div>

            {/* Action buttons */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <Link href={`/read/${story.slug}/0`}>
                <Button size="lg">
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                  Start Reading
                </Button>
              </Link>
              {user && (
                <>
                  <Button
                    variant={story.likeStatus ? "primary" : "outline"}
                    onClick={handleLike}
                    disabled={likeLoading}
                  >
                    <svg className="mr-1.5 h-4 w-4" fill={story.likeStatus ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    {story.likeStatus ? "Liked" : "Like"}
                  </Button>
                  <Button
                    variant={story.isInReadingList ? "secondary" : "outline"}
                    onClick={handleToggleReadList}
                    disabled={listLoading}
                  >
                    <svg className="mr-1.5 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                    {story.isInReadingList ? "Saved" : "Save"}
                  </Button>
                </>
              )}
            </div>

            {/* User rating */}
            {user && (
              <div className="mt-4 flex items-center justify-center gap-2 md:justify-start">
                <span className="text-xs text-muted-foreground">Rate:</span>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => handleRate(star)} className="p-0.5">
                      <svg
                        className={`h-5 w-5 transition-colors ${star <= story.userRating ? "text-amber-400" : "text-muted-foreground/30 hover:text-amber-300"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="sticky top-14 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl gap-0 px-4">
          {(["about", "chapters", "comments"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative px-5 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "about" && "About"}
              {tab === "chapters" && `Chapters (${story.contentCount})`}
              {tab === "comments" && `Comments (${story.commentCount})`}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="mx-auto max-w-5xl px-4 py-6">
        {/* About tab */}
        {activeTab === "about" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-3 text-lg font-bold">Synopsis</h2>
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                {story.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">{story.contentCount}</p>
                <p className="text-xs text-muted-foreground">Chapters</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-500">{story.averageRating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Rating</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-400">{formatNumber(story.likeCount)}</p>
                <p className="text-xs text-muted-foreground">Likes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{formatNumber(story.views)}</p>
                <p className="text-xs text-muted-foreground">Views</p>
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              Published {formatDate(story.createdAt)}
            </div>
          </div>
        )}

        {/* Chapters tab */}
        {activeTab === "chapters" && (
          <div className="space-y-2">
            {displayedChapters.map((_, i) => {
              const isFreeChapter = story.free || i < FREE_CHAPTERS;
              return (
                <Link
                  key={i}
                  href={`/read/${story.slug}/${i}`}
                  className="flex items-center justify-between rounded-xl border border-border p-4 transition-all hover:border-primary/30 hover:bg-primary/5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium">
                      {story.contentTitles?.[i] || `Chapter ${i + 1}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isFreeChapter ? (
                      <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-600">
                        Free
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        {story.prizePerChapter}V
                      </span>
                    )}
                    <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
                  </div>
                </Link>
              );
            })}
            {story.contentCount > 10 && !showAllChapters && (
              <button
                onClick={() => setShowAllChapters(true)}
                className="w-full rounded-xl border border-dashed border-border py-3 text-sm font-medium text-primary hover:bg-primary/5"
              >
                Show all {story.contentCount} chapters
              </button>
            )}
          </div>
        )}

        {/* Comments tab */}
        {activeTab === "comments" && (
          <div className="space-y-6">
            {/* Comment input */}
            {user ? (
              <div className="flex gap-3">
                <Image
                  src={user.photo}
                  alt={user.username}
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0 rounded-full"
                  unoptimized
                />
                <div className="flex-1">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your thoughts..."
                    rows={3}
                    className="w-full resize-none rounded-xl border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <div className="mt-2 flex justify-end">
                    <Button
                      size="sm"
                      onClick={handlePostComment}
                      disabled={!commentText.trim() || postingComment}
                      isLoading={postingComment}
                    >
                      Post Comment
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
                <Link href={`/login?redirect=/book/${story.slug}`} className="text-primary hover:underline">
                  Sign in
                </Link>{" "}
                to leave a comment
              </div>
            )}

            {/* Comments list */}
            {commentsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-24 rounded bg-muted" />
                      <div className="h-4 w-full rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : comments.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-lg">No comments yet</p>
                <p className="mt-1 text-sm">Be the first to share your thoughts!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment._id} className="flex gap-3">
                    <Image
                      src={comment.author.photo}
                      alt={comment.author.username}
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-full"
                      unoptimized
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{comment.author.username}</span>
                        <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{comment.content}</p>
                      <button
                        onClick={() => handleLikeComment(comment._id)}
                        className={`mt-1.5 flex items-center gap-1 text-xs transition-colors ${
                          comment.isLikedByCurrentUser
                            ? "text-red-400"
                            : "text-muted-foreground hover:text-red-400"
                        }`}
                      >
                        <svg className="h-3.5 w-3.5" fill={comment.isLikedByCurrentUser ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                        {comment.likeCount > 0 && comment.likeCount}
                      </button>
                    </div>
                  </div>
                ))}

                {/* Pagination */}
                {commentPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <button
                      onClick={() => setCommentPage((p) => Math.max(1, p - 1))}
                      disabled={commentPage === 1}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {commentPage} / {commentPages}
                    </span>
                    <button
                      onClick={() => setCommentPage((p) => Math.min(commentPages, p + 1))}
                      disabled={commentPage === commentPages}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
