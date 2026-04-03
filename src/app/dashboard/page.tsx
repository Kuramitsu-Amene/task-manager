"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getSupabaseBrowserClient } from "@/lib/supabase";
import TaskForm from "@/components/TaskForm";
import type { Task } from "@/types/task";

type UserInfo = {
  email: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isTasksLoading, setIsTasksLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [updatingStatusTaskId, setUpdatingStatusTaskId] = useState<string | null>(
    null
  );

  const fetchTasks = async () => {
    setIsTasksLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data: tasksData, error: tasksError } = await supabase
        .from("tasks")
        .select("id,title,description,status,user_id,created_at,updated_at")
        .order("created_at", { ascending: false });

      if (tasksError) throw tasksError;
      setTasks((tasksData ?? []) as Task[]);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("タスクの取得に失敗しました。");
    } finally {
      setIsTasksLoading(false);
    }
  };

  const deleteTask = async (taskId: string) => {
    const ok = confirm("このタスクを削除しますか？");
    if (!ok) return;

    setError(null);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: deleteError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", taskId);

      if (deleteError) throw deleteError;
      await fetchTasks();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("タスクの削除に失敗しました。");
    }
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description ?? "");
    setError(null);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditTitle("");
    setEditDescription("");
  };

  const saveTask = async (taskId: string) => {
    const title = editTitle.trim();
    if (!title) return;

    setSavingTaskId(taskId);
    setError(null);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: updateError } = await supabase
        .from("tasks")
        .update({
          title,
          description: editDescription.trim() ? editDescription.trim() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", taskId);

      if (updateError) throw updateError;
      cancelEditing();
      await fetchTasks();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("タスクの更新に失敗しました。");
    } finally {
      setSavingTaskId(null);
    }
  };

  const updateTaskStatus = async (taskId: string, status: Task["status"]) => {
    setUpdatingStatusTaskId(taskId);
    setError(null);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: updateError } = await supabase
        .from("tasks")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", taskId);
      if (updateError) throw new Error(updateError.message);
      await fetchTasks();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else if (typeof err === "object" && err !== null && "message" in err) {
        setError(String((err as { message: unknown }).message));
      } else {
        setError("ステータス更新に失敗しました。");
      }
    } finally {
      setUpdatingStatusTaskId(null);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setError(null);
      setIsLoading(true);
      setIsTasksLoading(true);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data, error: getUserError } = await supabase.auth.getUser();

        if (getUserError) {
          throw getUserError;
        }

        if (!data.user) {
          router.replace("/login");
          return;
        }

        const email = data.user.email ?? "";
        if (isMounted) setUser({ email });
        if (isMounted) await fetchTasks();
      } catch {
        if (isMounted) setError("ユーザー情報の取得に失敗しました。");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const onLogout = async () => {
    setIsSigningOut(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError(signOutError.message);
        return;
      }
      router.push("/login");
    } catch {
      setError("ログアウトに失敗しました。");
    } finally {
      setIsSigningOut(false);
    }
  };

  const columns: Array<{
    status: Task["status"];
    bg: string;
    border: string;
    title: string;
  }> = [
    {
      status: "未着手",
      title: "未着手",
      bg: "bg-zinc-50 dark:bg-[#0f0f0f]",
      border: "border-zinc-200/70 dark:border-white/[.145]",
    },
    {
      status: "進行中",
      title: "進行中",
      bg: "bg-blue-50 dark:bg-blue-950/20",
      border: "border-blue-200/70 dark:border-white/[.145]",
    },
    {
      status: "完了",
      title: "完了",
      bg: "bg-green-50 dark:bg-green-950/20",
      border: "border-green-200/70 dark:border-white/[.145]",
    },
  ];

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-black">
      <header className="sticky top-0 z-10 border-b border-black/[.08] bg-white/80 backdrop-blur dark:border-white/[.145] dark:bg-black/60">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-baseline gap-3">
            <span className="text-lg font-semibold tracking-tight text-black dark:text-zinc-50">
              TaskManager
            </span>
            <span className="hidden text-sm text-zinc-600 dark:text-zinc-400 sm:inline">
              {isLoading
                ? "読み込み中..."
                : user
                  ? `ようこそ、${user.email}さん`
                  : ""}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void onLogout()}
            disabled={isSigningOut}
            className="inline-flex h-10 items-center justify-center rounded-md bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-white/90"
          >
            {isSigningOut ? "ログアウト中..." : "ログアウト"}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <TaskForm onTaskCreated={() => void fetchTasks()} />

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-black dark:text-zinc-50">
              タスク一覧
            </h2>
            {isTasksLoading ? (
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                読み込み中...
              </span>
            ) : (
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                全{tasks.length}件
              </span>
            )}
          </div>

          {!isTasksLoading && tasks.length === 0 ? (
            <div className="rounded-2xl border border-black/[.08] bg-white p-8 text-sm text-zinc-600 shadow-sm dark:border-white/[.145] dark:bg-black dark:text-zinc-400">
              タスクがありません
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {columns.map((col) => {
                const list = tasks.filter((t) => t.status === col.status);
                return (
                  <div
                    key={col.status}
                    className={`rounded-2xl border p-4 ${col.bg} ${col.border}`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-black dark:text-zinc-50">
                        {col.title}
                      </h3>
                      <span className="rounded-full border border-black/[.08] bg-white/60 px-2 py-0.5 text-xs text-zinc-700 dark:border-white/[.145] dark:bg-black/40 dark:text-zinc-300">
                        {list.length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {isTasksLoading ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          読み込み中...
                        </p>
                      ) : list.length === 0 ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          タスクがありません
                        </p>
                      ) : (
                        list.map((task) => (
                          <div
                            key={task.id}
                            className="rounded-xl border border-black/[.08] bg-white p-4 shadow-sm transition will-change-transform hover:-translate-y-0.5 hover:shadow-md dark:border-white/[.145] dark:bg-black"
                          >
                            <div className="flex items-start justify-between gap-3">
                              {editingTaskId === task.id ? (
                                <div className="flex-1 space-y-3">
                                  <input
                                    value={editTitle}
                                    onChange={(e) =>
                                      setEditTitle(e.target.value)
                                    }
                                    className="h-10 w-full rounded-md border border-black/[.08] bg-white px-3 text-sm font-semibold text-black outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-black/20 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus-visible:ring-white/20"
                                    placeholder="タイトル"
                                  />
                                  <textarea
                                    value={editDescription}
                                    onChange={(e) =>
                                      setEditDescription(e.target.value)
                                    }
                                    rows={3}
                                    className="w-full resize-none rounded-md border border-black/[.08] bg-white px-3 py-2 text-sm text-black outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-black/20 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus-visible:ring-white/20"
                                    placeholder="説明（任意）"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => void saveTask(task.id)}
                                      disabled={
                                        savingTaskId === task.id ||
                                        editTitle.trim().length === 0
                                      }
                                      className="inline-flex h-9 items-center justify-center rounded-md bg-black px-3 text-xs font-medium text-white transition-colors hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-white/90"
                                    >
                                      {savingTaskId === task.id
                                        ? "保存中..."
                                        : "保存"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={cancelEditing}
                                      disabled={savingTaskId === task.id}
                                      className="inline-flex h-9 items-center justify-center rounded-md border border-black/[.08] bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-black/[.04] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:hover:bg-[#1a1a1a]"
                                    >
                                      キャンセル
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex-1">
                                  <h4 className="text-sm font-semibold text-black dark:text-zinc-50">
                                    {task.title}
                                  </h4>
                                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                                    {task.description
                                      ? task.description.slice(0, 50)
                                      : "説明なし"}
                                    {task.description &&
                                    task.description.length > 50
                                      ? "…"
                                      : ""}
                                  </p>
                                </div>
                              )}

                              <div className="flex shrink-0 items-center gap-2">
                                <select
                                  value={task.status}
                                  onChange={(e) =>
                                    void updateTaskStatus(
                                      task.id,
                                      e.target.value as Task["status"]
                                    )
                                  }
                                  disabled={updatingStatusTaskId === task.id}
                                  className="h-8 rounded-md border border-black/[.08] bg-white px-2 text-xs text-zinc-700 outline-none transition-colors hover:bg-black/[.04] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[.145] dark:bg-black dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
                                >
                                  <option value="未着手">未着手</option>
                                  <option value="進行中">進行中</option>
                                  <option value="完了">完了</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => startEditing(task)}
                                  disabled={
                                    editingTaskId !== null &&
                                    editingTaskId !== task.id
                                  }
                                  className="inline-flex h-8 items-center justify-center rounded-md border border-black/[.08] bg-white px-2 text-xs text-zinc-700 transition-colors hover:bg-black/[.04] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[.145] dark:bg-black dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
                                >
                                  編集
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteTask(task.id)}
                                  className="inline-flex h-8 items-center justify-center rounded-md border border-black/[.08] bg-white px-2 text-xs text-zinc-700 transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:bg-black dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
                                >
                                  削除
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

