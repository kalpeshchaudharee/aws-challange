import { useEffect, useState, type FormEvent } from 'react';
import { Amplify } from 'aws-amplify';
import { Authenticator } from '@aws-amplify/ui-react';
import { generateClient } from 'aws-amplify/data';
import outputs from '../amplify_outputs.json';
import type { Schema } from '../amplify/data/resource';

Amplify.configure(outputs);

const client = generateClient<Schema>();
type Post = Schema['Post']['type'];

function SwagWall({
  user,
  signOut,
}: {
  user: { userId: string; username: string };
  signOut?: () => void;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const subscription = client.models.Post.observeQuery().subscribe({
      next: ({ items }) => {
        setPosts(
          [...items].sort((first, second) =>
            second.createdAt.localeCompare(first.createdAt),
          ),
        );
      },
      error: () => setError('Could not load posts. Please refresh and try again.'),
    });

    return () => subscription.unsubscribe();
  }, []);

  async function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    setSubmitting(true);
    setError('');
    try {
      await client.models.Post.create({ content: trimmedContent });
      setContent('');
    } catch {
      setError('Your post could not be published. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function deletePost(id: string) {
    setError('');
    try {
      await client.models.Post.delete({ id });
    } catch {
      setError('Your post could not be deleted. Please try again.');
    }
  }

  async function updatePost(id: string) {
    const trimmedContent = editContent.trim();
    if (!trimmedContent) return;

    setError('');
    try {
      await client.models.Post.update({ id, content: trimmedContent });
      setEditingPostId(null);
      setEditContent('');
    } catch {
      setError('Your post could not be updated. Please try again.');
    }
  }

  return (
    <main className="wall-shell">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Techfest Swag Wall home">
          <span className="wordmark-mark">TF</span>
          <span>TECHFEST <b>/</b> SWAG WALL</span>
        </a>
        <button className="signout-button" onClick={() => signOut?.()}>
          Sign out
        </button>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">WHAT DID YOU MAKE?</p>
        <h1 id="page-title">Built here.<br /><span>Shared with everyone.</span></h1>
        <p className="intro-copy">
          One line about the thing you brought to life at Techfest.
        </p>
      </section>

      <section className="compose" aria-label="Write a post">
        <form onSubmit={createPost}>
          <label htmlFor="post-content">Your build, in one line</label>
          <div className="compose-row">
            <input
              id="post-content"
              type="text"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={180}
              placeholder="I made a tiny robot that sorts recycled parts..."
              required
            />
            <button type="submit" disabled={submitting || !content.trim()}>
              {submitting ? 'Posting...' : 'Post'} <span aria-hidden="true">↗</span>
            </button>
          </div>
          <div className="compose-meta">
            <span>Keep it to one line</span>
            <span>{content.length}/180</span>
          </div>
        </form>
        {error && <p className="error-message" role="alert">{error}</p>}
      </section>

      <section className="posts-section" aria-labelledby="posts-heading">
        <div className="section-heading">
          <h2 id="posts-heading">The wall</h2>
          <span className="post-count">{posts.length} {posts.length === 1 ? 'BUILD' : 'BUILDS'}</span>
        </div>
        {posts.length === 0 ? (
          <p className="empty-state">The wall is clear. Put the first build up.</p>
        ) : (
          <ol className="post-list">
            {posts.map((post, index) => (
              <li className="post-row" key={post.id}>
                <span className="post-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="post-content">
                  {editingPostId === post.id ? (
                    <input
                      className="edit-input"
                      value={editContent}
                      maxLength={180}
                      aria-label="Edit your post"
                      onChange={(event) => setEditContent(event.target.value)}
                    />
                  ) : (
                    <p>{post.content}</p>
                  )}
                </div>
                {post.owner === user.userId && (
                  <div className="post-actions">
                    {editingPostId === post.id ? (
                      <>
                        <button className="delete-button" type="button" onClick={() => updatePost(post.id)}>
                          Save
                        </button>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => {
                            setEditingPostId(null);
                            setEditContent('');
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => {
                            setEditingPostId(post.id);
                            setEditContent(post.content);
                          }}
                          aria-label={`Edit your post: ${post.content}`}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => deletePost(post.id)}
                          aria-label={`Delete your post: ${post.content}`}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="wall-footer">
        <span>TECHFEST COMMUNITY WALL</span>
        <span>MADE BY ATTENDEES, FOR ATTENDEES</span>
      </footer>
    </main>
  );
}

export default function App() {
  return (
    <Authenticator loginMechanisms={['email']}>
      {({ user, signOut }) => user ? <SwagWall user={user} signOut={signOut} /> : <></>}
    </Authenticator>
  );
}