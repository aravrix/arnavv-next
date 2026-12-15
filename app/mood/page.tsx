import MusicMood from '@/components/MusicMood'

export const metadata = {
  title: 'Music mood',
  description: 'What I’m listening to and the mood of the track.',
}

export default function MoodPage() {
  return (
    <section className="mx-auto max-w-md py-16 sm:py-24">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Music mood</h1>
      <MusicMood />
      <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
        Mood is estimated from the song title and personal picks.{' '}
        <a href="https://www.last.fm/user/HaHYuNKi" className="underline underline-offset-4">
          View my Last.fm profile ↗
        </a>
      </p>
    </section>
  )
}
