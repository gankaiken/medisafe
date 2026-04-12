type RefreshButtonProps = {
  onClick: () => void | Promise<void>;
  label?: string;
};

export function RefreshButton({ onClick, label = "Refresh" }: RefreshButtonProps) {
  return (
    <button type="button" className="refresh-button" onClick={() => void onClick()}>
      ↻ {label}
    </button>
  );
}
