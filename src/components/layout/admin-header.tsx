interface AdminHeaderProps {
  title: string;
}

export function AdminHeader({ title }: AdminHeaderProps) {
  return (
    <div className="border-b px-6 py-4">
      <h1 className="text-xl font-semibold">{title}</h1>
    </div>
  );
}
