// Renders text, highlights anything in [brackets] (content still to confirm), and turns **words** into a quiet
// emphasis: slightly bolder, with a soft gold underline that draws in as it scrolls into view.
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]*\]|\*\*[^*]+\*\*)/).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("[") ? (
          <span className="ph" key={i}>
            {part}
          </span>
        ) : part.startsWith("**") ? (
          <strong className="hi" key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
