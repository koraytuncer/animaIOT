import { useState, useEffect } from 'react';
import LottiePlayer from 'react-lottie';

const Lottie = (LottiePlayer as unknown as { default: typeof LottiePlayer }).default ?? LottiePlayer;

export function AuthLottie() {
  const [animationData, setAnimationData] = useState<object | null>(null);

  useEffect(() => {
    fetch('/animation/auth.json')
      .then((res) => res.json())
      .then(setAnimationData)
      .catch(() => {});
  }, []);

  if (!animationData) return null;

  return (
    <Lottie
      options={{
        loop: true,
        autoplay: true,
        animationData,
        rendererSettings: { preserveAspectRatio: 'xMidYMid slice' },
      }}
      isClickToPauseDisabled
    />
  );
}
