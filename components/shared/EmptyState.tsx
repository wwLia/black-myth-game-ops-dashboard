type EmptyStateProps = {
  message?: string;
};

export function EmptyState({ message = "当前筛选条件下暂无足够数据生成该模块。" }: EmptyStateProps) {
  return (
    <div className="ops-card-muted flex min-h-28 items-center justify-center rounded-lg px-4 py-8 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}
