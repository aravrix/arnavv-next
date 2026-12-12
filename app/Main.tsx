
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import { formatDate } from 'pliny/utils/formatDate'

const MAX_DISPLAY = 5

export default function Home({ posts }) {
  return (
    <>
      {/* Introduction */}
      <section className="border-b border-gray-200 pt-12 pb-12 dark:border-gray-700">
        <p className="text-xs font-medium tracking-widest text-primary-600 uppercase dark:text-primary-400">
          Personal Website
        </p>

        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight text-gray-900 sm:text-6xl dark:text-gray-100">
          Arnav V.
        </h1>

        <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">
          Student & Independent Writer
        </p>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          {siteMetadata.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-6 text-sm font-medium">
          <Link
            href="/about"
            className="text-primary-600 hover:underline dark:text-primary-400"
          >
            About me &rarr;
          </Link>

          <Link
            href="/projects"
            className="text-primary-600 hover:underline dark:text-primary-400"
          >
            My projects &rarr;
          </Link>
        </div>
      </section>

      {/* Selected Projects */}
      <section className="border-b border-gray-200 py-10 dark:border-gray-700">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold">
            Selected Projects
          </h2>

          <Link
            href="/projects"
            className="text-sm text-primary-600 hover:underline dark:text-primary-400"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="https://psychflix.pages.dev"
            className="group rounded-md border border-gray-200 p-5 transition-colors hover:border-primary-500 dark:border-gray-700"
          >
            <p className="text-xs tracking-wider text-primary-600 uppercase dark:text-primary-400">
              Education & Technology
            </p>

            <h3 className="mt-3 font-serif text-xl font-semibold">
              Psychflix
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              An independent initiative to make psychology learning
              resources more accessible through a curated digital library.
            </p>

            <p className="mt-4 text-sm text-primary-600 dark:text-primary-400">
              Explore project &rarr;
            </p>
          </Link>

          <Link
            href="/projects"
            className="group rounded-md border border-gray-200 p-5 transition-colors hover:border-primary-500 dark:border-gray-700"
          >
            <p className="text-xs tracking-wider text-primary-600 uppercase dark:text-primary-400">
              Community & Public Discourse
            </p>

            <h3 className="mt-3 font-serif text-xl font-semibold">
              Debate Initiative
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              An archived experiment in digital debate, community
              engagement and the exchange of political and social ideas.
            </p>

            <p className="mt-4 text-sm text-primary-600 dark:text-primary-400">
              Project archive &rarr;
            </p>
          </Link>
        </div>
      </section>

      {/* Publications */}
      <section className="py-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold">
            Latest Publications
          </h2>

          <Link
            href="/blog"
            className="text-sm text-primary-600 hover:underline dark:text-primary-400"
          >
            View archive &rarr;
          </Link>
        </div>

        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Essays, independent research, commentary and reflections.
        </p>

        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {!posts.length && (
            <li className="py-8 text-gray-500">
              Publications will appear here soon.
            </li>
          )}

          {posts.slice(0, MAX_DISPLAY).map((post) => {
            const { slug, date, title, summary, tags } = post

            return (
              <li key={slug} className="py-7">
                <article>
                  <time
                    dateTime={date}
                    className="text-xs tracking-wide text-gray-500 dark:text-gray-400"
                  >
                    {formatDate(date, siteMetadata.locale)}
                  </time>

                  <h3 className="mt-2 font-serif text-2xl font-semibold tracking-tight">
                    <Link
                      href={`/blog/${slug}`}
                      className="text-gray-900 hover:text-primary-600 dark:text-gray-100 dark:hover:text-primary-400"
                    >
                      {title}
                    </Link>
                  </h3>

                  <p className="mt-3 max-w-3xl leading-relaxed text-gray-600 dark:text-gray-400">
                    {summary}
                  </p>

                  <div className="mt-3 flex flex-wrap">
                    {tags?.map((tag) => (
                      <Tag key={tag} text={tag} />
                    ))}
                  </div>

                  <Link
                    href={`/blog/${slug}`}
                    className="mt-4 inline-block text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
                    aria-label={`Read more: "${title}"`}
                  >
                    Continue reading &rarr;
                  </Link>
                </article>
              </li>
            )
          })}
        </ul>

        {posts.length > MAX_DISPLAY && (
          <div className="mt-6 flex justify-end">
            <Link
              href="/blog"
              className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
            >
              All publications &rarr;
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
