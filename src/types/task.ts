export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "未着手" | "進行中" | "完了";
  user_id: string;
  created_at: string;
  updated_at: string;
};

