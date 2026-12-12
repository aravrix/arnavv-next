
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Curriculum Vitae',
  description: 'Academic profile, independent projects and research interests.',
})

export default function CVPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 py-10">
      <header className="border-b border-gray-200 pb-8 dark:border-gray-700">
        <p className="text-xs font-medium tracking-widest text-primary-500 uppercase">
          Curriculum Vitae
        </p>

        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight">
          Arnav V.
        </h1>

        <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">
          Student & Independent Writer
        </p>
      </header>

      {/* Education */}
      <section className="space-y-4">
        <h2 className="border-b border-gray-200 pb-3 font-serif text-2xl font-semibold dark:border-gray-700">
          Education
        </h2>

        <div>
          <h3 className="text-lg font-medium">
            Senior Secondary Education
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Central Board of Secondary Education (CBSE)
          </p>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Humanities
          </p>
        </div>
      </section>

      {/* Research Interests */}
      <section className="space-y-4">
        <h2 className="border-b border-gray-200 pb-3 font-serif text-2xl font-semibold dark:border-gray-700">
          Research Interests
        </h2>

        <ul className="list-disc space-y-2 pl-5 text-gray-600 dark:text-gray-400">
          <li>Political Science and Governance</li>
          <li>Democratic Institutions</li>
          <li>Political and Social Psychology</li>
          <li>Public Policy</li>
          <li>Constitutional Studies</li>
        </ul>
      </section>

      {/* Independent Projects */}
      <section className="space-y-5">
        <h2 className="border-b border-gray-200 pb-3 font-serif text-2xl font-semibold dark:border-gray-700">
          Independent Projects
        </h2>

        <div>
          <h3 className="text-lg font-medium">Psychflix</h3>

          <p className="mt-2 leading-relaxed text-gray-600 dark:text-gray-400">
            An independent digital initiative focused on making
            psychology learning resources accessible through a
            curated and searchable educational library.
          </p>

          <a
            href="https://psychflix.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-primary-500 hover:underline"
          >
            Visit project &rarr;
          </a>
        </div>

        <div>
          <h3 className="text-lg font-medium">Debate Initiative</h3>

          <p className="mt-2 leading-relaxed text-gray-600 dark:text-gray-400">
            An archived community initiative centred on structured
            debates, public discourse, surveys and the exchange
            of political and social perspectives.
          </p>
        </div>
      </section>

      {/* Publications */}
      <section className="space-y-4">
        <h2 className="border-b border-gray-200 pb-3 font-serif text-2xl font-semibold dark:border-gray-700">
          Publications & Writing
        </h2>

        <p className="leading-relaxed text-gray-600 dark:text-gray-400">
          Independent essays, political commentary, project
          retrospectives and research-oriented writing.
        </p>

        <a
          href="/blog"
          className="text-sm text-primary-500 hover:underline"
        >
          Browse publications &rarr;
        </a>
      </section>
    </div>
  )
}
