export default function BottomWave({ fixed = true }) {
  return (
    <svg
      className={fixed ? 'bottom-wave' : 'bottom-wave bottom-wave--static'}
      viewBox="0 0 402 92" preserveAspectRatio="none" aria-hidden="true"
    >
      <path d="M0 40C60 14 130 4 200 36C270 66 330 62 402 30V92H0Z" fill="currentColor" />
    </svg>
  );
}
