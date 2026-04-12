export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return <div className="state-card">{label}</div>;
}

export function ErrorState({ message }: { message: string }) {
  return <div className="state-card error">{message}</div>;
}

export function EmptyState({ message }: { message: string }) {
  return <div className="state-card">{message}</div>;
}
