// manifest와 <meta name="theme-color">는 CSS 변수를 읽지 못해서, 필요한 토큰 값만 이름으로 둔다.
// globals.css의 값과 같아야 한다.
export const themeColors = {
  "surface/page": { light: "#F2F4F6", dark: "#101014" },
} as const;
