import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <main className="w-full max-w-3xl">
        <div className="rounded-2xl border border-black/[.08] bg-white p-8 shadow-sm dark:border-white/[.145] dark:bg-black sm:p-12">
          <div className="space-y-4 text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-black dark:text-zinc-50 sm:text-5xl">
              TaskManager
            </h1>
            <p className="mx-auto max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
              タスクをシンプルに整理して、今日やることに集中できるタスク管理アプリです。
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-md bg-black px-6 text-sm font-medium text-white transition-colors hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90"
            >
              ログイン
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center rounded-md border border-black/[.08] bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:hover:bg-[#1a1a1a]"
            >
              サインアップ
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
