export function ErrorNotice({ error }: { error: Error }) {
  return (
    <p role="alert" className="mt-6 rounded-2xl bg-rose px-5 py-4 font-bold text-rose-foreground">
      {error.message}
    </p>
  )
}
