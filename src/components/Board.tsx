'use client'

import { useState, useCallback } from 'react'
import MasonryGrid from '@/components/MasonryGrid'
import Lightbox from '@/components/Lightbox'
import { Post } from '@/types'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface BoardProps {
  initialPosts: Post[]
  initialIsAdmin: boolean
}

export default function Board({ initialPosts, initialIsAdmin }: BoardProps) {
  const router = useRouter()
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [lightboxPost, setLightboxPost] = useState<Post | null>(null)
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const isAdmin = initialIsAdmin

  const filteredPosts = activeTag ? posts.filter((p) => p.tags?.includes(activeTag)) : posts

  const lightboxIndex = lightboxPost ? filteredPosts.findIndex((p) => p.id === lightboxPost.id) : -1

  const handleDelete = useCallback(async (id: string) => {
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id))
      if (lightboxPost?.id === id) setLightboxPost(null)
    }
  }, [lightboxPost])

  return (
    <main className="min-h-dvh text-white">

      <header className="relative flex items-center justify-between px-6 py-4 border-b border-white/10">
        <h1 className="text-lg font-semibold tracking-tight absolute left-1/2 -translate-x-1/2 lowercase">board</h1>
        <div className="flex items-center gap-3 ml-auto">
          {isAdmin && (
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' })
                router.refresh()
              }}
              className="text-sm text-neutral-400 hover:text-white transition-colors"
            >
              Sign out
            </button>
          )}
        </div>
      </header>

      {activeTag && (
        <div className="px-4 pt-3">
          <button
            onClick={() => setActiveTag(null)}
            aria-label={`Clear tag filter ${activeTag}`}
            className="px-4 py-1.5 rounded-full text-sm font-medium bg-white text-black hover:bg-neutral-200 transition-colors"
          >
            {activeTag} ×
          </button>
        </div>
      )}

      <MasonryGrid
        posts={filteredPosts}
        onCardClick={setLightboxPost}
        onDelete={isAdmin ? handleDelete : undefined}
        isAdmin={isAdmin}
      />

      {lightboxPost && (
        <Lightbox
          post={lightboxPost}
          onClose={() => setLightboxPost(null)}
          onPrev={lightboxIndex > 0 ? () => setLightboxPost(filteredPosts[lightboxIndex - 1]) : undefined}
          onNext={lightboxIndex < filteredPosts.length - 1 ? () => setLightboxPost(filteredPosts[lightboxIndex + 1]) : undefined}
          onTagClick={(tag) => {
            setActiveTag(tag)
            setLightboxPost(null)
            window.scrollTo(0, 0)
          }}
        />
      )}

      {isAdmin && (
        <Link
          href="/upload"
          className="fixed right-6 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-40 bg-white text-black px-5 py-3 rounded-full font-medium shadow-lg shadow-black/40 hover:bg-neutral-200 transition-colors"
        >
          + Post
        </Link>
      )}
    </main>
  )
}
