'use client'

import { useEffect, useState } from 'react'

const endpoint = 'https://lastfm-last-played.biancarosa.com.br/HaHYuNKi/latest-song'
const profile = 'https://www.last.fm/user/HaHYuNKi'

type Song = { title: string; artist: string; live: boolean; href: string }

// Personal matches take priority. Use lowercase "artist / title" keys.
const matches: Record<string, string[]> = {
  'the local train / choo lo': ['🥹', 'Yearning'],
}

function moodFor({ artist, title }: Song) {
  const match = matches[(artist + ' / ' + title).toLowerCase()]
  if (match) return match
  if (/\b(sad|tears|cry|lonely|heartbreak|broken|dard|tanha)\b/i.test(title))
    return ['😢', 'Sad']
  if (/\b(miss you|longing|yaad|intezaar)\b/i.test(title)) return ['🥹', 'Yearning']
  if (/\b(happy|joy|sunshine|khushi)\b/i.test(title)) return ['😊', 'Happy']
  if (/\b(love|ishq|pyaar|pyar|mohabbat)\b/i.test(title)) return ['🥰', 'Romantic']
  if (/\b(dance|party|disco)\b/i.test(title)) return ['🕺', 'Energetic']
  if (/\b(dreams?|moonlight|khwaab)\b/i.test(title)) return ['😌', 'Dreamy']
  return ['🎧', 'Listening']
}

function readSong(data: unknown): Song | null {
  const track = (data as { track?: Record<string, unknown> })?.track
  const title = track?.name
  const raw = track?.artist
  const artist = typeof raw === 'string' ? raw : (raw as { '#text'?: string })?.['#text']
  if (typeof title !== 'string' || !title.trim() || typeof artist !== 'string' || !artist.trim())
    return null
  const flag = (track?.['@attr'] as { nowplaying?: string | boolean })?.nowplaying
  const url = track?.url
  const href = typeof url === 'string' && /^https:\/\/(www\.)?last\.fm\//i.test(url) ? url : profile
  return { title: title.trim(), artist: artist.trim(), live: flag === true || flag === 'true', href }
}

export default function MusicMood() {
  const [song, setSong] = useState<Song | null | undefined>(undefined)

  useEffect(() => {
    let pending: AbortController | undefined
    async function refresh() {
      if (document.hidden || pending) return
      const request = new AbortController()
      pending = request
      const timer = window.setTimeout(() => request.abort(), 9000)
      try {
        const response = await fetch(endpoint, {
          signal: request.signal,
          referrerPolicy: 'no-referrer',
          cache: 'no-store',
        })
        const next = response.ok ? readSong(await response.json()) : null
        if (pending === request) setSong(next)
      } catch {
        if (pending === request) setSong(null)
      } finally {
        window.clearTimeout(timer)
        pending = undefined
      }
    }
    void refresh()
    const interval = window.setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      pending?.abort()
      pending = undefined
    }
  }, [])

  if (!song) {
    return (
      <p role="status" className="mt-8 rounded-2xl border border-gray-200 p-5 dark:border-gray-700">
        {song === undefined ? 'Checking Last.fm…' : 'No track available right now.'}
      </p>
    )
  }
  const [emoji, mood] = moodFor(song)
  return (
    <a
      href={song.href}
      rel="noreferrer"
      target="_blank"
      className="group mt-8 flex max-w-md items-center gap-5 rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-700 dark:bg-gray-900"
    >
      <span aria-hidden="true" className="text-6xl motion-safe:transition-transform motion-safe:group-hover:-rotate-6">
        {emoji}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-xs font-medium tracking-wider text-gray-600 uppercase dark:text-gray-300">
          {song.live && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
          {song.live ? 'Currently listening to' : 'Last played'}
        </span>
        <span className="mt-1 block font-serif text-xl font-semibold break-words group-hover:underline">
          {song.title}
        </span>
        <span className="block text-sm break-words text-gray-600 dark:text-gray-300">{song.artist}</span>
        <span className="text-primary-600 dark:text-primary-400 mt-2 block text-xs">
          {mood === 'Listening' ? '' : mood + ' · '}Last.fm ↗
        </span>
      </span>
    </a>
  )
}
