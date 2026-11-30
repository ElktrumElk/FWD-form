export function FieldError({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <p id={id} role="alert" className="text-xs font-medium text-rose-600">
      {children}
    </p>
  );
}
