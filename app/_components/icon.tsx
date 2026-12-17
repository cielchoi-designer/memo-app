const icons = {
  plus: "size-5",
  note: "size-5.5",
  "pin-16": "size-4",
  "pin-24": "size-6",
  "chevron-right": "size-4",
  "chevron-left": "size-6",
  share: "size-6",
  more: "size-6",
  search: "size-5",
  "chevron-down": "size-4",
};

// Rendered as a mask so the icon takes the surrounding text color.
export function Icon({ name }: { name: keyof typeof icons }) {
  const url = `url(/icons/${name}.svg)`;
  return (
    <span
      aria-hidden
      className={`block shrink-0 bg-current mask-contain mask-center mask-no-repeat ${icons[name]}`}
      style={{ maskImage: url }}
    />
  );
}
