export type Category = "업무" | "개인" | "아이디어";
export type LabelColor = "blue" | "green" | "orange" | "pink";

export type Section = "오늘" | "어제" | "이번 주" | "이전";
export type Inline = string | { bold: string };
export type Block =
  | { type: "heading-lg" | "heading-md"; text: string }
  | { type: "paragraph"; content: Inline[] }
  | { type: "list"; items: Inline[][] };

export type Memo = {
  id: string;
  title: string;
  preview: string;
  category: Category;
  color: LabelColor;
  pinned: boolean;
  date: string;
  section: Section;
  detailDate: string;
  body: Block[];
};
