// The real words reserve their final width and remain available to screen readers.
export function Translated({ text }: { text: string }) {
  return (
    <span data-translation="">
      {text.split(/(\s+)/).map((word, i) =>
        !word.trim() ? word : (
          <span key={i} className="decode-word">
            <span>{word}</span>
            <span aria-hidden="true" />
          </span>
        ),
      )}
    </span>
  );
}
