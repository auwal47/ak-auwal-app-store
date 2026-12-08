import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteAppComment,
  fetchAppComments,
  submitAppComment,
} from '../services/storeService';
import { type AppComment, type AppListing, COMMENT_LIMITS, isSafeAssetUrl } from '../types';
import { AppIcon } from './AppIcon';

interface AppDetailsModalProps {
  app: AppListing | null;
  isOwner?: boolean;
  onClose: () => void;
}

export function AppDetailsModal({ app, isOwner = false, onClose }: AppDetailsModalProps) {
  const [selectedShot, setSelectedShot] = useState<string | null>(null);
  const [failedShots, setFailedShots] = useState<Record<string, boolean>>({});

  const [comments, setComments] = useState<AppComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);

  const formOpenedAtRef = useRef<number>(Date.now());
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [honeypot, setHoneypot] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentFeedback, setCommentFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  const loadComments = useCallback(async (appId: string) => {
    setLoadingComments(true);
    setCommentsError(null);
    try {
      const items = await fetchAppComments(appId);
      setComments(items);
    } catch {
      setCommentsError('Could not load comments right now.');
    } finally {
      setLoadingComments(false);
    }
  }, []);

  useEffect(() => {
    if (!app) return;
    formOpenedAtRef.current = Date.now();
    setCommentFeedback(null);
    setAuthorName('');
    setCommentText('');
    setRating(5);
    setHoneypot('');
    void loadComments(app.id);
  }, [app, loadComments]);

  if (!app) return null;

  const safeApkUrl = isSafeAssetUrl(app.apkUrl) ? app.apkUrl : '#';
  const isLocalUpload = safeApkUrl.startsWith('/uploads/');

  const averageRating =
    comments.length > 0
      ? (comments.reduce((acc, c) => acc + c.rating, 0) / comments.length).toFixed(1)
      : null;

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    setCommentFeedback(null);
    setSubmittingComment(true);
    try {
      const elapsedMs = Date.now() - formOpenedAtRef.current;
      const newComment = await submitAppComment(
        app.id,
        { authorName, commentText, rating },
        elapsedMs,
        honeypot,
      );
      setComments((prev) => [newComment, ...prev]);
      setAuthorName('');
      setCommentText('');
      setRating(5);
      formOpenedAtRef.current = Date.now();
      setCommentFeedback({ type: 'success', text: 'Your comment has been posted.' });
    } catch (err) {
      setCommentFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to post comment.',
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    setDeletingCommentId(commentId);
    try {
      await deleteAppComment(app.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      setCommentFeedback({ type: 'error', text: 'Failed to delete comment.' });
    } finally {
      setDeletingCommentId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-slate-300 mx-auto mt-3" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <AppIcon src={app.iconUrl} name={app.name} sizeClass="w-16 h-16 sm:w-20 sm:h-20" textClass="text-xl" />
            <div className="min-w-0 space-y-1">
              <h2
                id="app-modal-title"
                className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-tight"
              >
                {app.name}
              </h2>
              <p className="text-sm text-[#1D4ED8] font-semibold">{app.developer}</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span>{app.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">v{app.version}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{app.fileSize}</span>
                {averageRating && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-600 font-semibold font-mono-tabular">
                      {averageRating}/5 ({comments.length})
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close app details"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Technical Summary Grid */}
          <div className="grid grid-cols-3 gap-3 py-3.5 px-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div>
              <p className="text-xs text-slate-500">Version</p>
              <p className="text-sm font-semibold text-slate-900 font-mono-tabular mt-0.5">{app.version}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">APK Size</p>
              <p className="text-sm font-semibold text-slate-900 font-mono-tabular mt-0.5">{app.fileSize}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Category</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">{app.category}</p>
            </div>
          </div>

          {/* Primary Download CTA */}
          <div className="space-y-2.5">
            <a
              href={safeApkUrl}
              download={isLocalUpload ? `${app.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.apk` : undefined}
              target={isLocalUpload ? undefined : '_blank'}
              rel={isLocalUpload ? undefined : 'noopener noreferrer'}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-[#1E40AF] shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download APK ({app.fileSize})</span>
              {!isLocalUpload && <ExternalLink className="w-3.5 h-3.5" />}
            </a>
            <p className="text-xs text-slate-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <span>
                On Android, tap Download APK above, then open the file from your browser Downloads or Files app to install.
              </span>
            </p>
          </div>

          {/* About This App */}
          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-slate-900">About this app</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {app.description}
            </p>
          </div>

          {/* Screenshots Gallery */}
          {app.screenshots.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">Screenshots</h3>
              <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
                {app.screenshots.map((shotUrl, idx) => {
                  const broken = failedShots[shotUrl];
                  return (
                    <button
                      key={`${shotUrl}-${idx}`}
                      type="button"
                      onClick={() => !broken && setSelectedShot(shotUrl)}
                      className="snap-start shrink-0 w-44 sm:w-48 aspect-[9/16] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 hover:border-[#1D4ED8] transition-colors cursor-pointer"
                    >
                      {!broken ? (
                        <img
                          src={shotUrl}
                          alt={`${app.name} screenshot ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedShots((prev) => ({ ...prev, [shotUrl]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2 p-3">
                          <ImageIcon className="w-6 h-6" />
                          <span className="text-xs">Preview unavailable</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Visitor Comments & Reviews Section */}
          <div className="pt-6 border-t border-slate-200 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Visitor Comments &amp; Reviews
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-mono-tabular">
                {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
              </span>
            </div>

            {/* Leave a Comment Form */}
            <form
              onSubmit={handlePostComment}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-4"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="comment-website">Website</label>
                <input
                  id="comment-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-700">Rate this app</span>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
                      aria-checked={rating === starValue}
                      role="radio"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starValue <= rating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="comment-author" className="sr-only">
                    Your Name
                  </label>
                  <input
                    id="comment-author"
                    type="text"
                    required
                    maxLength={COMMENT_LIMITS.authorMax}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name (e.g. Sadiq Umar)"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label htmlFor="comment-text" className="sr-only">
                    Your Comment
                  </label>
                  <textarea
                    id="comment-text"
                    rows={3}
                    required
                    maxLength={COMMENT_LIMITS.textMax}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your feedback, experience, or question about this app..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] resize-y"
                  />
                </div>
              </div>

              {commentFeedback && (
                <p
                  role="alert"
                  className={`text-xs font-medium ${
                    commentFeedback.type === 'error' ? 'text-red-600' : 'text-[#059669]'
                  }`}
                >
                  {commentFeedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingComment}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submittingComment && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submittingComment ? 'Posting...' : 'Post Comment'}</span>
              </button>
            </form>

            {/* Comments List */}
            {loadingComments ? (
              <div className="py-4 flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
                <span>Loading comments...</span>
              </div>
            ) : commentsError ? (
              <p className="text-xs text-red-600">{commentsError}</p>
            ) : comments.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No comments yet. Be the first visitor to share feedback on {app.name}.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{cmt.authorName}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${cmt.rating} out of 5 stars`}>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={`w-3 h-3 ${
                                  n <= cmt.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {new Date(cmt.createdAtMs).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {isOwner && (
                        <button
                          type="button"
                          disabled={deletingCommentId === cmt.id}
                          onClick={() => void handleDeleteComment(cmt.id)}
                          aria-label={`Delete comment by ${cmt.authorName}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          {deletingCommentId === cmt.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {cmt.commentText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Screenshot Lightbox */}
      {selectedShot && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/90 flex items-center justify-center p-4"
          onClick={() => setSelectedShot(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedShot(null)}
            aria-label="Close screenshot preview"
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={selectedShot}
            alt="Enlarged app screenshot"
            referrerPolicy="no-referrer"
            className="max-h-[88vh] max-w-full rounded-2xl object-contain border border-white/20"
          />
        </div>
      )}
    </div>
  );
}
