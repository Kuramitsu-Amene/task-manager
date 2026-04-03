"use client";

import { useState } from "react";

import { getSupabaseBrowserClient } from "@/lib/supabase";

type Props = {
  onTaskCreated: () => void;
};

export default function TaskForm({ onTaskCreated }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = title.trim().length > 0 && !isSubmitting;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error: getUserError } = await supabase.auth.getUser();
      if (getUserError) {
        setError(getUserError.message);
        return;
      }
      if (!data.user) {
        setError("ログインが必要です。");
        return;
      }

      const { error: insertError } = await supabase.from("tasks").insert({
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        status: "未着手",
        user_id: data.user.id,
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setTitle("");
      setDescription("");
      onTaskCreated();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("タスク作成に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-black/[.08] bg-white p-6 shadow-sm dark:border-white/[.145] dark:bg-black">
      <h2 className="text-base font-semibold text-black dark:text-zinc-50">
        タスク作成
      </h2>

      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="title"
            className="text-sm font-medium text-black dark:text-zinc-50"
          >
            タイトル <span className="text-red-600">*</span>
          </label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11 w-full rounded-md border border-black/[.08] bg-white px-3 text-sm text-black outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-black/20 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus-visible:ring-white/20"
            placeholder="例: 週次レポートを書く"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="description"
            className="text-sm font-medium text-black dark:text-zinc-50"
          >
            説明（任意）
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full resize-none rounded-md border border-black/[.08] bg-white px-3 py-2 text-sm text-black outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-black/20 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus-visible:ring-white/20"
            placeholder="補足があれば入力してください"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex h-11 items-center justify-center rounded-md bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-white/90"
        >
          {isSubmitting ? "作成中..." : "タスクを作成"}
        </button>
      </form>
    </div>
  );
}

