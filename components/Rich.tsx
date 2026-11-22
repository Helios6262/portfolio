// Renders text and highlights anything in [brackets], which marks content still to confirm.
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]*\])/).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("[") ? (
          <span className="ph" key={i}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
