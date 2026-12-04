interface StudyFlowLogoProps {
  size?: number;
}

export function StudyFlowLogo({ size = 32 }: StudyFlowLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="#55448E" />
      <path
        d="M8 9.5C8 8.67157 8.67157 8 9.5 8H13V20H9.5C8.67157 20 8 19.3284 8 18.5V9.5Z"
        fill="#EDE4FF"
      />
      <path
        d="M15 8H18.5C19.3284 8 20 8.67157 20 9.5V18.5C20 19.3284 19.3284 20 18.5 20H15V8Z"
        fill="#CDBDFF"
      />
    </svg>
  );
}
