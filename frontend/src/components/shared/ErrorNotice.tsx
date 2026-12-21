export default function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-6 text-center text-sm text-brand-700">
      {message}
    </div>
  );
}
